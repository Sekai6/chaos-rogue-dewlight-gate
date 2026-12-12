import assert from "node:assert/strict";
import test from "node:test";
import { buildChaosCodexEntries } from "../src/codex-data.ts";
import { renderCodexParodyShell } from "../src/codex-ui.ts";
import {
  chooseRoyalEtiquetteAction,
  computeSerenaMood,
  createGardenTrapRuntime,
  createRoyalEtiquetteRuntime,
  createRoyalPatrolRuntime,
  mashGardenTrapEscape,
  performHeroTaunt,
  performRoyalSalute,
  recordSerenaOffense,
  ROYAL_RESPECT_LAW,
  startRoyalEtiquette,
  stepGardenTrap,
  stepRoyalEtiquette,
  stepRoyalPatrol,
  triggerGardenTrapImmediate,
  triggerRoyalPatrolDemand,
  tryParryGardenTrapExecute,
} from "../src/chaos/her-highness.ts";
import { triggerSerenaGrudgeFlag } from "../src/chaos/cavalry-boss-madness.ts";
import { buildMcDeathScreen } from "../src/chaos/overtier-chaos.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh, parseChaosParodySave } from "../src/state.ts";

test("CHAOS v1.1 情绪阶梯与 6 条作死/吃里扒外路径正确升级与持久化", () => {
  const save = fresh();
  assert.equal(computeSerenaMood(save).tier, "amused");

  const taunt = performHeroTaunt(save, 5, -999, false, () => 0.1);
  assert.equal(taunt.fired, true);
  assert.ok(taunt.bubbleText.includes("小月鹿") || taunt.bubbleText.includes("小鹿"));
  assert.equal(taunt.offense, "little-deer-slur");
  assert.equal(computeSerenaMood(save).tier, "not-amused");

  // Cooldown suppresses rapid spam
  assert.equal(performHeroTaunt(save, 5.4, 5, false).fired, false);

  // Traitor betrayal elevates immediately to betrayal-exec tier
  triggerSerenaGrudgeFlag(save);
  const m = computeSerenaMood(save);
  assert.equal(m.tier, "betrayal-exec");
  assert.equal(m.traitor, true);

  // Round-trip save persistence keeps v1.1 fields
  save.chaos!.serenaLawEnacted = true;
  save.chaos!.serenaCodexDoodled = true;
  save.chaos!.serenaSaluteCount = 3;
  const restored = parseChaosParodySave(JSON.stringify(save));
  assert.ok(restored?.chaos);
  assert.equal(restored!.chaos!.serenaTraitorBetrayal, true);
  assert.equal(restored!.chaos!.serenaLawEnacted, true);
  assert.equal(restored!.chaos!.serenaCodexDoodled, true);
  assert.equal(restored!.chaos!.serenaSaluteCount, 3);
  assert.equal(restored!.chaos!.serenaTauntCount, 1);
});

test("花园外勤 Hit Team Trap+Execute：诱饵踩阵、连按挣脱(+8)、0.26s 极限弹反(+14)与超时处决", () => {
  const save = fresh();
  recordSerenaOffense(save, "taunt-key");

  // 1. Bait spawn & spring + mash escape (+8 coins)
  const rt = createGardenTrapRuntime(0);
  const spawn = stepGardenTrap(rt, save, 10, 900, 1100, true, 1);
  assert.equal(spawn.kind, "bait-spawned");
  assert.equal(rt.phase, "bait");

  const sprung = stepGardenTrap(rt, save, 11, rt.baitX, 1100, true, 1);
  assert.equal(sprung.kind, "sprung");
  assert.equal(rt.phase, "trapped");

  for (let i = 0; i < 6; i++) {
    assert.equal(mashGardenTrapEscape(rt, save, 11.2 + i * 0.1).escaped, false);
  }
  const win = mashGardenTrapEscape(rt, save, 11.9);
  assert.equal(win.escaped, true);
  assert.equal(win.coins, 8);
  assert.equal(save.beadCoins, 8);

  // 2. 0.26s execute parry window (+14 coins)
  triggerGardenTrapImmediate(rt, 1200, 1100, 50);
  assert.equal(tryParryGardenTrapExecute(rt, save, 51.0).parried, false);
  const parry = tryParryGardenTrapExecute(rt, save, rt.executeAt - 0.1);
  assert.equal(parry.parried, true);
  assert.equal(parry.coins, 14);
  assert.equal(save.beadCoins, 22);

  // 3. Timeout execution + MC death screen
  triggerGardenTrapImmediate(rt, 1200, 1100, 100);
  const execEv = stepGardenTrap(rt, save, rt.executeAt + 0.05, 1200, 1100, true, 1);
  assert.equal(execEv.kind, "executed");
  const ds = buildMcDeathScreen({ cause: "garden-hit-team", rng: () => 0 });
  assert.equal(ds.headline, "GAME OVER · 外勤绝杀");
  assert.ok(ds.mcBroadcast.includes("交叉星刃"));
});

