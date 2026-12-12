import assert from "node:assert/strict";
import test from "node:test";
import { createBourneRuntime } from "../src/chaos/bourne-madness.ts";
import {
  activateInferiorRelic,
  CHAOS_V13_PATCH_HEADLINE,
  CHAOS_V13_TITLE,
  computeLabOdds,
  createLabRuntime,
  equipRelicInSlot,
  grantLabData,
  INFERIOR_RELICS,
  isComboMacroActive,
  LAB_INSTITUTES,
  LAB_INTEL_CATALOG,
  LAB_SURVEY_NO_REFUND,
  recordComboMacroChain,
  resolveRoyalCrownChoice,
  sellLabIntelData,
  stepLabRuntime,
  submitLabSatisfactionSurvey,
  swapActiveRelicSlot,
} from "../src/chaos/experimental-malpractice.ts";
import { buildMcDeathScreen } from "../src/chaos/overtier-chaos.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh, parseChaosParodySave } from "../src/state.ts";

test("v1.3 精选 12 件劣等宝具、5 大科研机构、7 份实验数据定价与不稳定度 82/15/3/1.20× 模型", () => {
  assert.equal(INFERIOR_RELICS.length, 12);
  const comboRelic = INFERIOR_RELICS.find((r) => r.id === "combo-macro");
  assert.ok(comboRelic && comboRelic.isStarter && comboRelic.unlockRep === 0);
  assert.equal(LAB_INSTITUTES.length, 5);
  assert.equal(LAB_INTEL_CATALOG.length, 7);

  const odds20 = computeLabOdds(20, false);
  assert.equal(odds20.normalPct, 82);
  assert.equal(odds20.sideEffectPct, 15);
  assert.equal(odds20.catastrophePct, 3);
  assert.equal(odds20.powerMultiplier, 1.2);
  assert.equal(odds20.evaluationText, "科研部门评价实验条件良好");

  const oddsOverload = computeLabOdds(60, true);
  assert.equal(oddsOverload.powerMultiplier, 1.95);
  assert.ok(oddsOverload.catastrophePct > 20);

  const intelPrices = Object.fromEntries(
    LAB_INTEL_CATALOG.map((d) => [d.id, d.price]),
  );
  assert.equal(intelPrices["lab-normal-report"], 5);
  assert.equal(intelPrices["lab-anomaly-report"], 12);
  assert.equal(intelPrices["lab-resonance-data"], 25);
  assert.equal(intelPrices["lab-catastrophe-report"], 40);
  assert.equal(intelPrices["lab-mirror-copy-record"], 60);
  assert.equal(intelPrices["lab-overtier-core-data"], 100);
  assert.equal(intelPrices["lab-serena-mirror-reaction"], 2);
});

