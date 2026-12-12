import assert from "node:assert/strict";
import test from "node:test";
import {
  applyHitToTankModules,
  ARMORED_ACHIEVEMENTS,
  ARMORED_INTEL_CATALOG,
  captureTankBoss,
  CHAOS_V14_PATCH_HEADLINE,
  CHAOS_V14_TITLE,
  countIntactEra,
  createPlayerTankRuntime,
  createTankBossRuntime,
  createTankModuleState,
  grantArmoredIntel,
  leasePrototypeTank,
  OUTLAND_TANK_BOSS_HOME_X,
  performTankTaunt,
  repairAndResupplyTank,
  resolveShellVsTarget,
  sellArmoredIntel,
  stepCanOpener,
  stepTankBoss,
  stepTurretFlyPhysics,
  TANK_CAN_OPENER_ETIQUETTE_LINE,
  TANK_TAUNT_LINES,
} from "../src/chaos/armored-malpractice.ts";
import { createBourneRuntime } from "../src/chaos/bourne-madness.ts";
import {
  ROYAL_RESPECT_LAW,
  ROYAL_RESPECT_LAW_ARTICLE_4,
} from "../src/chaos/her-highness.ts";
import { buildMcDeathScreen } from "../src/chaos/overtier-chaos.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh, parseChaosParodySave } from "../src/state.ts";

test("v1.4 标题常量、5 份军工情报、6 项军工成就与《若干规定》第四条", () => {
  assert.equal(CHAOS_V14_TITLE, "CHAOS v1.4 — Armored Malpractice");
  assert.ok(CHAOS_V14_PATCH_HEADLINE.includes("主战坦克"));
  assert.equal(ARMORED_INTEL_CATALOG.length, 5);
  assert.equal(ARMORED_ACHIEVEMENTS.length, 6);
  assert.equal(ROYAL_RESPECT_LAW.articles.length, 3);
  assert.ok(ROYAL_RESPECT_LAW_ARTICLE_4.includes("第四条"));
});

test("HEAT-FS vs APFSDS 钢针弹道：过穿轻甲无后效、大倾角叮当跳弹、重甲穿透", () => {
  const overpen = resolveShellVsTarget({
    shellKind: "APFSDS",
    armorClass: "light",
    impactAngleDeg: 5,
  });
  assert.equal(overpen.overpen, true);
  assert.equal(overpen.ricochet, false);
  assert.ok(overpen.label?.includes("过穿"));
  assert.ok(overpen.damage < 40);

  const ricochet = resolveShellVsTarget({
    shellKind: "APFSDS",
    armorClass: "heavy",
    impactAngleDeg: 72,
  });
  assert.equal(ricochet.ricochet, true);
  assert.equal(ricochet.damage, 0);
  assert.ok(ricochet.label?.includes("跳弹"));

  const heavyAp = resolveShellVsTarget({
    shellKind: "APFSDS",
    armorClass: "tank",
    impactAngleDeg: 10,
  });
  assert.equal(heavyAp.overpen, false);
  assert.equal(heavyAp.ricochet, false);
  assert.ok(heavyAp.damage > 80);

  const heatSoft = resolveShellVsTarget({
    shellKind: "HEAT-FS",
    armorClass: "light",
  });
  assert.equal(heatSoft.splashTriggered, true);
  assert.ok(heatSoft.damage > overpen.damage);
});

