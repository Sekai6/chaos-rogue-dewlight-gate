import assert from "node:assert/strict";
import test from "node:test";
import { elfWindupDuration } from "../src/ai/elf-legion.ts";
import {
  apologizeToSerena,
  triggerSerenaGrudgeFlag,
  triggerSerenaRudeFirstMeet,
} from "../src/chaos/cavalry-boss-madness.ts";
import { buildMcDeathScreen } from "../src/chaos/overtier-chaos.ts";
import {
  armSecretServiceForTownVisit,
  createSecretServiceAgentEnemy,
  createSecretServiceRuntime,
  isSecretServiceActive,
  listSecretServiceCandidates,
  pickSecretServiceNpcTarget,
  resolveSecretServiceDefeated,
  SECRET_SERVICE_ARCANE_WHISPERS,
  SECRET_SERVICE_COMBAT_LINES,
  SECRET_SERVICE_PROXIMITY_LINES,
  SECRET_SERVICE_RETURN_LINES,
  SECRET_SERVICE_REWARD_COINS,
  SECRET_SERVICE_TALK_LINES,
  stepSecretServiceDisguise,
  triggerSecretServiceUnmask,
} from "../src/chaos/secret-service.ts";
import { computeEliteMaxHp } from "../src/content/elites.ts";
import { chaosCreatureTuning } from "../src/creature.ts";
import { fresh, parseChaosParodySave } from "../src/state.ts";
import { TOWN_NPC_PLACEMENTS } from "../src/town/level.ts";

test("双重触发与垂星界关道歉撤单闭环（泄密或初见月之鹿无礼均可激活并一次性清除）", () => {
  const s1 = fresh();
  assert.equal(isSecretServiceActive(s1), false);
  triggerSerenaGrudgeFlag(s1);
  assert.equal(isSecretServiceActive(s1), true);

  const ap1 = apologizeToSerena(s1);
  assert.equal(ap1.ok, true);
  assert.equal(ap1.coins, 6);
  assert.equal(isSecretServiceActive(s1), false);

  const s2 = fresh();
  triggerSerenaRudeFirstMeet(s2);
  assert.equal(isSecretServiceActive(s2), true);
  assert.equal(s2.chaos?.serenaRudeFirstMeet, true);

  const roundTrip = parseChaosParodySave(JSON.stringify(s2));
  assert.ok(roundTrip);
  assert.equal(roundTrip.chaos?.serenaRudeFirstMeet, true);
  assert.equal(isSecretServiceActive(roundTrip), true);

  const ap2 = apologizeToSerena(roundTrip);
  assert.equal(ap2.ok, true);
  assert.equal(roundTrip.chaos?.serenaRudeFirstMeet, false);
  assert.equal(roundTrip.chaos?.serenaApologized, true);
  assert.equal(isSecretServiceActive(roundTrip), false);
});

test("全镇地面可对话 NPC 随机顶替（排除哨塔与缺席角色，支持避重连抽）", () => {
  const s = fresh();
  triggerSerenaRudeFirstMeet(s);
  const candidates = listSecretServiceCandidates(s);
  assert.ok(candidates.length >= 10);
  assert.equal(
    candidates.some((n) => n.id === "archer-watch"),
    false,
  );
  // Covers exterior, tavern, manor, and sewer ground NPCs
  const planes = new Set(candidates.map((n) => n.plane));
  assert.deepEqual([...planes].sort(), ["exterior", "manor", "sewer", "tavern"]);

  const excluded = new Set(["hero-captain", "hero-mage"]);
  const first = pickSecretServiceNpcTarget(s, excluded, null, () => 0);
  assert.ok(first);
  assert.equal(excluded.has(first.id), false);

  const second = pickSecretServiceNpcTarget(s, excluded, first.id, () => 0);
  assert.ok(second);
  assert.notEqual(second.id, first.id);

  // Full placement pool sanity check
  assert.ok(TOWN_NPC_PLACEMENTS.some((n) => n.id === "sewer-broker"));
});

test("全套台词严禁现代耳麦/无线电词汇，统一使用奇幻通讯魔法风味", () => {
  const banned = ["耳麦", "无线电", "对讲机", "蓝牙", "耳机"];
  const allTexts = [
    ...SECRET_SERVICE_ARCANE_WHISPERS,
    ...Object.values(SECRET_SERVICE_TALK_LINES),
    ...SECRET_SERVICE_PROXIMITY_LINES,
    ...SECRET_SERVICE_COMBAT_LINES,
    ...SECRET_SERVICE_RETURN_LINES,
  ];
  for (const line of allTexts) {
    for (const word of banned) {
      assert.equal(
        line.includes(word),
        false,
        `Detected forbidden modern term "${word}" in: ${line}`,
      );
    }
  }
  const hasArcaneComms = SECRET_SERVICE_ARCANE_WHISPERS.every(
    (w) =>
      w.includes("传讯咒") || w.includes("秘法传音") || w.includes("星纹传讯"),
  );
  assert.equal(hasArcaneComms, true);
});

