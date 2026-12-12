import assert from "node:assert/strict";
import test from "node:test";
import {
  XMAS_DEC_CHANCE,
  XMAS_GINGERBREAD_HASTE_SEC,
  XMAS_NORMAL_CHANCE,
  XMAS_RETRY_ROLL_SEC,
  XMAS_SLEIGH_INTERVAL_SEC,
  XMAS_TREE_SPOTS,
  activateChristmasEasterEgg,
  createChristmasRuntime,
  findNearbyChristmasTree,
  getChristmasTriggerChance,
  shakeNearbyChristmasTree,
  stepChristmasRuntime,
} from "../src/chaos/christmas-egg.ts";
import { computeSnugHeadAnchor } from "../src/chaos/christmas-egg-art.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { GROUND_Y } from "../src/level.ts";
import { fresh } from "../src/state.ts";

test("圣诞彩蛋概率触发：12月 90% 高概率反复触发，其余月份 15%", () => {
  const dec = new Date("2026-12-11T12:00:00Z");
  const jul = new Date("2026-07-15T12:00:00Z");
  assert.equal(getChristmasTriggerChance(dec), XMAS_DEC_CHANCE);
  assert.equal(getChristmasTriggerChance(jul), XMAS_NORMAL_CHANCE);

  const floorYAt = () => GROUND_Y;

  // Roll 0.85 fails in July (15%) but succeeds in December (90%)
  const rtJul = createChristmasRuntime(jul);
  const miss = activateChristmasEasterEgg(rtJul, {
    heroX: 340,
    heroY: GROUND_Y,
    floorYAt,
    now: 0,
    date: jul,
    rng: () => 0.85,
  });
  assert.equal(miss.activated, false);
  assert.equal(rtJul.active, false);
  assert.equal(rtJul.nextRetryRollAt, XMAS_RETRY_ROLL_SEC);

  // Periodic retry roll succeeds once rng <= 0.15
  const retryEv = stepChristmasRuntime({
    rt: rtJul,
    heroX: 340,
    heroY: GROUND_Y,
    floorYAt,
    dt: 0.1,
    now: XMAS_RETRY_ROLL_SEC + 0.1,
    date: jul,
    rng: () => 0.1,
  });
  assert.equal(rtJul.active, true);
  assert.ok(retryEv.sfx.includes("xmasJingle"));

  // December passes on 0.85 immediately
  const rtDec = createChristmasRuntime(dec);
  const hit = activateChristmasEasterEgg(rtDec, {
    heroX: 340,
    heroY: GROUND_Y,
    floorYAt,
    now: 0,
    date: dec,
    rng: () => 0.85,
  });
  assert.equal(hit.activated, true);
  assert.equal(rtDec.active, true);
  assert.equal(rtDec.sleighPassCount, 1);
  assert.ok(hit.announcement && hit.announcement.includes("圣诞"));
});

