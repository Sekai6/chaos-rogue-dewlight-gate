import assert from "node:assert/strict";
import test from "node:test";
import {
  AIRFORCE_BERSERK_SEC,
  AIRFORCE_IMPATIENCE_SEC,
  AIRFORCE_RAPPEL_SEC,
  AIRFORCE_RELOAD_SEC,
  AIRFORCE_SHELL_RADIUS,
  AIRFORCE_SHELL_WARN_SEC,
  AIRFORCE_SUPPORT_FIRST_SHOT_SEC,
  AIRFORCE_WAVE_SIZE,
  activateAirshipSupport,
  createAirforceTrooperEnemy,
  createAirshipRuntime,
  pickAirshipCollateralBroadcast,
  provokeAirshipBarrage,
  stepAirshipRuntime,
} from "../src/chaos/air-forces.ts";
import {
  buildMcDeathScreen,
  pickCrossBorderSerenaBroadcast,
} from "../src/chaos/overtier-chaos.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh } from "../src/state.ts";

test("星露领浮空艇状态机：★4索降4名空突士兵 -> 全灭激怒12秒舰炮洗地 -> 过热再投放循环", () => {
  const rt = createAirshipRuntime();
  let t = 10;
  const arrival = activateAirshipSupport(rt, 4, -1800, 1100, t);
  assert.ok(arrival.includes("浮空艇"));
  assert.equal(rt.active, true);
  assert.equal(rt.phase, "approach");

  const floorYAt = () => 1100;

  // Step past 0.85s approach -> rappelling
  t += 1.0;
  const evApproach = stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 0,
    dt: 0.2,
    now: t,
    minX: -5200,
    maxX: -60,
  });
  assert.equal(rt.phase, "rappelling");
  assert.equal(rt.waveNumber, 1);
  assert.equal(rt.rappelLines.length, AIRFORCE_WAVE_SIZE);
  assert.ok(evApproach.sfx.includes("bossWarn"));

  // Advance past AIRFORCE_RAPPEL_SEC -> spawns 2 strikers + 2 marksmen & enters hover-support
  t += AIRFORCE_RAPPEL_SEC + 0.1;
  const evRappel = stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 0,
    dt: AIRFORCE_RAPPEL_SEC + 0.1,
    now: t,
    minX: -5200,
    maxX: -60,
  });
  assert.equal(rt.phase, "hover-support");
  assert.equal(evRappel.spawnTroopers.length, 4);
  const strikers = evRappel.spawnTroopers.filter((s) => s.role === "striker");
  const marksmen = evRappel.spawnTroopers.filter((s) => s.role === "marksman");
  assert.equal(strikers.length, 2);
  assert.equal(marksmen.length, 2);

  // Verify enemy creation flags don't mark them as crossBorderSquad
  const spawnedUnits = evRappel.spawnTroopers.map((sp, i) =>
    createAirforceTrooperEnemy({
      role: sp.role,
      id: `t-${i}`,
      x: sp.x,
      floorY: sp.floorY,
      difficulty: "normal",
      now: t,
      heroX: -1800,
    }),
  );
  assert.ok(spawnedUnits.every((u) => u.airforceTrooper && !u.crossBorderSquad));

  // Alive count = 4 -> stays hover-support
  t += 0.5;
  stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 4,
    dt: 0.5,
    now: t,
  });
  assert.equal(rt.phase, "hover-support");

  // All 4 killed -> aliveTrooperCount = 0 triggers 12s berserk-barrage immediately!
  t += 0.2;
  const evBerserk = stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 0,
    dt: 0.2,
    now: t,
    rng: () => 0.5,
  });
  assert.equal(rt.phase, "berserk-barrage");
  assert.ok(Math.abs(rt.berserkUntil - (t + AIRFORCE_BERSERK_SEC)) < 0.01);
  assert.ok(evBerserk.sfx.includes("bossRoar"));
  assert.ok(evBerserk.broadcasts.some((b) => b.includes("杀红眼")));

  // Advance 0.4s -> multi-barrel staggered carpet salvo (>= 3 shells) + nearby target bias
  t += 0.4;
  stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 0,
    dt: 0.4,
    now: t,
    nearbyTargets: [{ x: -1620, y: 1100 }, { x: -1980, y: 1100 }],
    rng: () => 0.5,
  });
  assert.ok(rt.shells.length >= 3);
  assert.ok(rt.craters.length === 0);

  // Advance past stagger (0.24s) + AIRFORCE_SHELL_WARN_SEC -> all shells detonate into blasts + 2.8s craters
  t += AIRFORCE_SHELL_WARN_SEC + 0.3;
  const evDet = stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 0,
    dt: AIRFORCE_SHELL_WARN_SEC + 0.3,
    now: t,
    rng: () => 0.5,
  });
  assert.ok(evDet.detonations.length >= 3);
  assert.equal(evDet.detonations[0]!.radius, AIRFORCE_SHELL_RADIUS);
  assert.ok(rt.blasts.length >= 3);
  assert.ok(rt.craters.length >= 3);

  // Advance past 12s barrage -> enters reloading -> wave 2 rappelling
  t += AIRFORCE_BERSERK_SEC;
  stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 0,
    dt: 0.1,
    now: t,
  });
  assert.equal(rt.phase, "reloading");

  t += AIRFORCE_RELOAD_SEC + 0.1;
  stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 0,
    dt: 0.1,
    now: t,
  });
  assert.equal(rt.phase, "rappelling");
  assert.equal(rt.waveNumber, 2);
});