test("宝具激活、双槽切换、跨宝具共振、18 秒科研失控与失败双倍声望", () => {
  const save = fresh();
  const labRt = createLabRuntime();
  const bourneRt = createBourneRuntime();
  let energy = 100;
  const consume = (c: number) => {
    energy -= c;
  };

  assert.equal(swapActiveRelicSlot(save), 1);
  assert.equal(swapActiveRelicSlot(save), 0);

  // Force-unlock annihilation-core via safety bypass (+25 instability)
  const bypassed = equipRelicInSlot(save, 1, "annihilation-core", true);
  assert.equal(bypassed.ok, true);
  assert.equal(bypassed.unlockedByBypass, true);
  assert.equal(save.chaos!.labInstability, 45);

  // Equip time-watch & causal-boots for Time Rebound resonance
  equipRelicInSlot(save, 0, "time-watch");
  equipRelicInSlot(save, 1, "causal-boots");
  const r1 = activateInferiorRelic(save, labRt, {
    nowSec: 10,
    currentEnergy: energy,
    consumeEnergy: consume,
    bourneRt,
    relicIdOverride: "time-watch",
    rng: () => 0.9, // normal
  });
  assert.equal(r1.ok, true);
  assert.equal(r1.outcome, "normal");
  assert.ok(energy < 100);

  // Advance posHistory and fire causal-boots within 12s -> Time Rebound resonance + side-effect/catastrophe double rep!
  stepLabRuntime(save, labRt, 11, 200, 1100, energy, consume, bourneRt);
  stepLabRuntime(save, labRt, 14, 900, 1100, energy, consume, bourneRt);
  const r2 = activateInferiorRelic(save, labRt, {
    nowSec: 15,
    currentEnergy: energy,
    consumeEnergy: consume,
    bourneRt,
    relicIdOverride: "causal-boots",
    rng: () => 0.1, // side effect / catastrophe -> 2x+ rep
  });
  assert.equal(r2.ok, true);
  assert.ok(r2.resonance);
  assert.equal(r2.resonance!.id, "time-rebound");
  assert.ok((save.chaos!.labDataCounts?.["lab-resonance-data"] ?? 0) >= 1);
  assert.ok((save.chaos!.labInstituteRep?.["sivi-academy"] ?? 0) >= 24);

  // Pushing instability to 100 triggers 18s out-of-control state that auto-fires every 5s
  save.chaos!.labInstability = 95;
  equipRelicInSlot(save, 0, "wealth-coin");
  const r3 = activateInferiorRelic(save, labRt, {
    nowSec: 20,
    currentEnergy: 100,
    consumeEnergy: consume,
    bourneRt,
    relicIdOverride: "wealth-coin",
    rng: () => 0.9,
  });
  assert.equal(r3.triggeredOutOfControl, true);
  assert.ok((save.beadCoins ?? 0) >= 50);
  assert.ok((save.chaos!.labDebtCoins ?? 0) >= 100);
  assert.equal(labRt.outOfControlUntil, 38);

  const autoTick = stepLabRuntime(
    save,
    labRt,
    26,
    900,
    1100,
    0,
    consume,
    bourneRt,
    () => 0.5,
  );
  assert.ok(autoTick.autoActivated?.ok);
});

