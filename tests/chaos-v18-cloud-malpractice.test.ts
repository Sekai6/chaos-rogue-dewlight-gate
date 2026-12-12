import assert from "node:assert/strict";
import test from "node:test";
import {
  DAILY_MUTATORS,
  buildLateNightRoast,
  computeMutatorModifiers,
  formatRegionLabel,
  getCstDateString,
  pickDailyMutatorForCstDate,
  resolveActiveDailyMutator,
} from "../src/chaos/cloud-malpractice.ts";
import {
  createEmptyWorldPulseSnapshot,
  createWorldPulseRuntime,
  setWorldPulseSnapshotForTesting,
} from "../src/chaos/world-pulse.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh, parseChaosParodySave, storageBehavioralDigest } from "../src/state.ts";

test("10 条每日混沌政令表确定性按 CST 日期轮换且支持 KV 覆盖与关闭", () => {
  assert.equal(DAILY_MUTATORS.length, 10);
  const m1 = pickDailyMutatorForCstDate("2026-12-11");
  const m1Repeat = pickDailyMutatorForCstDate("2026-12-11");
  assert.equal(m1.id, m1Repeat.id);

  // Explicit KV mutator override
  const ov = resolveActiveDailyMutator({
    cstDate: "2026-12-11",
    mutatorId: "parry-feast",
    mutatorSource: "kv",
    holidays: { christmas: "auto", aprilFools: "auto", halloween: "auto" },
  });
  assert.equal(ov.source, "kv");
  assert.equal(ov.mutator?.id, "parry-feast");

  // Disabled via KV
  const off = resolveActiveDailyMutator({
    cstDate: "2026-12-11",
    mutatorId: null,
    mutatorSource: "off",
    holidays: { christmas: "auto", aprilFools: "auto", halloween: "auto" },
  });
  assert.equal(off.source, "off");
  assert.equal(off.mutator, null);

  assert.equal(computeMutatorModifiers("low-grav-macro").gravityMult, 0.85);
  assert.equal(computeMutatorModifiers("low-grav-macro").relicAccidentMult, 2);
  assert.equal(computeMutatorModifiers("valentin-gold-rush").valentinCoinMult, 2);
  assert.equal(computeMutatorModifiers("parry-feast").parryWindowMult, 1.2);
  assert.equal(computeMutatorModifiers("parry-feast").extraDamageOnMiss, 1);
  assert.equal(computeMutatorModifiers("cavalry-rush-hour").cavalrySpeedMult, 1.22);
});

test("深夜劝睡台词、大区标签翻译与 snitchSettledDate 存档兼容性（零签名漂移）", () => {
  const baseline = storageBehavioralDigest();
  const serena = buildLateNightRoast(2, "serena");
  assert.match(serena.title, /02:xx/);
  assert.match(serena.line, /凌晨 02 点/);
  const tavern = buildLateNightRoast(3, "tavern");
  assert.match(tavern.line, /黑啤/);

  assert.equal(formatRegionLabel("CN"), "中国大陆 (CN)");
  assert.equal(formatRegionLabel("US"), "美国 (US)");
  assert.equal(formatRegionLabel("ZZ"), "ZZ");

  const s = fresh();
  const today = getCstDateString();
  s.chaos!.snitchSettledDate = today;
  assert.equal(storageBehavioralDigest(), baseline);

  const reparsed = parseChaosParodySave(JSON.stringify(s));
  assert.ok(reparsed);
  assert.equal(reparsed.chaos?.snitchSettledDate, today);
});