test("误炸友军/精灵/酒馆广播冷却、★5跨界升级广播与两项专属MC死因", () => {
  const rt = createAirshipRuntime();
  activateAirshipSupport(rt, 4, -1500, 1100, 10);
  const upMsg = activateAirshipSupport(rt, 5, -1500, 1100, 12);
  assert.ok(upMsg.includes("五星") && rt.wantedLevel === 5);

  const q1 = pickAirshipCollateralBroadcast("elf", rt, 20);
  const qCool = pickAirshipCollateralBroadcast("guard", rt, 21);
  const q2 = pickAirshipCollateralBroadcast("tavern", rt, 24);
  assert.ok(q1 && q1.includes("精灵军团"));
  assert.equal(qCool, null);
  assert.ok(q2 && q2.includes("黑啤"));

  const dTrooper = buildMcDeathScreen({ cause: "airforce-trooper", rng: () => 0 });
  assert.ok(dTrooper.headline.includes("空突"));
  assert.ok(dTrooper.mcBroadcast.includes("空突小队"));

  const dBarrage = buildMcDeathScreen({ cause: "airforce-mana-barrage", rng: () => 0 });
  assert.ok(dBarrage.headline.includes("魔力炮"));
  assert.ok(dBarrage.serenaQuip.includes("市政维修预算"));
});

