import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCardMarkdown,
  buildCardSvgUrl,
  computeFactionModifiers,
  createGhostRecorder,
  finishGhostRecording,
  loadLocalBestGhost,
  noteGhostActionCode,
  sampleGhostPoseAt,
  sampleGhostRecording,
  saveLocalBestGhost,
  startGhostRecording,
} from "../src/chaos/phantom-chronicles.ts";
import {
  createEmptyWorldPulseSnapshot,
  createWorldPulseRuntime,
  setWorldPulseSnapshotForTesting,
} from "../src/chaos/world-pulse.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { parsePreferences } from "../src/preferences.ts";
import { fresh, storageBehavioralDigest } from "../src/state.ts";

test("v1.91 双方势力占优规则、偏好校验与动态名片 URL/Markdown 编码", () => {
  const sivi = computeFactionModifiers("sivi");
  assert.equal(sivi.bountyBonusPct, 20);
  assert.equal(sivi.royalIntelBonusPct, 0);

  const elven = computeFactionModifiers("elven");
  assert.equal(elven.royalIntelBonusPct, 25);
  assert.equal(elven.secretServiceRateMult, 1.25);

  const bal = computeFactionModifiers(null);
  assert.equal(bal.dominant, "balanced");
  assert.equal(bal.bountyBonusPct, 0);
  assert.match(bal.badgeLabel, /双边冷战/);

  const pDefault = parsePreferences(null);
  assert.equal(pDefault.ghostMode, "top");
  const pSelf = parsePreferences(JSON.stringify({ ghostMode: "self" }));
  assert.equal(pSelf.ghostMode, "self");
  const pInvalid = parsePreferences(JSON.stringify({ ghostMode: "bad-val" }));
  assert.equal(pInvalid.ghostMode, "top");

  const wantedUrl = buildCardSvgUrl("ab12cd", "wanted");
  assert.match(wantedUrl, /\/v1\/card\/AB12CD\.svg$/);
  const cyberUrl = buildCardSvgUrl("ab12cd", "cyber");
  assert.match(cyberUrl, /\/v1\/card\/AB12CD\.svg\?theme=cyber$/);
  const md = buildCardMarkdown("AB12CD", "cyber", "持灯者 #7788");
  assert.ok(md.includes("https://"));
  assert.ok(md.includes("AB12CD.svg?theme=cyber"));
  assert.ok(md.includes("持灯者 #7788"));
});

test("v1.9 Ghost 10Hz 录制、边界钳位、线形插值与本地最佳回放", () => {
  const rec = createGhostRecorder();
  startGhostRecording(rec, "guardian", 10, 100, 500, 1);
  assert.equal(rec.frames.length, 1);

  // Too soon (<98ms) with actionCode=0 -> skipped
  sampleGhostRecording(rec, 10.04, 110, 500, 1);
  assert.equal(rec.frames.length, 1);

  // Action trigger forces frame capture even before 98ms
  noteGhostActionCode(rec, 2); // parry
  sampleGhostRecording(rec, 10.05, 130, 490, 1);
  assert.equal(rec.frames.length, 2);
  assert.equal(rec.frames[1]![4], 2);

  // 10Hz normal capture
  sampleGhostRecording(rec, 10.25, 210, 480, -1);
  assert.equal(rec.frames.length, 3);

  const done = finishGhostRecording(rec, 10.75, "持灯者 #2049", 18);
  assert.ok(done);
  assert.equal(done.arena, "guardian");
  assert.equal(done.durationMs, 750);
  assert.equal(done.score, 18);
  assert.equal(rec.active, false);

  // Interpolation midpoint between frame[1] (50ms, x=130) and frame[2] (250ms, x=210)
  const mid = sampleGhostPoseAt(done, 150);
  assert.ok(mid);
  assert.equal(mid.x, 170);
  assert.equal(mid.done, false);

  const afterEnd = sampleGhostPoseAt(done, 9999);
  assert.ok(afterEnd);
  assert.equal(afterEnd.done, true);
  assert.equal(afterEnd.x, 210);

  // Local best replay gracefully handles Node without localStorage
  saveLocalBestGhost(done);
  const loaded = loadLocalBestGhost("guardian");
  assert.equal(loaded, null);
});

