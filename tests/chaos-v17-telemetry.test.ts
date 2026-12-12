import assert from "node:assert/strict";
import test from "node:test";
import {
  CHAOS_CORE_ACHIEVEMENTS,
  UNIFIED_ACHIEVEMENT_CATALOG,
  buildTelemetryBatchPayload,
  createTelemetryBuffer,
  ensurePlayerTelemetry,
  evaluateCoreAchievements,
  flushTelemetryBatch,
  formatAchievementRarity,
  getAllUnlockedAchievementIds,
  hasPendingTelemetryDelta,
  recordTelemetryAction,
  recordTelemetryBossKill,
  recordTelemetryRelicUse,
  recordTelemetryStreak,
  tickTelemetryPlaytime,
} from "../src/chaos/telemetry.ts";
import {
  createEmptyWorldPulseSnapshot,
  createWorldPulseRuntime,
  setWorldPulseSnapshotForTesting,
} from "../src/chaos/world-pulse.ts";
import { resetEdgeAuthorityForTesting, verifyEdgeBoot } from "../src/game/edge-authority.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { defaultPreferences, parsePreferences } from "../src/preferences.ts";
import { fresh, parseChaosParodySave, storageBehavioralDigest } from "../src/state.ts";

test("35项统一成就目录完整无重名且覆盖四大来源", () => {
  assert.equal(CHAOS_CORE_ACHIEVEMENTS.length, 10);
  assert.equal(UNIFIED_ACHIEVEMENT_CATALOG.length, 35);
  const ids = new Set(UNIFIED_ACHIEVEMENT_CATALOG.map((a) => a.id));
  assert.equal(ids.size, 35);

  const byCat = {
    bourne: 0,
    armored: 0,
    inquisition: 0,
    core: 0,
  };
  for (const a of UNIFIED_ACHIEVEMENT_CATALOG) {
    assert.ok(a.badge.length > 0);
    assert.ok(a.title.length > 0);
    assert.ok(a.desc.length > 0);
    byCat[a.category] += 1;
  }
  assert.deepEqual(byCat, {
    bourne: 10,
    armored: 6,
    inquisition: 9,
    core: 10,
  });

  assert.equal(formatAchievementRarity(2).tier, "legendary");
  assert.equal(formatAchievementRarity(12).tier, "epic");
  assert.equal(formatAchievementRarity(30).tier, "rare");
  assert.equal(formatAchievementRarity(75).tier, "common");
});

test("10项核心成就触发判定、防重复解锁与跨系统成就聚合去重", () => {
  const s = fresh();
  const buf = createTelemetryBuffer();

  assert.equal(evaluateCoreAchievements(s).length, 0);

  recordTelemetryAction(s, buf, "parrySuccesses", 20);
  recordTelemetryAction(s, buf, "enemyMacroLeaks", 1);
  recordTelemetryAction(s, buf, "relicActivations", 15);
  recordTelemetryAction(s, buf, "airshipProvoked", 1);
  recordTelemetryAction(s, buf, "gingerbreadEaten", 5);
  recordTelemetryAction(s, buf, "xmasTreeShakes", 5);
  recordTelemetryAction(s, buf, "serenaTaunts", 10);
  recordTelemetryAction(s, buf, "attacks", 160);
  recordTelemetryAction(s, buf, "skillQ", 40);
  recordTelemetryStreak(s, 12, 9);
  for (let i = 0; i < 600; i += 1) {
    tickTelemetryPlaytime(s, buf, "garden", 1);
  }

  const firstUnlock = evaluateCoreAchievements(s);
  assert.equal(firstUnlock.length, 10);
  // Repeating evaluation returns zero duplicates
  assert.equal(evaluateCoreAchievements(s).length, 0);

  // Merge with bourne / armored / inquisition achievements cleanly without invalid IDs
  s.chaos!.bourneAchievements = ["agent-007", "agent-007", "invalid-id"];
  s.chaos!.armoredAchievements = ["abyssal-guderian"];
  s.chaos!.inqAchievements = ["archon-unwelcome"];
  const all = getAllUnlockedAchievementIds(s);
  assert.equal(all.length, 13);
  assert.ok(all.includes("agent-007"));
  assert.ok(all.includes("core-infinite-q"));
});

