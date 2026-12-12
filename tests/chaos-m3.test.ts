import assert from "node:assert/strict";
import test from "node:test";
import { applyChaosBossTuning, createUnhingedGuardian, stepUnhingedGuardian } from "../src/boss.ts";
import {
  apologizeToSerena,
  createFinalFakeDeathState,
  createSerenaGrudgeRuntime,
  hitRoyalCavalry,
  maybeTriggerFinalFakeDeath,
  parryRoyalCavalry,
  spawnRoyalCavalry,
  stepFinalFakeDeath,
  stepRoyalCavalry,
  stepSerenaGrudge,
  triggerSerenaGrudgeFlag,
} from "../src/chaos/cavalry-boss-madness.ts";
import { buildMoonDeerScript } from "../src/content/moon-deer-cutscene.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { createUnhingedMorgaBoss, stepUnhingedMorgaBoss } from "../src/morga-boss.ts";
import { createChaosOocPrincess, stepChaosOocPrincess } from "../src/princess.ts";
import { fresh } from "../src/state.ts";
import { createTownChaosWanted, escalateTownImmediateMax, stepTownChaosCombat } from "../src/town/wanted.ts";
import {
  createWestAssassinOocState,
  recordWestAssassinSlashResult,
  stepWestAssassinOoc,
} from "../src/town/west-assassin.ts";

test("西维王国重骑兵号角冲锋、挑飞高跳、弹反坠马与 2× 破甲击杀", () => {
  const cav = spawnRoyalCavalry({
    id: "cav-1",
    source: "debt",
    heroX: 800,
    heroY: 1100,
    facing: 1,
    now: 0,
  });
  assert.equal(cav.phase, "horn");

  // Horn expires after 0.85s -> enters charge
  stepRoyalCavalry(cav, 0.016, 0.9, 800, 1100, false);
  assert.equal(cav.phase, "charge");

  // Move horse close to hero -> hits & launches hero skyward (-720)
  cav.x = 790;
  const hitStep = stepRoyalCavalry(cav, 0.016, 0.95, 800, 1100, false);
  assert.equal(hitStep.struckHero, true);
  assert.equal(hitStep.launchVy, -720);

  // Parry dismounts rider & doubles hit damage
  const parried = parryRoyalCavalry(cav, 1.0);
  assert.equal(parried, true);
  assert.equal(cav.phase, "dismounted");

  const dmg = hitRoyalCavalry(cav, 3, 1.1);
  assert.equal(dmg.dealt, 6);
  const kill = hitRoyalCavalry(cav, 3, 1.2);
  assert.equal(kill.defeated, true);
});

test("终幕 Boss 假死弹出伪结局横幅，随后真二阶段满怒复活；镜主双倍护盾", () => {
  const finalBoss = createUnhingedGuardian(false, "normal", "final");
  applyChaosBossTuning(finalBoss);
  const fd = createFinalFakeDeathState();

  finalBoss.hp = 0;
  const faked = maybeTriggerFinalFakeDeath(finalBoss, fd, 10);
  assert.equal(faked, true);
  assert.equal(fd.active, true);
  assert.ok(fd.bannerText?.includes("试玩版"));
  assert.equal(finalBoss.hp, 1);

  const beforeRevive = stepFinalFakeDeath(finalBoss, fd, 12.0);
  assert.equal(beforeRevive.revived, false);

  const revived = stepFinalFakeDeath(finalBoss, fd, 13.0);
  assert.equal(revived.revived, true);
  assert.ok(revived.toast?.includes("二阶段"));
  assert.ok(finalBoss.hp > 10);
  assert.equal(finalBoss.enraged, true);

  const mirror = createUnhingedGuardian(false, "normal", "mirror");
  applyChaosBossTuning(mirror);
  assert.equal(mirror.shield, 4);
});

