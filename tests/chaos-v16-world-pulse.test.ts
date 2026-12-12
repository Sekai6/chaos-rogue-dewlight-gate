import assert from "node:assert/strict";
import test from "node:test";
import {
  BOURNE_INTEL_CATALOG,
  createBourneRuntime,
  effectiveIntelPrice,
} from "../src/chaos/bourne-madness.ts";
import {
  DEATH_CAUSE_LABELS,
  EPITAPH_ACTIONS,
  EPITAPH_SUBJECTS,
  EPITAPH_TEMPLATES,
  createEmptyWorldPulseSnapshot,
  createWorldPulseRuntime,
  ensurePulseHandle,
  fetchWorldPulse,
  formatPresetEpitaph,
  getActiveWorldHeadlineBonus,
  pickDefaultEpitaphForDeath,
  setWorldPulseSnapshotForTesting,
} from "../src/chaos/world-pulse.ts";
import {
  findNearbyMistGravestone,
  pickZoneGravestones,
  resolveCurrentEpitaphZone,
} from "../src/chaos/world-pulse-art.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh, parseChaosParodySave } from "../src/state.ts";

test("匿名编号持灯者 #XXXX 稳定生成且随存档序列化保留", () => {
  const s = fresh();
  const h1 = ensurePulseHandle(s);
  assert.match(h1, /^持灯者 #[0-9A-F]{4}$/);
  assert.equal(ensurePulseHandle(s), h1);

  const parsed = parseChaosParodySave(JSON.stringify(s));
  assert.ok(parsed);
  assert.equal(ensurePulseHandle(parsed), h1);
});

test("黑魂预设词库拼接、边界钳位与 30 种死因文案全覆盖", () => {
  assert.equal(EPITAPH_TEMPLATES.length, 8);
  assert.equal(EPITAPH_SUBJECTS.length, 14);
  assert.equal(EPITAPH_ACTIONS.length, 14);

  assert.equal(
    formatPresetEpitaph(0, 0, 0),
    "前方注意 瓦伦丁，切忌 徒手挥剑",
  );
  // Out-of-bounds indices clamp cleanly instead of crashing
  assert.equal(
    formatPresetEpitaph(999, -5, 99),
    formatPresetEpitaph(
      EPITAPH_TEMPLATES.length - 1,
      0,
      EPITAPH_ACTIONS.length - 1,
    ),
  );

  const defTank = pickDefaultEpitaphForDeath("tank-can-opener-refusal");
  assert.equal(
    formatPresetEpitaph(defTank.templateId, defTank.subjectId, defTank.actionId),
    "刚刚在此被 塞蕾娜殿下 掀飞炮塔",
  );

  assert.ok(Object.keys(DEATH_CAUSE_LABELS).length >= 30);
});

test("全服局势头条温和联动 SCIB 情报估值（+10%）且弱网拉取失败静默降级", async () => {
  const s = fresh();
  const brt = createBourneRuntime(0);
  const commodity = BOURNE_INTEL_CATALOG[0]!;

  setWorldPulseSnapshotForTesting(null);
  assert.equal(getActiveWorldHeadlineBonus().intelBonusPct, 0);
  const basePrice = effectiveIntelPrice(commodity, "credible", s, brt);

  const boosted = createEmptyWorldPulseSnapshot();
  boosted.headline = {
    id: "cold-war-spike",
    title: "🕵 冷战急剧升温：SCIB 情报收购临时 +10%！",
    serenaBroadcast: "test",
    intelBonusPct: 10,
    bountyBonusPct: 0,
  };
  setWorldPulseSnapshotForTesting(boosted);
  const coldWarPrice = effectiveIntelPrice(commodity, "credible", s, brt);
  assert.ok(coldWarPrice.grossPayout >= basePrice.grossPayout);
  assert.ok(coldWarPrice.note.includes("全服局势+10%"));

  // Weak network failure must return cached snapshot gracefully without throwing
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    throw new Error("network down");
  }) as typeof fetch;
  try {
    const res = await fetchWorldPulse(true);
    assert.equal(res?.headline.id, "cold-war-spike");
  } finally {
    globalThis.fetch = origFetch;
    setWorldPulseSnapshotForTesting(null);
  }
});

test("雾中墓碑区域匹配、接近探测与 HUD 标题页/四页签灾情大屏渲染", () => {
  assert.equal(resolveCurrentEpitaphZone(260, false, false, "exterior"), "garden");
  assert.equal(resolveCurrentEpitaphZone(-1600, true, false, "exterior"), "town");
  assert.equal(resolveCurrentEpitaphZone(-4100, true, false, "manor"), "manor");
  assert.equal(resolveCurrentEpitaphZone(41400, false, true, "exterior"), "outland");

  const snap = createEmptyWorldPulseSnapshot();
  snap.summary.totalDeaths = 42;
  snap.summary.avgSerenaDispleasure = 68;
  snap.deathDistribution = [{ cause: "elenora-overtier", count: 20, pct: 47.6 }];
  snap.leaderboards.outlaws = [
    { rank: 1, handle: "持灯者 #BEEF", score: 520, meta: "" },
  ];
  snap.epitaphs = [
    {
      id: 1,
      handle: "持灯者 #0001",
      zone: "garden",
      x: 260,
      templateId: 0,
      subjectId: 2,
      actionId: 12,
      mourns: 7,
      isSeed: true,
      createdAt: 1,
    },
  ];
  setWorldPulseSnapshotForTesting(snap);

  const placed = pickZoneGravestones(snap.epitaphs, 250, false, false, "exterior");
  assert.equal(placed.length, 1);
  const near = findNearbyMistGravestone(
    snap.epitaphs,
    270,
    1120,
    false,
    false,
    "exterior",
  );
  assert.ok(near);
  assert.equal(near.epitaph.id, 1);

  const s = fresh();
  s.chaos!.pulseHandle = "持灯者 #BEEF";
  const rt = createWorldPulseRuntime();
  rt.open = true;
  rt.tab = "ranks";

  const common = {
    tab: "旅程",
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
    worldPulse: rt,
    nearbyGravestone: near,
  };

  const titleRes = buildChaosParodyHudMarkup({ ...common, mode: "title" });
  assert.ok(titleRes.markup.includes("chaos-pulse-title-bar"));
  assert.ok(titleRes.markup.includes("68/100"));

  const playRes = buildChaosParodyHudMarkup({
    ...common,
    mode: "play",
    scene: {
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
      chaos: {
        wheelchairActive: false,
        hotfix: null,
        loan: null,
        popup: null,
      },
    } as any,
  });
  assert.ok(playRes.markup.includes("chaos-pulse-overlay"));
  assert.ok(playRes.markup.includes("持灯者 #BEEF"));
  assert.ok(playRes.markup.includes("chaos-gravestone-hud"));

  setWorldPulseSnapshotForTesting(null);
});