test("遥测缓冲区累加、提交清理与禁用隐私开关拦截", async () => {
  const s = fresh();
  const buf = createTelemetryBuffer();
  assert.equal(hasPendingTelemetryDelta(s, buf), false);

  recordTelemetryAction(s, buf, "attacks", 7);
  recordTelemetryRelicUse(s, buf, "combo-macro", "side-effect", true);
  recordTelemetryBossKill(s, buf, "princess");
  tickTelemetryPlaytime(s, buf, "outland", 0.5);
  tickTelemetryPlaytime(s, buf, "outland", 0.6);

  assert.equal(hasPendingTelemetryDelta(s, buf), true);
  const tel = ensurePlayerTelemetry(s);
  assert.equal(tel.counters.attacks, 7);
  assert.equal(tel.counters.relicActivations, 1);
  assert.equal(tel.counters.relicAccidents, 1);
  assert.equal(tel.counters.relicResonances, 1);
  assert.equal(tel.relicUses["combo-macro"], 1);
  assert.equal(tel.bossKills.princess, 1);
  assert.equal(tel.playSec, 1);
  assert.equal(tel.zoneSec.outland, 1);

  const { payload, commitSent } = buildTelemetryBatchPayload(s, buf, "outland", true);
  assert.equal(payload.counters.attacks, 7);
  assert.equal(payload.playSec, 1);
  assert.equal(payload.forceFlush, true);
  commitSent();
  assert.equal(hasPendingTelemetryDelta(s, buf), false);

  // Disabled telemetry preference skips upload even with valid session token
  recordTelemetryAction(s, buf, "skillE", 3);
  const origFetch = globalThis.fetch;
  let telemetryFetchCalls = 0;
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.endsWith("/v1/boot")) {
      return new Response(
        JSON.stringify({
          ok: true,
          sessionToken: "signed-session-token-for-telemetry-test",
          expiresAt: Date.now() + 60_000,
          kernelSeed: 0x400d572f,
          syncRevision: 0,
          core: {
            gravityBase: 1,
            jumpLaunchBase: 1,
            wallJumpBase: 1,
            parryWindowSec: 0.25,
            bossWarnBase: 1,
            bossHpBasis: 1,
            coinBias: 1,
          },
        }),
        { status: 200 },
      );
    }
    telemetryFetchCalls += 1;
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as typeof fetch;
  try {
    resetEdgeAuthorityForTesting();
    await verifyEdgeBoot(() => ({
      manifest: "m",
      save: "s",
      boss: "b",
      sector: "sec",
      hud: "h",
      herHighness: "hh",
      bourne: "bo",
      lab: "l",
      armored: "a",
      inquisition: "i",
      cornerOk: true,
      grainOk: true,
      audioOk: true,
      sig: "sig",
    }));

    const blocked = await flushTelemetryBatch(s, buf, {
      enabled: false,
      zone: "garden",
      force: true,
    });
    assert.equal(blocked, false);
    assert.equal(telemetryFetchCalls, 0);

    // Reset lastFlushAtMs (prior commitSent just ran in this test tick)
    buf.lastFlushAtMs = 0;

    // Enabled flush uploads once and clears delta
    const ok = await flushTelemetryBatch(s, buf, {
      enabled: true,
      zone: "garden",
      force: true,
    });
    assert.equal(ok, true);
    assert.equal(telemetryFetchCalls, 1);
    assert.equal(hasPendingTelemetryDelta(s, buf), false);

    // Immediate rapid second force flush inside 2.5s stays queued without triggering Worker 429
    recordTelemetryAction(s, buf, "skillE", 1);
    const throttled = await flushTelemetryBatch(s, buf, {
      enabled: true,
      zone: "garden",
      force: true,
    });
    assert.equal(throttled, false);
    assert.equal(telemetryFetchCalls, 1);
  } finally {
    globalThis.fetch = origFetch;
    resetEdgeAuthorityForTesting();
  }
});