test("艾蕾诺亚半血超位魔法核爆触发、莫尔加六根熔炉柱与中途反转光束", () => {
  const pr = createChaosOocPrincess({
    id: "pr-chaos",
    encounterId: "e5",
    x: 1000,
    y: 1100,
    arena: { left: 600, right: 1400 },
    clock: 0,
  });
  pr.chaosOverdrive = true;
  pr.hp = Math.floor(pr.maxHp * 0.45);
  const prEvents = stepChaosOocPrincess(pr, { x: 820, y: 1100, onGround: true }, 0.016, 0.2);
  const nukeEv = prEvents.find((e) => e.kind === "chaos-overtier-nuke");
  assert.ok(nukeEv && nukeEv.kind === "chaos-overtier-nuke");
  assert.ok(nukeEv.chantLine.includes("超位魔法"));

  const m = createUnhingedMorgaBoss({ difficulty: "normal", clock: 0, phase2: true });
  m.chaosOverdrive = true;
  m.lastMove = "hammer";
  // Test 6 simultaneous furnace pillars in phase 2
  m.phase = "pillars-warn";
  m.phaseAt = 1.0;
  m.until = 1.1;
  m.pillarTargets = [40800, 41000, 41200, 41400, 41600, 41800];
  const pEv = stepUnhingedMorgaBoss(m, { x: 41200, y: 1760 }, 0.016, 1.2);
  const pillarsEv = pEv.find((e) => e.kind === "furnace-pillars");
  assert.ok(pillarsEv && pillarsEv.kind === "furnace-pillars");
  assert.equal(pillarsEv.targets.length, 6);

  // Test mid-sweep rift beam reversal
  m.phase = "rift-beam";
  m.phaseAt = 2.0;
  m.until = 2.92;
  m.beamDir = 1;
  m.beamReversed = false;
  const beamEv = stepUnhingedMorgaBoss(m, { x: 41300, y: 1760 }, 0.016, 2.55);
  assert.equal(m.beamReversed, true);
  assert.equal(m.beamDir, -1);
  assert.ok(beamEv.some((e) => e.kind === "beam-reverse"));
});

test("雾隙无影客 第19刀触发「策划现场加更 30 连」+ 末刀假假真双虚晃，城镇秒★3三连弩", () => {
  const s = fresh();
  const assassin = createWestAssassinOocState();
  assassin.chaosExtensionEnabled = true;

  stepWestAssassinOoc(assassin, 0.016, 1.0, -6280, 1220, "exterior", s, false, false, () => 0);
  stepWestAssassinOoc(assassin, 0.016, 1.7, -6280, 1220, "exterior", s, false, false, () => 0);
  assert.equal(assassin.phase, "active");

  assassin.slashIndex = 18;
  assassin.nextStrikeAt = 10.0;
  const extEvents = stepWestAssassinOoc(
    assassin,
    0.016,
    2.0,
    -6280,
    1220,
    "exterior",
    s,
    false,
    false,
    () => 0,
  );
  assert.ok(extEvents.some((e) => e.type === "chaosExtend" && e.newTotal === 30));
  assert.equal(assassin.totalSlashes, 30);
  assert.equal(assassin.script.length, 30);
  assert.equal(assassin.script[29]?.doubleFeint, true);
  assert.equal(assassin.script[29]?.lethal, true);

  // Verify double-feint triggers two crimson flashes before strike #30
  assassin.slashIndex = 29;
  assassin.currentSpec = assassin.script[29]!;
  assassin.feintEmittedFor = -1;
  assassin.secondFeintEmittedFor = -1;
  assassin.nextStrikeAt = 20.0;
  const f1 = stepWestAssassinOoc(assassin, 0.016, 19.65, -6100, 1220, "exterior", s);
  const f2 = stepWestAssassinOoc(assassin, 0.016, 19.8, -6100, 1220, "exterior", s);
  assert.ok(f1.some((e) => e.type === "feintFlash"));
  assert.ok(f2.some((e) => e.type === "feintFlash"));

  // Complete slash 30 -> retreats cleanly
  assassin.slashIndex = 30;
  assassin.parryCount = 30;
  const fin = recordWestAssassinSlashResult(assassin, true, 20.1, s);
  assert.ok(fin && fin.type === "retreat" && fin.total === 30 && fin.perfect);

  // Morning Mist Town instant ★3 + triple ballista bolts
  const wanted = createTownChaosWanted();
  const maxEvents = escalateTownImmediateMax(wanted, -1800, 10, s);
  assert.equal(wanted.level, 3);
  assert.equal(wanted.chaosBallistaTriple, true);
  assert.ok(maxEvents.some((e) => e.type === "wantedEscalated" && e.level === 3));

  wanted.ballista.phase = "aim";
  wanted.ballista.phaseAt = 10;
  stepTownChaosCombat(wanted, 0.016, 11.2, -1600, 1260, "exterior", s);
  assert.equal(wanted.projectiles.filter((p) => p.kind === "ballista-bolt").length, 3);
});