test("ERA 爆反砖块、APS 硬杀伤拦截、断履带抢修 3s 与裸露车体弹药架殉爆飞头", () => {
  const m = createTankModuleState(400);
  assert.equal(countIntactEra(m), 6);
  assert.equal(m.apsAmmo, 6);

  // 1. Slow/medium HEAT or arrow gets intercepted by APS (6 -> 5)
  const apsRes = applyHitToTankModules(
    m,
    { rawDamage: 40, hitSide: "front", isProjectile: true, isExplosiveOrHeat: true },
    1000,
    1100,
    10,
  );
  assert.equal(apsRes.outcome, "aps-intercepted");
  assert.equal(apsRes.apsIntercepted, true);
  assert.equal(apsRes.finalDamage, 0);
  assert.equal(m.apsAmmo, 5);

  // 2. Drain APS, then incoming HEAT detonates 1 ERA brick and deals 0 damage
  m.apsAmmo = 0;
  const eraRes = applyHitToTankModules(
    m,
    { rawDamage: 50, hitSide: "front", isProjectile: true, isExplosiveOrHeat: true },
    1000,
    1100,
    11,
  );
  assert.equal(eraRes.outcome, "era-detonated");
  assert.equal(eraRes.finalDamage, 0);
  assert.equal(countIntactEra(m), 5);

  // 3. APFSDS bypasses APS & pierces ERA cleanly
  m.apsAmmo = 4;
  const apRes = applyHitToTankModules(
    m,
    {
      rawDamage: 80,
      hitSide: "front",
      isProjectile: true,
      isExplosiveOrHeat: false,
      isApfsds: true,
    },
    1000,
    1100,
    12,
    () => 0.9,
  );
  assert.equal(apRes.apsIntercepted, false);
  assert.equal(apRes.outcome, "penetrated");
  assert.ok(apRes.finalDamage > 0);
  assert.equal(countIntactEra(m), 4);

  // 4. Low track hit breaks tracks for 3.0s once ERA at that arc is stripped
  m.eraBricks[2] = false;
  m.trackHp = 10;
  const trkRes = applyHitToTankModules(
    m,
    {
      rawDamage: 30,
      hitSide: "front",
      isProjectile: false,
      isExplosiveOrHeat: false,
      isLowTrackHit: true,
    },
    1000,
    1100,
    13,
    () => 0.9,
  );
  assert.equal(trkRes.trackBroken, true);
  assert.equal(m.trackBrokenUntil, 16);

  // 5. Strip remaining front ERA and trigger exposed hull ammo-rack cook-off (turret orbit!)
  m.eraBricks[0] = false;
  m.eraBricks[1] = false;
  m.eraBricks[2] = false;
  const cookRes = applyHitToTankModules(
    m,
    {
      rawDamage: 60,
      hitSide: "front",
      isProjectile: true,
      isExplosiveOrHeat: false,
      isApfsds: true,
    },
    1000,
    1100,
    14,
    () => 0.1,
  );
  assert.equal(cookRes.cookoff, true);
  assert.equal(cookRes.outcome, "cookoff");
  assert.equal(m.turretFly.active, true);
  assert.ok(cookRes.callout?.includes("入轨"));

  const prevY = m.turretFly.y;
  stepTurretFlyPhysics(m, 0.2, 14.2);
  assert.ok(m.turretFly.y < prevY);
});

test("外域 B1 MBT-99M 坦克 Boss AI 激光测距钢针、断履带与击毁缴获", () => {
  const save = fresh();
  const boss = createTankBossRuntime("normal");
  assert.equal(boss.x, OUTLAND_TANK_BOSS_HOME_X);

  // Wake up on B1 approach
  const wakeEv = stepTankBoss(boss, OUTLAND_TANK_BOSS_HOME_X - 420, 1100, true, 0.016, 5);
  assert.equal(boss.phase, "patrol");
  assert.ok(wakeEv.callout?.includes("MBT-99M"));

  // Advance until boss starts aiming APFSDS then fires
  let fired = false;
  for (let t = 5.1; t <= 12; t += 0.2) {
    const ev = stepTankBoss(boss, OUTLAND_TANK_BOSS_HOME_X - 420, 1100, true, 0.2, t);
    if (ev.fireShell) {
      assert.equal(ev.fireShell.kind, "APFSDS");
      fired = true;
      break;
    }
  }
  assert.equal(fired, true);

  // Defeat triggers cookoff -> defeated -> capture unlocks permanent driving
  boss.modules.hullHp = 0;
  const cookEv = stepTankBoss(boss, OUTLAND_TANK_BOSS_HOME_X - 200, 1100, true, 0.016, 15);
  assert.equal(boss.phase, "cookoff");
  assert.ok(cookEv.callout?.includes("殉爆"));
  const finEv = stepTankBoss(boss, OUTLAND_TANK_BOSS_HOME_X - 200, 1100, true, 0.016, 18);
  assert.equal(finEv.defeatedNow, true);

  const cap = captureTankBoss(save);
  assert.equal(cap.firstCapture, true);
  assert.equal(save.chaos!.armoredTankCaptured, true);
  assert.ok(save.chaos!.armoredAchievements!.includes("abyssal-guderian"));
});