test("存档与偏好序列化保留遥测统计且不破坏存储完整性摘要", () => {
  const baselineDigest = storageBehavioralDigest();
  const s = fresh();
  const buf = createTelemetryBuffer();
  recordTelemetryAction(s, buf, "skillQ", 42);
  recordTelemetryAction(s, buf, "parrySuccesses", 21);
  evaluateCoreAchievements(s);

  assert.equal(storageBehavioralDigest(), baselineDigest);

  const reparsed = parseChaosParodySave(JSON.stringify(s));
  assert.ok(reparsed);
  assert.equal(reparsed.chaos?.telemetry?.counters.skillQ, 42);
  assert.ok(reparsed.chaos?.coreAchievements?.includes("core-parry-master"));

  assert.equal(defaultPreferences().telemetry, true);
  assert.equal(parsePreferences(null).telemetry, true);
  assert.equal(parsePreferences(JSON.stringify({ telemetry: false })).telemetry, false);
});

test("HUD 渲染灾情日报「操作热力」「成就殿堂」标签页与隐私开关", () => {
  const s = fresh();
  const buf = createTelemetryBuffer();
  recordTelemetryAction(s, buf, "skillQ", 18);
  recordTelemetryAction(s, buf, "parrySuccesses", 22);
  recordTelemetryRelicUse(s, buf, "combo-macro", "normal", false);
  recordTelemetryStreak(s, 5, 9);
  evaluateCoreAchievements(s);

  const snap = createEmptyWorldPulseSnapshot();
  snap.telemetry = {
    totalPlayers: 4,
    totalBatches: 9,
    totalPlaySec: 1240,
    counters: { attacks: 320, parryAttempts: 80, parrySuccesses: 52, skillQ: 90, skillE: 20, skillR: 10 },
    relicUses: [{ id: "combo-macro", count: 14 }],
    bossKills: [{ id: "princess", count: 3 }],
    zoneSec: [{ zone: "garden", sec: 720 }],
    achievements: {
      "core-infinite-q": { count: 1, pct: 25 },
      "core-parry-master": { count: 2, pct: 50 },
    },
    records: { maxComboChains: 9, maxKillStreak: 7 },
  };
  setWorldPulseSnapshotForTesting(snap);

  const rt = createWorldPulseRuntime();
  rt.open = true;
  rt.tab = "telemetry";

  const baseScene = {
    started: true,
    x: 270,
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
    tab: "设置",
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
    scene: baseScene,
  };

  try {
    const telHud = buildChaosParodyHudMarkup(baseInput);
    assert.ok(telHud.markup.includes("高频操作热力"));
    assert.ok(telHud.markup.includes("劣等宝具使用 Top 6"));
    assert.ok(telHud.markup.includes("劣等无限连宏核心"));
    assert.ok(telHud.markup.includes("成就殿堂 (2/35)"));

    rt.tab = "achievements";
    const achHud = buildChaosParodyHudMarkup(baseInput);
    assert.ok(achHud.markup.includes("个人成就进度：2 / 35"));
    assert.ok(achHud.markup.includes("《折光永动机》"));
    assert.ok(achHud.markup.includes("全服 25% (1)"));
    assert.equal((achHud.markup.match(/class="pulse-ach-card /g) || []).length, 35);

    const pauseHud = buildChaosParodyHudMarkup({
      ...baseInput,
      mode: "pause",
      worldPulse: { ...rt, open: false },
    });
    assert.ok(pauseHud.markup.includes('id="telemetry"'));
    assert.ok(pauseHud.markup.includes("匿名云端行为统计"));
  } finally {
    setWorldPulseSnapshotForTesting(null);
  }
});