test("塞蕾娜仿制月镜没收、非法王权四选一、8 种科研死屏 + 强制满意度调查与数据双端变现", () => {
  const save = fresh();
  const labRt = createLabRuntime();
  const bourneRt = createBourneRuntime();

  // Mirror confiscation (+40 displeasure + 2 & 60 data)
  const mRes = activateInferiorRelic(save, labRt, {
    nowSec: 5,
    currentEnergy: 100,
    consumeEnergy: () => {},
    bourneRt,
    relicIdOverride: "cheap-mirror",
    rng: () => 0.08, // side effect -> mirror confiscation
  });
  assert.equal(mRes.triggeredMirrorConfiscation, true);
  assert.equal(labRt.pendingPopup?.kind, "mirror-confiscation");
  assert.ok((save.chaos!.serenaDispleasure ?? 0) >= 40);
  assert.equal(save.chaos!.labDataCounts?.["lab-serena-mirror-reaction"], 1);
  assert.equal(save.chaos!.labDataCounts?.["lab-mirror-copy-record"], 1);

  // Selling mirror reaction & copy record to Both ("一鱼两吃") integrates with v1.2 intel system
  const soldReact = sellLabIntelData(
    save,
    labRt,
    bourneRt,
    "lab-serena-mirror-reaction",
    "both",
    10,
  );
  assert.equal(soldReact.ok, true);
  assert.equal(soldReact.coinsEarned, 4);
  assert.ok((save.chaos!.intelRevenue ?? 0) >= 4);

  // Crown 4-choice dialog: option 1 -> royal etiquette, option 3 -> lab-crown-auth death, option 4 -> fine & live
  assert.equal(
    resolveRoyalCrownChoice(save, labRt, "order-retreat").triggerRoyalEtiquette,
    true,
  );
  assert.equal(
    resolveRoyalCrownChoice(save, labRt, "lost-brother").executeCause,
    "lab-crown-auth",
  );
  save.beadCoins = 30;
  const coop = resolveRoyalCrownChoice(save, labRt, "lab-cooperate");
  assert.equal(coop.triggerRoyalEtiquette, false);
  assert.equal(coop.executeCause, null);
  assert.equal(save.beadCoins, 20);

  // All 8 MC lab accident death broadcasts + mandatory satisfaction survey
  const expectedBroadcasts: Record<string, string> = {
    "lab-watch-debt": "持灯者未能按时偿还时间债务。",
    "lab-boots-crash": "持灯者发现速度与安全并不成正比。",
    "lab-annihilation-core": "持灯者成功验证了实验装置的毁灭能力。",
    "lab-immortality-debt": "持灯者对「不死」一词产生了错误理解。",
    "lab-gravity-fault": "持灯者重新发现了重力。",
    "lab-crown-auth": "持灯者未能获得王室成员身份认证。",
    "lab-resonance-catastrophe": "持灯者为魔法工程学的发展作出了不可逆贡献。",
    "lab-revive-denied": "持灯者的复活申请因技术原因未获批准。",
    "lab-combo-macro":
      "持灯者给全场敌人免费分发了零冷却连招宏，并在 0.4 秒内见证了开源社区的力量。",
  };
  for (const [cause, text] of Object.entries(expectedBroadcasts)) {
    const ds = buildMcDeathScreen({
      cause: cause as Parameters<typeof buildMcDeathScreen>[0]["cause"],
      rng: () => 0,
    });
    assert.equal(ds.isLabAccident, true);
    assert.equal(ds.mcBroadcast, text);
    assert.ok(ds.serenaQuip.includes("今天都不用亲自动手了"));
  }

  const survey = submitLabSatisfactionSurvey(save, 5);
  assert.ok(survey.reply.includes(LAB_SURVEY_NO_REFUND));
  assert.equal(survey.grantedReport, "lab-catastrophe-report");
  assert.equal(save.chaos!.labSurveysCompleted, 1);

  // Save serialization round-trip preserves v1.3 fields
  grantLabData(save, "lab-overtier-core-data", 2);
  const restored = parseChaosParodySave(JSON.stringify(save));
  assert.ok(restored?.chaos);
  assert.equal(restored!.chaos!.labSurveysCompleted, 1);
  assert.equal(restored!.chaos!.labDataCounts?.["lab-overtier-core-data"], 2);

  // HUD rendering check (Title + Workbench + 2-slot dock)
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
  assert.ok(titleHud.markup.includes(CHAOS_V13_TITLE));
  assert.ok(titleHud.markup.includes(CHAOS_V13_PATCH_HEADLINE));

  labRt.workbenchOpen = true;
  const playHud = buildChaosParodyHudMarkup({
    mode: "play",
    tab: "旅程",
    save,
    stored: save,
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
    nowReal: 1000,
    storageOK: true,
    toastVisible: false,
    scene: {
      started: true,
      x: 760,
      y: 1100,
      region: 0,
      maxHp: 5,
      hp: 5,
      energy: 100,
      clock: 22,
      dashAt: -999,
      healAt: -999,
      riposteUntil: -999,
      dewShield: 0,
      snared: false,
      snareRemaining: 0,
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
      arena: false,
      inEncounter: false,
      training: false,
      guideEnabled: false,
      lensObjective: "",
      encounterCleared: new Set<string>(),
      skillSlots: [],
      stats: {
        dashCooldown: 0.4,
        healCooldown: 2,
        healCost: 45,
        maxAirJumps: 1,
        streakDuration: 3,
      },
      chaos: {
        wheelchairActive: false,
        hotfix: null,
        loan: null,
        v13: { runtime: labRt },
        popup: null,
      },
    } as never,
  });
  assert.ok(playHud.markup.includes("data-lab-workbench"));
  assert.ok(playHud.markup.includes("data-lab-overload"));
});

