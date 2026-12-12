import assert from "node:assert/strict";
import test from "node:test";
import {
  buildMcDeathScreen,
  createCrossBorderElfEnemy,
  DECREE_REPEAL_BANNER,
  ELF_LEGION_ROLES,
  markDecreeRepealed,
  pickCrossBorderSerenaBroadcast,
  shouldTriggerDecreeRepeal,
  targetCrossBorderCount,
} from "../src/chaos/overtier-chaos.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { createChaosOocPrincess, stepChaosOocPrincess } from "../src/princess.ts";
import { fresh, parseChaosParodySave } from "../src/state.ts";
import {
  chaosApplyHeroStrikeToTown,
  createTownChaosWanted,
  escalateToCrossBorder,
  setTownChaosWantedLevel,
  stepTownChaosCombat,
} from "../src/town/wanted.ts";

test("艾蕾诺亚半血直接触发全局超位魔法与全套 MC 式死亡播报", () => {
  const pr = createChaosOocPrincess({
    id: "pr-m4",
    encounterId: "e5",
    x: 1000,
    y: 1100,
    arena: { left: 600, right: 1400 },
    clock: 0,
  });
  pr.chaosOverdrive = true;
  pr.hp = Math.floor(pr.maxHp * 0.45);
  const events = stepChaosOocPrincess(pr, { x: 820, y: 1100, onGround: true }, 0.016, 0.2);
  const nuke = events.find((e) => e.kind === "chaos-overtier-nuke");
  assert.ok(nuke && nuke.kind === "chaos-overtier-nuke");
  assert.ok(nuke.chantLine.includes("星穹湮灭"));

  const nukeDeath = buildMcDeathScreen({ cause: "elenora-overtier", rng: () => 0.1 });
  assert.equal(nukeDeath.headline, "GAME OVER");
  assert.equal(nukeDeath.mcBroadcast, "晨露旅者 被 晨星王女·艾蕾诺亚 用 超位魔法 炸死了");
  assert.equal(nukeDeath.isWhiteoutNuke, true);
  assert.ok(nukeDeath.collateralStats?.includes("晨露树冠"));

  const cb4 = buildMcDeathScreen({ cause: "elf-crossborder", wantedLevel: 4, rng: () => 0.1 });
  assert.ok(cb4.headline.includes("★4"));
  assert.ok(cb4.mcBroadcast.includes("精灵军团执法小队"));

  const cb5 = buildMcDeathScreen({ cause: "elf-crossborder", wantedLevel: 5, rng: () => 0.1 });
  assert.ok(cb5.headline.includes("★5"));
  assert.ok(cb5.mcBroadcast.includes("两支 精灵军团跨界灭口小队"));

  const cav = buildMcDeathScreen({ cause: "royal-cavalry", rng: () => 0.1 });
  assert.ok(cav.mcBroadcast.includes("讨债重骑兵"));

  const sg = buildMcDeathScreen({ cause: "serena-grudge", serenaGrudgeActive: true, rng: () => 0.1 });
  assert.ok(sg.mcBroadcast.includes("恶性月环定身"));
  assert.ok(sg.serenaQuip.includes("抖给西维人"));

  const wa = buildMcDeathScreen({ cause: "west-assassin", townAssassinReset: true, rng: () => 0.1 });
  assert.equal(wa.townAssassinReset, true);
  assert.ok(wa.mcBroadcast.includes("三十连斩"));

  const morga = buildMcDeathScreen({ cause: "morga", rng: () => 0.1 });
  assert.ok(morga.mcBroadcast.includes("反转裂隙炉火"));

  const guard = buildMcDeathScreen({ cause: "town-guard", rng: () => 0.1 });
  assert.ok(guard.mcBroadcast.includes("晨雾驿镇"));

  const hazard = buildMcDeathScreen({ cause: "hazard", rng: () => 0.1 });
  assert.ok(hazard.mcBroadcast.includes("重力加速度"));
});

test("精灵律令废除触发时机、红头文件文案与存档序列化（含 wantedPeak = 5）", () => {
  const s = fresh();
  assert.equal(shouldTriggerDecreeRepeal(s, 3.0, false, false), false);
  assert.equal(shouldTriggerDecreeRepeal(s, 6.0, false, false), true);
  assert.equal(shouldTriggerDecreeRepeal(s, 1.0, true, false), true);
  assert.equal(shouldTriggerDecreeRepeal(s, 1.0, false, true), true);

  markDecreeRepealed(s);
  assert.equal(s.chaos?.decreeRepealed, true);
  assert.equal(shouldTriggerDecreeRepeal(s, 9.0, true, true), false);

  const wanted = createTownChaosWanted();
  escalateToCrossBorder(wanted, 5, -1500, 10, s);
  assert.equal(wanted.level, 5);
  assert.equal(s.town?.wantedPeak, 5);

  const parsed = parseChaosParodySave(JSON.stringify(s));
  assert.ok(parsed);
  assert.equal(parsed.chaos?.decreeRepealed, true);
  assert.equal(parsed.town?.wantedPeak, 5);
});