test("圣诞老人雪橇周期掠空、姜饼拾取加成与摇圣诞树冷却", () => {
  const dec = new Date("2026-12-11T12:00:00Z");
  const rt = createChristmasRuntime(dec);
  const floorYAt = () => GROUND_Y;
  const tree0 = XMAS_TREE_SPOTS[0]!;

  activateChristmasEasterEgg(rt, {
    heroX: tree0.x,
    heroY: tree0.floorY,
    floorYAt,
    now: 1,
    date: dec,
    force: true,
    rng: () => 0.2,
  });
  assert.equal(rt.drops.length, 2);

  // Move starter drops onto hero to collect + heal + coins + 6s haste + bell sound
  rt.drops[0]!.x = tree0.x;
  rt.drops[0]!.y = tree0.floorY;
  const evCollect = stepChristmasRuntime({
    rt,
    heroX: tree0.x,
    heroY: tree0.floorY,
    floorYAt,
    dt: 0.05,
    now: 1.05,
    date: dec,
    rng: () => 0.05,
  });
  assert.equal(evCollect.collectedCount, 1);
  assert.equal(evCollect.healTotal, 1);
  assert.equal(evCollect.energyTotal, 25);
  assert.equal(evCollect.coinsTotal, 3);
  assert.ok(evCollect.sfx.includes("xmasBell"));
  assert.ok(rt.hasteUntil >= 1.05 + XMAS_GINGERBREAD_HASTE_SEC - 0.01);

  // Shake nearby Christmas tree -> drops 2 gingerbread men & enters 12s cooldown
  assert.ok(findNearbyChristmasTree(rt, tree0.x, tree0.floorY, 2)?.ready);
  const sh1 = shakeNearbyChristmasTree(rt, tree0.x, tree0.floorY, 2, () => 0.4);
  assert.equal(sh1.ok, true);
  assert.equal(sh1.drops.length, 2);
  const shCool = shakeNearbyChristmasTree(rt, tree0.x, tree0.floorY, 4, () => 0.4);
  assert.equal(shCool.ok, false);

  // Advance past XMAS_SLEIGH_INTERVAL_SEC -> sleigh re-launches automatically
  rt.sleigh.active = false;
  rt.sleigh.dropsLeft = 0;
  const evRelaunch = stepChristmasRuntime({
    rt,
    heroX: tree0.x,
    heroY: tree0.floorY,
    floorYAt,
    dt: 0.1,
    now: 1 + XMAS_SLEIGH_INTERVAL_SEC + 0.5,
    date: dec,
    rng: () => 0.3,
  });
  assert.equal(rt.sleighPassCount, 2);
  assert.equal(rt.sleigh.active, true);
  assert.ok(evRelaunch.sfx.includes("xmasJingle"));
});

test("HUD 渲染圣诞横幅、顶栏姜饼徽章与摇树提示", () => {
  const s = fresh();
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
      x: 340,
      y: GROUND_Y,
      region: 0,
      hp: 4,
      maxHp: 5,
      energy: 90,
      clock: 3,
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
      chaos: {
        wheelchairActive: false,
        hotfix: null,
        loan: null,
        popup: null,
        christmas: {
          active: true,
          bannerVisible: true,
          bannerTitle: "🎄 圣诞奇迹降临！",
          bannerSubtitle: "十二月特别祝福",
          gingerbreadEaten: 3,
          sleighPassCount: 1,
          hasteLeftSec: 4.5,
          nearbyTreeReady: true,
        },
        deathScreen: null,
      },
    },
  });
  assert.ok(hud.markup.includes("chaos-xmas-banner"));
  assert.ok(hud.markup.includes("chaos-xmas-badge is-haste"));
  assert.ok(hud.markup.includes("姜饼×3"));
  assert.ok(hud.markup.includes("chaos-xmas-tree-hint"));
});

test("computeSnugHeadAnchor：贴合头部/王冠骨骼并随前倾角度旋转、缺失骨骼时安全回退", () => {
  const upright = computeSnugHeadAnchor(
    { head: { x: 100, y: 200 }, crown: { x: 100, y: 184 } },
    { x: 100, y: 150, facing: 1, scale: 0.9 },
  );
  assert.equal(upright.x, 100);
  assert.ok(upright.y > 184 && upright.y < 200);
  assert.equal(upright.tilt, 0);
  assert.ok(upright.scale > 0.95 && upright.scale < 1.1);

  const leaning = computeSnugHeadAnchor(
    { head: { x: 100, y: 200 }, crown: { x: 108, y: 186 } },
    { x: 100, y: 150, facing: 1, scale: 0.9 },
  );
  assert.ok(leaning.x > 100);
  assert.ok(leaning.tilt > 0.3);

  const fallback = computeSnugHeadAnchor(null, {
    x: 240,
    y: 410,
    facing: -1,
    scale: 1.05,
  });
  assert.deepEqual(fallback, {
    x: 240,
    y: 410,
    facing: -1,
    tilt: 0,
    scale: 1.05,
  });
});