test("对话按 F 与贴身靠近双触发撕伪装，并生成加强版 0.28s 极限可弹特勤魔剑士", () => {
  const s = fresh();
  triggerSerenaRudeFirstMeet(s);

  // Branch A: talk trigger
  const rtTalk = createSecretServiceRuntime();
  const targetA = armSecretServiceForTownVisit(
    rtTalk,
    s,
    10,
    undefined,
    "villager-mira",
    () => 0.1,
  );
  assert.ok(targetA);
  assert.equal(rtTalk.phase, "disguised");
  const unmaskEv = triggerSecretServiceUnmask(rtTalk, "talk", 11);
  assert.equal(unmaskEv?.kind, "unmask-start");
  assert.equal(rtTalk.phase, "unmasking");

  const spawnedA = stepSecretServiceDisguise(
    rtTalk,
    0.05,
    12,
    targetA.x - 40,
    targetA.y,
    targetA.plane,
    s,
    false,
  );
  assert.equal(spawnedA.length, 1);
  assert.equal(spawnedA[0]?.kind, "spawn-agent");

  // Branch B: proximity trigger + spawn enhanced agent
  const rtProx = createSecretServiceRuntime();
  const targetB = armSecretServiceForTownVisit(
    rtProx,
    s,
    20,
    undefined,
    "manor-clerk",
    () => 0.2,
  );
  assert.ok(targetB);
  let proxEvents = stepSecretServiceDisguise(
    rtProx,
    0.3,
    20.3,
    targetB.x - 24,
    targetB.y,
    targetB.plane,
    s,
    false,
  );
  assert.equal(proxEvents.length, 0);
  proxEvents = stepSecretServiceDisguise(
    rtProx,
    0.3,
    20.6,
    targetB.x - 24,
    targetB.y,
    targetB.plane,
    s,
    false,
  );
  assert.equal(proxEvents[0]?.kind, "unmask-start");
  assert.equal(rtProx.phase, "unmasking");

  const spawnEvents = stepSecretServiceDisguise(
    rtProx,
    0.02,
    21.0,
    targetB.x - 24,
    targetB.y,
    targetB.plane,
    s,
    false,
  );
  const sp = spawnEvents[0];
  assert.ok(sp && sp.kind === "spawn-agent");

  const agent = createSecretServiceAgentEnemy({
    id: sp.agentId,
    npcId: sp.npcId,
    npcName: sp.npcName,
    x: sp.x,
    y: sp.y,
    plane: sp.plane,
    difficulty: "normal",
    now: 21.0,
    heroX: sp.x - 50,
  });
  const baseElfHp = computeEliteMaxHp(
    chaosCreatureTuning({ type: 4 }).baseHp,
    "elf-blade",
    "normal",
    5,
  );
  assert.ok(agent.hp >= Math.round(baseElfHp * 1.6));
  assert.equal(agent.secretServiceAgent, true);
  assert.equal(agent.secretServicePlane, "manor");
  assert.equal(elfWindupDuration(agent), 0.28);
  // Clamped safely inside manor 2F platform (-4380 .. -3700)
  assert.ok(agent.minX >= -4380 && agent.maxX <= -3700);
});

test("击退特勤发 18 珠币并返还真身吐槽，当街被杀触发专属 MC 播报", () => {
  const s = fresh();
  s.beadCoins = 10;
  triggerSerenaGrudgeFlag(s);
  const rt = createSecretServiceRuntime();
  armSecretServiceForTownVisit(rt, s, 5, undefined, "villager-mira", () => 0);

  const def = resolveSecretServiceDefeated(rt, 12, s, () => 0);
  assert.equal(def.coins, SECRET_SERVICE_REWARD_COINS);
  assert.equal(s.beadCoins, 28);
  assert.equal(s.chaos?.secretServiceKills, 1);
  assert.equal(rt.clearedThisVisit, true);
  assert.equal(rt.returnedNpcId, "villager-mira");
  assert.ok(def.returnLine.length > 0);

  const death = buildMcDeathScreen({
    cause: "secret-service",
    killerName: "果干摊主 · 米拉",
    rng: () => 0,
  });
  assert.equal(death.headline, "GAME OVER · 特勤暗杀");
  assert.equal(
    death.mcBroadcast,
    "你被伪装成「果干摊主 · 米拉」的精灵王庭特勤当街暗杀了",
  );
  assert.equal(death.serenaQuip.includes("耳麦"), false);
  assert.ok(death.serenaQuip.includes("传讯"));
});