test("★3 击杀升级 ★4、过铁门踹飞升级 ★5 且 ★4/★5 暗渠消星失效", () => {
  const s = fresh();
  const st = createTownChaosWanted();
  st.chaosCrossBorderEnabled = true;

  // Populate real ★3 units and defeat one non-captain guard -> escalates ★3 -> ★4
  setTownChaosWantedLevel(st, 3, -1200, 10, s);
  const guard = st.units.find((u) => !u.isCaptain && u.plane === "exterior");
  assert.ok(guard);
  guard.hp = 1;
  const strike = chaosApplyHeroStrikeToTown(
    st,
    {
      left: guard.x - 40,
      right: guard.x + 40,
      top: guard.y - 80,
      bottom: guard.y + 10,
    },
    10,
    1,
    "exterior",
    12,
    s,
    true,
  );
  assert.equal(strike.hits >= 1, true);
  assert.equal(st.level, 4);
  assert.ok(strike.events.some((e) => e.type === "wantedEscalated" && e.level === 4));

  // Sewer evasion does NOT reduce ★4 wanted level
  const sewerEvents = stepTownChaosCombat(st, 6.0, 20, -1600, 1640, "sewer", s);
  assert.equal(st.level, 4);
  assert.equal(sewerEvents.some((e) => e.type === "wantedCleared"), false);

  // Attempting to flee east across x = 0 at ★4 shatters iron gate & jumps to ★5
  const gateEvents = stepTownChaosCombat(st, 0.05, 21, 10, 1100, "exterior", s);
  assert.equal(st.level, 5);
  assert.equal(st.gateShatteredOnce, true);
  assert.ok(gateEvents.some((e) => e.type === "gateShattered"));
  assert.ok(gateEvents.some((e) => e.type === "wantedEscalated" && e.level === 5));
});

test("精灵军团四人组/两小队生成与塞蕾娜跨界广播文案", () => {
  assert.equal(targetCrossBorderCount(3), 0);
  assert.equal(targetCrossBorderCount(4), 4);
  assert.equal(targetCrossBorderCount(5), 8);
  assert.ok(pickCrossBorderSerenaBroadcast(4).includes("四星"));
  assert.ok(pickCrossBorderSerenaBroadcast(5).includes("五星"));

  const squad = ELF_LEGION_ROLES.map((role, idx) =>
    createCrossBorderElfEnemy({
      role,
      id: `cb-elf-${idx + 1}`,
      x: -1400 + idx * 80,
      floorY: 1100,
      difficulty: "normal",
      now: 5,
      heroX: -1200,
    }),
  );
  assert.equal(squad.length, 4);
  assert.ok(squad.every((e) => e.crossBorderSquad && e.elite && e.hp > 0));
});

test("HUD 渲染白屏核爆、MC 死亡面板、红头文件与镇内外跨界警报条", () => {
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

  // In Town ★4 + Decree popup + whiteout
  const hudTown = buildChaosParodyHudMarkup({
    ...commonHudOpts,
    scene: {
      ...baseScene,
      townWanted: {
        level: 4,
        fineCost: 0,
        sewerEscapePct: 0,
      },
      chaos: {
        wheelchairActive: false,
        hotfix: null,
        loan: null,
        popup: null,
        decreePopup: DECREE_REPEAL_BANNER,
        whiteoutAlpha: 0.75,
        crossBorderWanted: {
          level: 4,
          squadAlive: 4,
          squadCap: 4,
          serenaBroadcast: pickCrossBorderSerenaBroadcast(4),
        },
        deathScreen: null,
      },
    },
  });
  assert.ok(hudTown.markup.includes("chaos-decree-overlay"));
  assert.ok(hudTown.markup.includes(DECREE_REPEAL_BANNER.title));
  assert.ok(hudTown.markup.includes("chaos-whiteout-flash"));
  assert.ok(hudTown.markup.includes("town-wanted-hud cross-border level-4"));

  // Outside Town (Courtyard x = 760) ★5 + MC death screen
  const death = buildMcDeathScreen({ cause: "elenora-overtier", rng: () => 0 });
  const hudCourtyard = buildChaosParodyHudMarkup({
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
        },
        deathScreen: death,
      },
    },
  });
  assert.ok(hudCourtyard.markup.includes("town-wanted-hud cross-border level-5"));
  assert.ok(hudCourtyard.markup.includes("chaos-mc-death-overlay is-nuke"));
  assert.ok(hudCourtyard.markup.includes("晨露旅者 被 晨星王女·艾蕾诺亚 用 超位魔法 炸死了"));
});
