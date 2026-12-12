import assert from "node:assert/strict";
import test from "node:test";
import {
  answerPolygraphQuestion,
  BILATERAL_COOP_LINES,
  BOURNE_ACHIEVEMENTS,
  BOURNE_INTEL_CATALOG,
  BOURNE_TOWN_EVENTS,
  CHAOS_V12_PATCH_HEADLINE,
  CHAOS_V12_TITLE,
  computeNaturalIntelQuality,
  computeSerenaDispleasure,
  computeTripleTroubleSnapshot,
  createBourneRuntime,
  effectiveIntelPrice,
  forceResolveFallout,
  inspectTownNpcIdentity,
  joinScibNetwork,
  resolveIntelCommodityForBoss,
  resolveScibFreezeAction,
  rollTownNpcIdentities,
  SCIB_BUREAUCRATIC_SIGNATURE_LINE,
  SCIB_FOUNDING_SERENA_STATEMENT,
  sellBourneIntel,
  stepBourneRuntime,
  triggerSpecificTownEvent,
  triggerTavernIntelBrawl,
} from "../src/chaos/bourne-madness.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh, parseChaosParodySave } from "../src/state.ts";
import { TOWN_NPC_PLACEMENTS } from "../src/town/level.ts";

test("v1.2 全量 12 类情报定价、禁忌 1 珠币证据与数值策划误操作 999 珠币", () => {
  assert.equal(BOURNE_INTEL_CATALOG.length, 12);
  const priceMap = Object.fromEntries(
    BOURNE_INTEL_CATALOG.map((c) => [c.id, [c.basePrice, c.sensitivity]]),
  );
  assert.deepEqual(priceMap["garden-terrain"], [3, "低"]);
  assert.deepEqual(priceMap["moon-mirror-optics"], [50, "王室机密"]);
  assert.deepEqual(priceMap["serena-fears-sister"], [1, "禁忌"]);
  assert.equal(resolveIntelCommodityForBoss("dew-crown"), "guardian-patterns");
  assert.equal(resolveIntelCommodityForBoss("morga"), "morga-combat-data");

  const save = fresh();
  const rt = createBourneRuntime();
  triggerSpecificTownEvent(save, rt, "balance-designer-oops", 5);
  const terrain = BOURNE_INTEL_CATALOG.find((c) => c.id === "garden-terrain")!;
  const surge = effectiveIntelPrice(terrain, "credible", save, rt);
  assert.equal(surge.baseAfterEvent, 999);
  assert.equal(surge.netPayout, 999);

  // Selling the 1-coin forbidden rumor spikes Serena displeasure and traitor flag
  const tab = sellBourneIntel(save, rt, "serena-fears-sister", "scib", {
    nowSec: 6,
  });
  assert.equal(tab.ok, true);
  assert.ok(computeSerenaDispleasure(save) >= 35);
  assert.equal(save.chaos!.serenaTraitorBetrayal, true);
});

test("五种情报品质、一鱼两吃造假延迟暴雷、双边反欺诈合作与 SCIB 四阶非战斗制裁", () => {
  const save = fresh();
  save.clearedBosses = ["dew-crown", "twin"];
  save.bestGrades = { r0: "S" };
  save.moonMirror = true;
  const rt = createBourneRuntime();

  const joinRes = joinScibNetwork(save, rt);
  assert.equal(joinRes.firstTime, true);
  assert.equal(joinRes.serenaLine, SCIB_FOUNDING_SERENA_STATEMENT);

  // Complete natural quality when clearing bosses with S grade
  assert.equal(
    computeNaturalIntelQuality(save, "guardian-patterns", rt),
    "complete",
  );

  // Double-sell forged intel ("both") queues delayed exposure on BOTH sides & triggers outdated after
  const doubleSell = sellBourneIntel(
    save,
    rt,
    "moon-mirror-optics",
    "both",
    { forge: true, nowSec: 10, rng: () => 0.1 },
  );
  assert.equal(doubleSell.ok, true);
  assert.ok(save.chaos!.bourneAchievements!.includes("double-dip"));
  assert.ok(save.chaos!.bourneAchievements!.includes("flexible-ethics"));
  assert.equal(rt.pendingFallout.length, 2);

  // Advance clock past exposure -> deceives both SCIB & Royal Court -> triggers bilateral anti-fraud cooperation!
  const stepRes = stepBourneRuntime(save, rt, 60, true, () => 0.1);
  assert.equal(stepRes.fallouts.length, 2);
  assert.equal(save.chaos!.diplomacyState, "anti-fraud-coop");
  assert.equal(rt.pendingPopup?.kind, "coop");
  assert.ok(rt.pendingPopup!.subtitle.includes("共同讨厌玩家"));
  assert.equal(rt.lastSerenaQuip, BILATERAL_COOP_LINES.serena);
  assert.ok(save.chaos!.bourneAchievements!.includes("world-peacemaker"));

  // SCIB Polygraph Q&A drops or raises suspicion accurately
  rt.pendingPopup = null;
  save.chaos!.scibSuspicion = 68;
  const poly = answerPolygraphQuestion(save, rt, 1, "both-and-sold", 70);
  assert.equal(poly.reaction, SCIB_BUREAUCRATIC_SIGNATURE_LINE);
  assert.ok((save.chaos!.scibSuspicion ?? 0) >= 85);

  // Freeze blocks SCIB sales until resolved; apology unfreezes, asylum triggers royal etiquette
  const blocked = sellBourneIntel(save, rt, "garden-terrain", "scib", {
    nowSec: 71,
  });
  assert.equal(blocked.ok, false);
  const apology = resolveScibFreezeAction(save, rt, "apology", 72);
  assert.equal(apology.triggerRoyalEtiquette, false);
  assert.equal(save.chaos!.scibSuspicion, 40);

  save.chaos!.scibSuspicion = 90;
  save.chaos!.scibAccountFrozen = true;
  const asylum = resolveScibFreezeAction(save, rt, "asylum", 73);
  assert.equal(asylum.triggerRoyalEtiquette, true);
  assert.ok(asylum.outcome.includes("永久性礼仪教育"));

  // Outdated refund letter deducts coins peacefully
  save.beadCoins = 20;
  const refundRes = forceResolveFallout(
    save,
    rt,
    {
      id: "outdated-1",
      triggerAt: 0,
      kind: "outdated-refund",
      commodityId: "garden-terrain",
      commodityTitle: "晨露庭院地形资料",
      buyer: "scib",
      refundCoins: 5,
      isDeerJoke: false,
    },
    80,
  );
  assert.equal(save.beadCoins, 15);
  assert.ok(refundRes.detail.includes("5 珠币"));
});