test("HUD 渲染 ★4 星露领浮空艇条、杀红眼态与 ★5 海陆空混战条", () => {
  const s = fresh();
  const baseScene = {
    started: true,
    x: -1650,
    y: 1100,
    region: 0,
    hp: 3,
    maxHp: 5,
    energy: 80,
    clock: 15,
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
    bosses: [],
    bossTrailPct: () => 0,
    encounterCleared: new Set<string>(),
    guideEnabled: false,
    guideChangedAt: 0,
    guideObjective: null,
    nextGuideStep: { action: "向右" },
    lensObjective: "探索",
    training: false,
    totalBeads: 0,
    stats: { dashCooldown: 0.7, maxAirJumps: 1, bindCost: 25, streakDuration: 6 },
    skillSlots: [],
  };
  const commonHudOpts = {
    mode: "play" as const,
    tab: "旅程" as const,
    save: s,
    stored: null,
    selectedDifficulty: "normal" as const,
    preferences: { shake: true, contrast: false },
    muted: false,
    volume: 0.5,
    bgmVolume: 0.5,
    quality: "dream" as const,
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "s1" as const, intensity: "normal" as const, ducked: false },
    boonChoices: null,
    toastText: "",
    toastUntil: 0,
    gradeBanner: null,
    nowReal: 0,
    storageOK: true,
    toastVisible: false,
  };

  const hud4Rage = buildChaosParodyHudMarkup({
    ...commonHudOpts,
    scene: {
      ...baseScene,
      townWanted: { level: 4, fineCost: 0, sewerEscapePct: 0 },
      chaos: {
        wheelchairActive: false,
        hotfix: null,
        loan: null,
        popup: null,
        crossBorderWanted: {
          level: 4,
          squadAlive: 0,
          squadCap: 4,
          serenaBroadcast: pickCrossBorderSerenaBroadcast(4),
          airship: {
            active: true,
            phase: "berserk-barrage",
            troopersAlive: 0,
            waveSize: 4,
            berserkLeftSec: 8.4,
            friendlyFireHits: 3,
            elfHits: 2,
            roofCollateral: 5,
            broadcast: "🔥 舰长杀红眼洗地中！",
          },
        },
        deathScreen: null,
      },
    },
  });
  assert.ok(hud4Rage.markup.includes("has-airship is-airship-rage"));
  assert.ok(hud4Rage.markup.includes("星露领空军"));
  assert.ok(hud4Rage.markup.includes("8.4s"));
  assert.ok(hud4Rage.markup.includes("毁屋 5"));

  const hud5Mixed = buildChaosParodyHudMarkup({
    ...commonHudOpts,
    scene: {
      ...baseScene,
      x: 760,
      chaos: {
        wheelchairActive: false,
        hotfix: null,
        loan: null,
        popup: null,
        crossBorderWanted: {
          level: 5,
          squadAlive: 8,
          squadCap: 8,
          serenaBroadcast: pickCrossBorderSerenaBroadcast(5),
          airship: {
            active: true,
            phase: "hover-support",
            troopersAlive: 4,
            waveSize: 4,
            berserkLeftSec: 0,
            friendlyFireHits: 1,
            broadcast: "🛸 海陆空联合追杀！",
          },
        },
        deathScreen: null,
      },
    },
  });
  assert.ok(hud5Mixed.markup.includes("海陆空跨国混战"));
  assert.ok(hud5Mixed.markup.includes("精灵 8/8"));
});

test("hover-support 期间即便空突兵未死也会周期性压制炮击，超时10秒或挨炮立即进入全面洗地", () => {
  const rt = createAirshipRuntime();
  let t = 5;
  activateAirshipSupport(rt, 4, -1800, 1100, t);
  const floorYAt = () => 1100;

  // Approach -> rappelling -> hover-support
  t += 1.0;
  stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 0,
    dt: 0.2,
    now: t,
  });
  t += AIRFORCE_RAPPEL_SEC + 0.1;
  stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 0,
    dt: AIRFORCE_RAPPEL_SEC + 0.1,
    now: t,
  });
  assert.equal(rt.phase, "hover-support");
  assert.equal(rt.shells.length, 0);

  // Troopers stay alive, advance past AIRFORCE_SUPPORT_FIRST_SHOT_SEC -> suppressive shell fires
  t += AIRFORCE_SUPPORT_FIRST_SHOT_SEC + 0.05;
  const evSupport = stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 4,
    dt: 0.1,
    now: t,
    rng: () => 0.5,
  });
  assert.equal(rt.phase, "hover-support");
  assert.ok(rt.shells.length >= 1);
  assert.ok(evSupport.sfx.includes("bossWarn"));

  // Troopers STILL alive after AIRFORCE_IMPATIENCE_SEC -> impatient full berserk-barrage
  t += AIRFORCE_IMPATIENCE_SEC;
  const evImpatient = stepAirshipRuntime({
    rt,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 4,
    dt: 0.1,
    now: t,
    rng: () => 0.5,
  });
  assert.equal(rt.phase, "berserk-barrage");
  assert.ok(evImpatient.sfx.includes("bossRoar"));

  // Provoking directly via provokeAirshipBarrage immediately forces barrage and spawns shells next step
  const rt2 = createAirshipRuntime();
  activateAirshipSupport(rt2, 4, -1800, 1100, 100);
  const provokedMsg = provokeAirshipBarrage(rt2, 100.5, "挨了一发坦克炮");
  assert.equal(provokedMsg, "挨了一发坦克炮");
  assert.equal(rt2.phase, "berserk-barrage");
  stepAirshipRuntime({
    rt: rt2,
    wantedLevel: 4,
    heroX: -1800,
    heroY: 1100,
    floorYAt,
    aliveTrooperCount: 2,
    dt: 0.2,
    now: 100.7,
    rng: () => 0.5,
  });
  assert.ok(rt2.shells.length >= 3);
});