test("塞蕾娜记仇机制（三次定住→假放开→再定）与垂星界关道歉解除，且零阿拉伯数字吐槽", () => {
  const s = fresh();
  const rt = createSerenaGrudgeRuntime();
  triggerSerenaGrudgeFlag(s);
  assert.equal(s.chaos?.serenaGrudge, true);

  // Script still has ZERO Arabic digits even with grudge active
  const nodes = buildMoonDeerScript(s);
  for (const n of nodes) {
    assert.equal(/\d/.test(n.text), false, `Moon-deer line has digit: ${n.text}`);
  }

  // Starts bind at nextCheckAt
  const b1 = stepSerenaGrudge(rt, s, 5.0, true, () => 0.1);
  assert.equal(b1.boundHero, true);
  assert.equal(b1.phase, "bind");

  // Bait release after 1.8s
  const bait = stepSerenaGrudge(rt, s, 6.9, true, () => 0.1);
  assert.equal(bait.boundHero, false);
  assert.equal(bait.phase, "bait-release");

  // Re-bind after 1.3s
  const rb = stepSerenaGrudge(rt, s, 8.3, true, () => 0.1);
  assert.equal(rb.boundHero, true);
  assert.equal(rb.phase, "re-bind");

  // Finishes cycle -> triggersThisFight == 1 (max 3 per fight)
  const done1 = stepSerenaGrudge(rt, s, 9.9, true, () => 0.1);
  assert.equal(done1.phase, "idle");
  assert.equal(rt.triggersThisFight, 1);

  // Apologize at Elven Sky-Gate clears grudge & grants 6 beadCoins
  const coinsBefore = s.beadCoins;
  const apol = apologizeToSerena(s);
  assert.equal(apol.ok, true);
  assert.equal(s.chaos?.serenaGrudge, false);
  assert.equal(s.chaos?.serenaApologized, true);
  assert.equal(s.beadCoins, coinsBefore + 6);

  // HUD renders Serena grudge banner & fake ending overlay
  const hud = buildChaosParodyHudMarkup({
    mode: "play",
    tab: "旅程",
    save: s,
    stored: null,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.5,
    bgmVolume: 0.5,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "s1", intensity: "normal", ducked: false },
    boonChoices: null,
    toastText: "",
    toastUntil: 0,
    gradeBanner: null,
    nowReal: 0,
    storageOK: true,
    toastVisible: false,
    scene: {
      started: true,
      x: 500,
      y: 1100,
      region: 0,
      hp: 4,
      maxHp: 5,
      energy: 100,
      clock: 10,
      dashAt: -999,
      healAt: -999,
      riposteUntil: -999,
      dewShield: 0,
      snared: true,
      snareRemaining: 1.5,
      chilled: false,
      chillRemaining: 0,
      dollActive: false,
      dollRecoverReady: false,
      killStreak: 0,
      lastKillAt: -999,
      pickupAt: -999,
      pickupCount: 0,
      roomBannerAt: -999,
      roomBannerIndex: 0,
      arena: true,
      inEncounter: false,
      bosses: [],
      bossTrailPct: () => 0,
      encounterCleared: new Set(),
      guideEnabled: true,
      guideChangedAt: 0,
      guideObjective: { id: "g", room: 0, title: "前进", detail: "推进" },
      nextGuideStep: { action: "向右" },
      lensObjective: "前进",
      training: false,
      totalBeads: 0,
      stats: { dashCooldown: 0.7, maxAirJumps: 1, bindCost: 25, streakDuration: 6 },
      skillSlots: [],
      chaos: {
        wheelchairActive: false,
        hotfix: null,
        loan: null,
        serenaGrudgeActive: true,
        serenaBanner: "🌙 塞蕾娜：敢把精灵的事抖给西维人？给我定住！",
        fakeEndingText: "✧ 恭喜通关《晨露之门 · 试玩版》！感谢游玩！",
        popup: null,
      },
    },
  });
  assert.ok(hud.markup.includes("🌙 塞蕾娜记仇中"));
  assert.ok(hud.markup.includes("chaos-serena-grudge-banner"));
  assert.ok(hud.markup.includes("chaos-fake-ending-banner"));
});