test("6 重镇民暗身份、酒馆对线、SCIB 内部异常、10 城镇事件与全 10 项谍报成就 + 存档还原", () => {
  assert.equal(BOURNE_TOWN_EVENTS.length, 10);
  assert.equal(BOURNE_ACHIEVEMENTS.length, 10);
  assert.ok(TOWN_NPC_PLACEMENTS.some((n) => n.id === "scib-officer"));

  const save = fresh();
  const rt = createBourneRuntime();
  rt.npcIdentities = rollTownNpcIdentities(() => 0.42);
  const assignedRoles = new Set(rt.npcIdentities.map((n) => n.role));
  for (const required of [
    "royal-secret-service",
    "scib-undercover",
    "double-agent",
    "wrongly-suspected",
    "balance-designer",
  ] as const) {
    assert.ok(assignedRoles.has(required), `missing role ${required}`);
  }

  // Tavern brawl unlocks 《我只是来买酒的》
  const brawl = triggerTavernIntelBrawl(save, rt, 10);
  assert.equal(brawl.triggered, true);
  assert.ok(brawl.bartenderLine.includes("我只是想卖点黑啤"));
  assert.ok(save.chaos!.bourneAchievements!.includes("just-want-ale"));

  // Inspecting SCIB officer uncovers internal mole for 《反情报局需要反反情报局》
  const mole = inspectTownNpcIdentity(save, rt, "scib-officer", 12);
  assert.equal(mole.role, "scib-mole");
  assert.ok(save.chaos!.bourneAchievements!.includes("counter-counter-intel"));

  // Unlock remaining achievements (007, royal-public-enemy, cold-war-hot, trade-secrets)
  save.clearedBosses = ["dew-crown", "twin", "mirror", "final"];
  save.moonDeerMet = true;
  save.moonMirror = true;
  save.outlandSeal = true;
  save.town!.westAssassinDefeated = true;
  for (const cid of [
    "garden-terrain",
    "rift-bestiary",
    "guardian-patterns",
    "end-warden-report",
    "morga-combat-data",
    "abyss-witch-shield",
    "assassin-30-slashes",
    "elenoa-restricted-cast",
    "serena-avatar-ability",
    "moon-mirror-optics",
    "serena-fears-sister",
  ]) {
    sellBourneIntel(save, rt, cid, cid === "garden-terrain" ? "both" : "scib", {
      nowSec: 20,
    });
  }
  triggerSpecificTownEvent(save, rt, "balance-designer-oops", 25);
  sellBourneIntel(save, rt, "garden-terrain", "both", {
    forge: true,
    nowSec: 26,
    rng: () => 0.1,
  });
  save.chaos!.scibSuspicion = 88;
  stepBourneRuntime(save, rt, 80, true, () => 0.2);

  assert.equal(save.chaos!.bourneAchievements!.length, 10);

  // Save serialization round-trip preserves v1.2 fields
  const restored = parseChaosParodySave(JSON.stringify(save));
  assert.ok(restored?.chaos);
  assert.equal(restored!.chaos!.scibJoined, true);
  assert.equal(restored!.chaos!.scibMoleExposed, true);
  assert.equal(restored!.chaos!.tavernBrawlWitnessed, true);
  assert.equal(restored!.chaos!.bourneAchievements!.length, 10);

  // Title + Play Terminal + Triple gauges HUD check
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
  assert.ok(titleHud.markup.includes(CHAOS_V12_TITLE));
  assert.ok(titleHud.markup.includes(CHAOS_V12_PATCH_HEADLINE));

  rt.pendingPopup = null;
  rt.terminalOpen = true;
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
      x: -4120,
      y: 1460,
      region: 0,
      maxHp: 5,
      hp: 5,
      energy: 100,
      clock: 30,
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
      skillSlots: [],
      stats: { dashCooldown: 0.4, healCooldown: 2, healCost: 45, maxAirJumps: 1, streakDuration: 3 },
      townDistrictName: "执政官府邸",
      chaos: {
        wheelchairActive: false,
        hotfix: null,
        loan: null,
        v12: { runtime: rt, wantedLevel: 2 },
        popup: null,
      },
    } as never,
  });
  assert.ok(playHud.markup.includes("data-bourne-terminal"));
  assert.ok(playHud.markup.includes("10/10"));
  assert.equal(computeTripleTroubleSnapshot(save, 2, rt).wantedLevel, 2);
});