test("坦克按 G 嚣张挑衅王女：专属台词 + 王室徒手开罐掀飞炮塔 + 第四条与 0 首付/军工情报/MC死屏", () => {
  const save = fresh();
  const tankRt = createPlayerTankRuntime();
  tankRt.mounted = true;

  // Deterministic rng triggers tank taunt line + can opener
  const taunt = performTankTaunt(save, tankRt, 1200, 1100, 10, -999, () => 0.1);
  assert.equal(taunt.fired, true);
  assert.ok(TANK_TAUNT_LINES.includes(taunt.bubbleText));
  assert.equal(taunt.canOpenerTriggered, true);
  assert.ok(taunt.apsAlarmText?.includes("APS 告警"));
  assert.equal(tankRt.canOpener.phase, "rip-turret");
  assert.equal(save.chaos!.armoredLawArticle4, true);
  assert.ok(tankRt.modules.turretFly.active);
  assert.ok(save.chaos!.armoredAchievements!.includes("iron-turtle-can-opener"));

  // Step through rip-turret -> yank-hero -> dismount into royal etiquette
  stepCanOpener(tankRt, 10.9);
  assert.equal(tankRt.canOpener.phase, "yank-hero");
  const done = stepCanOpener(tankRt, 11.7);
  assert.equal(done.dismountAndEtiquette, true);
  assert.equal(tankRt.mounted, false);
  assert.ok(TANK_CAN_OPENER_ETIQUETTE_LINE.includes("掀飞炮塔"));

  // 0-down-payment lease & repair/resupply & armored intel dual-sell
  const lease = leasePrototypeTank(save);
  assert.equal(lease.ok, true);
  assert.equal(save.chaos!.armoredDebtCoins, 120);

  save.beadCoins = 50;
  tankRt.modules.apsAmmo = 1;
  tankRt.modules.eraBricks[0] = false;
  const rep = repairAndResupplyTank(save, tankRt.modules, 20, 12);
  assert.equal(rep.ok, true);
  assert.equal(countIntactEra(tankRt.modules), 6);
  assert.equal(tankRt.modules.apsAmmo, 6);

  const bourneRt = createBourneRuntime();
  grantArmoredIntel(save, "apfsds-metallurgy", 1);
  const sold = sellArmoredIntel(save, "apfsds-metallurgy", "both", bourneRt);
  assert.equal(sold.ok, true);
  assert.equal(sold.payout, 90);
  assert.equal(save.chaos!.armoredIntelRevenue, 90);

  // MC death screens for military industrial malpractice
  const pinnedDeath = buildMcDeathScreen({ cause: "tank-apfsds-pinned" });
  assert.ok(pinnedDeath.mcBroadcast.includes("125mm 尾翼稳定脱壳穿甲弹"));
  const canOpenerDeath = buildMcDeathScreen({ cause: "tank-can-opener-refusal" });
  assert.ok(canOpenerDeath.mcBroadcast.includes("炮塔"));

  // Save serialization & HUD rendering sanity
  const parsed = parseChaosParodySave(JSON.stringify(save));
  assert.ok(parsed);
  assert.equal(parsed.chaos?.armoredLawArticle4, true);
  assert.equal(parsed.chaos?.armoredDebtCoins, 120);

  const titleHud = buildChaosParodyHudMarkup({
    mode: "title",
    tab: "旅程",
    save,
    stored: save,
    storageOK: true,
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    townPanel: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
    preferences: {
      muted: false,
      reduced: false,
      shake: true,
      volume: 0.7,
      bgmVolume: 0.5,
      contrast: false,
      guideEnabled: true,
    },
    muted: false,
    volume: 0.7,
    bgmVolume: 0.5,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "theme", intensity: "normal", ducked: false },
    scene: undefined,
  } as never);
  assert.ok(titleHud.markup.includes(CHAOS_V14_TITLE));
  assert.ok(titleHud.markup.includes(CHAOS_V14_PATCH_HEADLINE));

  tankRt.mounted = true;
  tankRt.terminalOpen = true;
  const playHud = buildChaosParodyHudMarkup({
    mode: "play",
    tab: "旅程",
    save,
    stored: save,
    storageOK: true,
    boonChoices: null,
    princessChoice: null,
    cinematicDialog: null,
    townPanel: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 1000,
    preferences: {
      muted: false,
      reduced: false,
      shake: true,
      volume: 0.7,
      bgmVolume: 0.5,
      contrast: false,
      guideEnabled: true,
    },
    muted: false,
    volume: 0.7,
    bgmVolume: 0.5,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "theme", intensity: "normal", ducked: false },
    scene: {
      started: true,
      x: 41520,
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
      roomBannerIndex: 6,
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
        v14: {
          tankRt,
          tankBoss: createTankBossRuntime("normal"),
          unlocked: true,
          clock: 22,
        },
        popup: null,
      },
    } as never,
  });
  assert.ok(playHud.markup.includes("chaos-tank-dock"));
  assert.ok(playHud.markup.includes("data-tank-terminal"));
});