test("12号宝具《劣等无限连宏核心》：8秒零CD超频、敌我共享热点副作用、双共振与残影清理", () => {
  const save = fresh();
  const labRt = createLabRuntime();
  const bourneRt = createBourneRuntime();
  let energy = 100;
  const consume = (c: number) => {
    energy -= c;
  };

  assert.equal(equipRelicInSlot(save, 0, "combo-macro").ok, true);
  assert.equal(equipRelicInSlot(save, 1, "time-watch").ok, true);

  // 1. Normal activation -> 8s combo macro overclock without enemy hotspot leak
  const normalRes = activateInferiorRelic(save, labRt, {
    nowSec: 10,
    currentEnergy: energy,
    consumeEnergy: consume,
    bourneRt,
    relicIdOverride: "combo-macro",
    rng: () => 0.9,
  });
  assert.equal(normalRes.ok, true);
  assert.equal(normalRes.outcome, "normal");
  assert.equal(isComboMacroActive(labRt, 10), true);
  assert.equal(isComboMacroActive(labRt, 17.9), true);
  assert.equal(isComboMacroActive(labRt, 18.1), false);
  assert.ok(labRt.enemyMacroUntil < 0);

  // Record chains & verify trail pruning in stepLabRuntime
  assert.equal(recordComboMacroChain(labRt, 500, 1100, 1, 10.2), 1);
  assert.equal(recordComboMacroChain(labRt, 700, 1100, 1, 10.4), 2);
  assert.equal(labRt.comboMacroTrails.length, 2);
  stepLabRuntime(save, labRt, 11.0, 700, 1100, energy, consume, bourneRt);
  assert.equal(labRt.comboMacroTrails.length, 0);

  // 2. Side-effect -> leaks shared zero-CD Wi-Fi hotspot (2.2x enemy speed for 5s)
  const labSide = createLabRuntime();
  const saveSide = fresh();
  saveSide.chaos!.labInstability = 40;
  const sideRes = activateInferiorRelic(saveSide, labSide, {
    nowSec: 20,
    currentEnergy: 100,
    consumeEnergy: consume,
    bourneRt,
    relicIdOverride: "combo-macro",
    rng: () => 0.1,
  });
  assert.equal(sideRes.ok, true);
  assert.equal(sideRes.outcome, "side-effect");
  assert.equal(labSide.enemyMacroRate, 2.2);
  assert.equal(labSide.enemyMacroUntil, 25);

  // 3. Catastrophe -> open-source 3.0x broadcast for 6.5s
  const labCat = createLabRuntime();
  const saveCat = fresh();
  saveCat.chaos!.labInstability = 90;
  const catRes = activateInferiorRelic(saveCat, labCat, {
    nowSec: 30,
    currentEnergy: 100,
    consumeEnergy: consume,
    bourneRt,
    relicIdOverride: "combo-macro",
    rng: () => 0.01,
  });
  assert.equal(catRes.ok, true);
  assert.equal(catRes.outcome, "catastrophe");
  assert.equal(labCat.enemyMacroRate, 3.0);
  assert.equal(labCat.enemyMacroUntil, 36.5);

  // 4. Dual resonances: time-watch (timestop-dps-ban) & forged-sword (blade-storm-overload)
  const resTime = activateInferiorRelic(save, labRt, {
    nowSec: 12,
    currentEnergy: 100,
    consumeEnergy: consume,
    bourneRt,
    relicIdOverride: "time-watch",
    rng: () => 0.9,
  });
  assert.equal(resTime.resonance?.id, "timestop-dps-ban");
  assert.equal(labRt.timestopDpsBanArmed, true);
  const preBurstTick = stepLabRuntime(
    save,
    labRt,
    labRt.timeWatchUntil + 0.1,
    700,
    1100,
    100,
    consume,
    bourneRt,
  );
  assert.equal(preBurstTick.timestopDpsBurstChains, 2);
  assert.equal(labRt.timestopDpsBanArmed, false);

  const labSword = createLabRuntime();
  const saveSword = fresh();
  activateInferiorRelic(saveSword, labSword, {
    nowSec: 50,
    currentEnergy: 100,
    consumeEnergy: consume,
    bourneRt,
    relicIdOverride: "combo-macro",
    rng: () => 0.9,
  });
  const resSword = activateInferiorRelic(saveSword, labSword, {
    nowSec: 52,
    currentEnergy: 100,
    consumeEnergy: consume,
    bourneRt,
    relicIdOverride: "forged-sword",
    rng: () => 0.9,
  });
  assert.equal(resSword.resonance?.id, "blade-storm-overload");
  assert.ok(labSword.bladeStormUntil >= 62);
});