test("HUD 渲染 v1.8 今日政令、热点木牌、深夜横幅、3 公共目标、防作弊红章、举报按钮、大区分布与云端互助页", () => {
  const s = fresh();
  s.beadCoins = 45;
  s.chaos!.pulseHandle = "持灯者 #A1B2";

  const snap = createEmptyWorldPulseSnapshot();
  snap.leaderboards.outlaws = [
    {
      rank: 1,
      handle: "持灯者 #9999",
      score: 4200,
      meta: "5罪/990珠币",
      suspect: true,
      snitchCount: 3,
    },
  ];
  snap.cloudState = {
    dynamicTaunt: {
      speaker: "serena",
      title: "🌙 塞蕾娜实时点名全服头号死因",
      line: "测试动态全服吐槽",
    },
    goals: [
      {
        id: "justice-resistance",
        title: "⚖ 全服司法抗争槽",
        current: 16,
        target: 15,
        pct: 100,
        active: true,
        rewardText: "全服触发「混沌顺风」",
      },
      {
        id: "financial-crisis",
        title: "💸 皇家金融危机槽",
        current: 80,
        target: 200,
        pct: 40,
        active: false,
        rewardText: "黑市 8 折",
      },
      {
        id: "opensource-calamity",
        title: "📡 开源连招浩劫槽",
        current: 4,
        target: 10,
        pct: 40,
        active: false,
        rewardText: "实验加倍",
      },
    ],
    hotspots: [{ zone: "garden", bucketX: 240, count: 14, topCause: "lab-combo-macro" }],
    snitchesByHandle: { "持灯者 #9999": 3 },
    regions: [
      {
        country: "CN",
        players: 8,
        actions: 420,
        parryRate: 38,
        canOpeners: 4,
        topRelic: "combo-macro",
      },
    ],
    liveOps: {
      cstDate: "2026-12-11",
      mutatorId: "low-grav-macro",
      mutatorSource: "kv",
      holidays: { christmas: "auto", aprilFools: "auto", halloween: "auto" },
    },
  };
  setWorldPulseSnapshotForTesting(snap);

  const rt = createWorldPulseRuntime();
  rt.open = true;
  rt.tab = "overview";
  rt.transferCodeOut = "ABCD-2345";
  rt.shareCodeOut = "9XYZ2K";
  rt.loadedShare = {
    code: "9XYZ2K",
    handle: "持灯者 #F00D",
    mutatorId: "parry-feast",
    relics: ["combo-macro"],
    boons: ["dew-echo"],
    maxComboChains: 14,
    maxKillStreak: 8,
    achievementsCount: 12,
    clearedBosses: 2,
    createdAt: Date.now(),
  };

  const baseScene = {
    started: true,
    x: 260,
    y: 1120,
    region: 0,
    hp: 5,
    maxHp: 5,
    energy: 100,
    clock: 5,
    dashAt: -10,
    healAt: -10,
    riposteUntil: -10,
    dewShield: 0,
    snared: false,
    snareRemaining: 0,
    chilled: false,
    chillRemaining: 0,
    dollActive: false,
    dollRecoverReady: false,
    killStreak: 0,
    lastKillAt: -10,
    pickupAt: -10,
    pickupCount: 0,
    roomBannerAt: -10,
    roomBannerIndex: 0,
    arena: false,
    inEncounter: false,
    bosses: [],
    bossTrailPct: () => 0,
    encounterStatus: null,
    encounterCleared: new Set<string>(),
    guideEnabled: false,
    guideChangedAt: -10,
    guideObjective: { id: "g", room: 0, title: "t", detail: "d" },
    nextGuideStep: { action: "a" },
    lensObjective: "l",
    training: false,
    totalBeads: 0,
    stats: { maxAirJumps: 1, dashCooldown: 0.7, bindCost: 25 },
    skillSlots: [],
    chaos: { wheelchairActive: false, hotfix: null, loan: null, popup: null },
  } as any;

  const baseInput = {
    mode: "play" as const,
    tab: "旅程",
    save: s,
    stored: null,
    storageOK: true,
    selectedDifficulty: "normal" as const,
    preferences: { shake: true, contrast: false, telemetry: true },
    muted: false,
    volume: 0.5,
    bgmVolume: 0.5,
    quality: "dream" as const,
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "s1" as const, intensity: "normal" as const, ducked: false },
    boonChoices: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
    worldPulse: rt,
    nearbyHotspot: { hotspot: snap.cloudState.hotspots[0]! },
    lateNightBanner: buildLateNightRoast(2, "serena"),
    liveOps: snap.cloudState.liveOps,
    scene: baseScene,
  };

  try {
    const ovHud = buildChaosParodyHudMarkup(baseInput);
    assert.ok(ovHud.markup.includes("chaos-mutator-top-badge"));
    assert.ok(ovHud.markup.includes("今日政令"));
    assert.ok(ovHud.markup.includes("chaos-hotspot-hud"));
    assert.ok(ovHud.markup.includes("chaos-latenight-banner"));
    assert.ok(ovHud.markup.includes("低重力折光连招日"));
    assert.ok(ovHud.markup.includes("塞蕾娜实时点名全服头号死因"));
    assert.ok(ovHud.markup.includes("⚖ 全服司法抗争槽"));

    rt.tab = "telemetry";
    const telHud = buildChaosParodyHudMarkup(baseInput);
    assert.ok(telHud.markup.includes("全球受苦大区 Top 6"));
    assert.ok(telHud.markup.includes("中国大陆 (CN)"));

    rt.tab = "ranks";
    const rankHud = buildChaosParodyHudMarkup(baseInput);
    assert.ok(rankHud.markup.includes("【疑似篡改数值 · 已移交特别法庭】"));
    assert.ok(rankHud.markup.includes("🎯 举报 ×3"));
    assert.ok(rankHud.markup.includes("data-pulse-snitch"));

    rt.tab = "cloud";
    const cloudHud = buildChaosParodyHudMarkup(baseInput);
    assert.ok(cloudHud.markup.includes("ABCD-2345"));
    assert.ok(cloudHud.markup.includes("9XYZ2K"));
    assert.ok(cloudHud.markup.includes("一键复刻同款混沌配装"));
  } finally {
    setWorldPulseSnapshotForTesting(null);
  }
});