test("v1.9 HUD 渲染冷战沙盘、编年史、Workers AI 锐评槽位、SVG 名片外链预览与幽灵读秒", () => {
  const baseline = storageBehavioralDigest();
  const s = fresh();
  const snap = createEmptyWorldPulseSnapshot();
  snap.cloudState = {
    dynamicTaunt: { speaker: "serena", title: "测试", line: "测试" },
    goals: [],
    hotspots: [],
    snitchesByHandle: {},
    factions: {
      siviScore: 420,
      elvenScore: 280,
      siviPct: 60,
      elvenPct: 40,
      dominant: "sivi",
      tension: 82,
      updatedAt: Date.now(),
    },
    chronicles: [
      {
        dayKey: "2026-12-10",
        dayIndex: 12,
        dominantFaction: "sivi",
        headline: "Day 12 · 西维铁蹄压境",
        topParryHandle: "持灯者 #0077",
        topParryScore: 29,
        topVictimHandle: "持灯者 #9999",
        totalDeaths: 188,
        summary: "昨日全服弹反风暴席卷边镇。",
        createdAt: Date.now(),
      },
    ],
    ghostLeaders: [
      {
        arena: "lord-inquisitor",
        handle: "持灯者 #0077",
        durationMs: 14200,
        score: 24,
      },
    ],
  };
  setWorldPulseSnapshotForTesting(snap);
  const pulseRt = createWorldPulseRuntime();
  pulseRt.open = true;
  pulseRt.tab = "sandbox";
  pulseRt.shareCodeOut = "WGJMLD";
  pulseRt.aiRoastText = "「你甚至能让审判官自愿休庭。」";
  pulseRt.aiRoastSource = "workers-ai";

  const hudSandbox = buildChaosParodyHudMarkup({
    mode: "play",
    tab: "status",
    save: s,
    stored: null,
    storageOK: true,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false, ghostMode: "top" },
    muted: false,
    volume: 0.7,
    bgmVolume: 0.5,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "garden", label: "Morning Dew" },
    boonChoices: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
    worldPulse: pulseRt,
    aiDeathVerdict: { text: "测试 AI 死亡判词", source: "workers-ai" },
    aiTrialVerdict: { text: "测试 AI 法庭评语", source: "cache" },
    scene: {
      started: true,
      x: 100,
      y: 500,
      region: 0,
      hp: 5,
      maxHp: 5,
      energy: 100,
      clock: 10,
      dashAt: -999,
      healAt: -999,
      riposteUntil: -999,
      dewShield: 0,
      snared: false,
      snareRemaining: 0,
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
      princess: null,
      princessTrailPct: 0,
      encounterStatus: [],
      encounterCleared: new Set(),
      guideEnabled: true,
      guideChangedAt: -999,
      guideObjective: "",
      lensObjective: "",
      training: false,
      totalBeads: 0,
      stats: {
        maxHp: 5,
        healCharges: 2,
        dashCooldown: 0.45,
        attackPower: 1,
        swordDamage: 1,
        maxAirJumps: 1,
        comboWindow: 0.35,
        lotusDamage: 2,
        skillCostScale: 1,
        beadMagnetRadius: 60,
      },
      skillSlots: [],
    } as any,
    ghostRaceHud: {
      arenaLabel: "大审判官",
      rivalHandle: "持灯者 #0077",
      deltaSec: -1.4,
      icon: "🛡",
      modeLabel: "全服榜一",
    },
  });

  assert.match(hudSandbox.markup, /全服西维 × 精灵冷战版图/);
  assert.match(hudSandbox.markup, /Day 12 · 西维铁蹄压境/);
  assert.match(hudSandbox.markup, /chaos-ghost-race-pill/);
  assert.match(hudSandbox.markup, /领先 1\.4s/);
  assert.match(hudSandbox.markup, /持灯者 #0077/);
  assert.doesNotMatch(hudSandbox.markup, /fac-abyssal|极渊魔王军/);

  pulseRt.tab = "cloud";
  pulseRt.cardTheme = "cyber";
  const hudCloud = buildChaosParodyHudMarkup({
    mode: "play",
    tab: "status",
    save: s,
    stored: null,
    storageOK: true,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false, ghostMode: "top" },
    muted: false,
    volume: 0.7,
    bgmVolume: 0.5,
    quality: "dream",
    graphicsBusy: false,
    reduced: false,
    bgmCue: { track: "garden", label: "Morning Dew" },
    boonChoices: null,
    toastText: "",
    toastVisible: false,
    gradeBanner: null,
    nowReal: 0,
    worldPulse: pulseRt,
  });
  assert.match(hudCloud.markup, /pulse-svg-preview/);
  assert.match(hudCloud.markup, /WGJMLD\.svg\?theme=cyber/);
  assert.match(hudCloud.markup, /data-card-copy-url/);
  assert.match(hudCloud.markup, /data-card-copy-md/);

  assert.equal(storageBehavioralDigest(), baseline);
});