test("月之化身强制皇室礼仪：缴械矮化、吻手摸头、二次拒吻月柱蒸发、颁布与撕毁《若干规定》", () => {
  const save = fresh();
  triggerSerenaGrudgeFlag(save);
  const rt = createRoyalEtiquetteRuntime();

  startRoyalEtiquette(rt, save, 800, 1100, 10, "背主泄密");
  assert.equal(rt.disarmed, true);
  assert.equal(rt.dwarfScaleX, 0.78);
  assert.equal(rt.dwarfScaleY, 0.62);
  assert.equal(rt.traitorMode, true);
  assert.ok(rt.speakerLine.includes("吃里扒外小东西"));

  // 1st refusal slams hero smaller (-30%) without killing immediately
  const r1 = chooseRoyalEtiquetteAction(rt, save, "refuse", 11);
  assert.equal(r1.verdict, "continue");
  assert.equal(rt.phase, "slammed");
  assert.equal(rt.dwarfScaleX, 0.56);
  assert.equal(rt.dwarfScaleY, 0.42);
  stepRoyalEtiquette(rt, save, 12.6);
  assert.equal(rt.phase, "kneel-choice");

  // Kiss hand -> pat animation -> law proclamation with 3 articles
  const k = chooseRoyalEtiquetteAction(rt, save, "kiss-hand", 13);
  assert.equal(k.verdict, "continue");
  assert.equal(rt.phase, "kiss-and-pat");
  assert.ok(rt.speakerLine.includes("摸") || rt.speakerLine.includes("脑门"));
  stepRoyalEtiquette(rt, save, 16);
  assert.equal(rt.phase, "law-proclaim");
  assert.deepEqual(ROYAL_RESPECT_LAW.articles, [
    "第一条：本殿下永远是对的。",
    "第二条：不允许任何不好的态度。",
    "第三条：如有异议，参见第一条。",
  ]);

  // Accept law restores sword & full stature
  const acc = chooseRoyalEtiquetteAction(rt, save, "accept-law", 16.5);
  assert.equal(acc.verdict, "law-accepted");
  assert.equal(rt.disarmed, false);
  assert.equal(rt.dwarfScaleX, 1);
  assert.equal(rt.dwarfScaleY, 1);
  assert.equal(save.chaos!.serenaLawEnacted, true);

  // 2nd consecutive refusal triggers silver-moon pillar execution
  startRoyalEtiquette(rt, save, 800, 1100, 30, "再犯");
  chooseRoyalEtiquetteAction(rt, save, "refuse", 31);
  stepRoyalEtiquette(rt, save, 33);
  const r2 = chooseRoyalEtiquetteAction(rt, save, "refuse", 33.5);
  assert.equal(r2.verdict, "execute-pillar");
  assert.equal(stepRoyalEtiquette(rt, save, 34.5).executeNow, true);

  // Tearing the law also executes immediately
  startRoyalEtiquette(rt, save, 800, 1100, 40, "礼仪");
  chooseRoyalEtiquetteAction(rt, save, "kiss-hand", 40.5);
  stepRoyalEtiquette(rt, save, 43.2);
  assert.equal(rt.phase, "law-proclaim");
  const torn = chooseRoyalEtiquetteAction(rt, save, "tear-law", 43.5);
  assert.equal(torn.verdict, "execute-pillar");
});

test("《若干规定》日常 H 键巡查行礼(+1 珠币)与超时违抗、博物志法规词条及涂鸦绘制", () => {
  const save = fresh();
  save.chaos!.serenaLawEnacted = true;
  const prt = createRoyalPatrolRuntime(0);
  triggerRoyalPatrolDemand(prt, 900, 1100, 20);
  assert.equal(prt.phase, "demand-salute");

  const sal = performRoyalSalute(prt, save, 21);
  assert.equal(sal.answeredPatrol, true);
  assert.equal(sal.coins, 1);
  assert.equal(save.beadCoins, 1);

  stepRoyalPatrol(prt, save, 22.5, 900, 1100, true);
  assert.equal(prt.phase, "idle");

  // Skipping 3.5s patrol demand records violation
  triggerRoyalPatrolDemand(prt, 900, 1100, 60);
  const viol = stepRoyalPatrol(prt, save, 63.8, 900, 1100, true);
  assert.equal(viol.violated, true);
  assert.equal(save.chaos!.serenaLastOffense, "skipped-salute");

  // Codex law entry + Serena doodle button + sketch + v1.1 title patch log
  const entries = buildChaosCodexEntries(save, { started: true });
  assert.ok(entries.some((e) => e.id === "chronicle:serena-respect-law"));
  save.chaos!.serenaCodexDoodled = true;
  const codexHtml = renderCodexParodyShell(
    save,
    entries,
    {
      category: "chronicles",
      selectedId: "chronicle:moon-princess-serena",
      query: "",
      unlockedOnly: false,
      previewTrack: null,
      started: true,
    },
    (s) => s,
  );
  assert.ok(codexHtml.includes('data-codex-doodle="serena"'));
  assert.ok(codexHtml.includes("小月鹿（本人）"));

  const titleHud = buildChaosParodyHudMarkup({
    mode: "title",
    tab: "旅程",
    save,
    stored: null,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.5,
    bgmVolume: 0.5,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "theme", intensity: "normal", ducked: false },
    boonChoices: null,
    toastText: "",
    toastUntil: 0,
    gradeBanner: null,
    nowReal: 0,
    storageOK: true,
    toastVisible: false,
  });
  assert.ok(titleHud.markup.includes("Her Highness Is Not Amused"));
  assert.ok(
    titleHud.markup.includes("修复了玩家得罪月之王女后仍然可以正常游玩的严重漏洞"),
  );
});
