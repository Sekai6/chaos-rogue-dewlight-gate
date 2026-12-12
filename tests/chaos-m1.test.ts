import assert from "node:assert/strict";
import test from "node:test";
import {
  canOfferDewLoan,
  clearDewLoanOnVictory,
  createChaosPmRuntime,
  maybeTriggerWheelchairPopup,
  openDewLoanPopup,
  resolveDewLoanChoice,
  resolveWheelchairChoice,
  stepChaosHotfix,
  stepDewLoan,
} from "../src/chaos/pm-madness.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { KEY, fresh, parseChaosParodySave } from "../src/state.ts";

test("CHAOS 版独立存档 Key 与 ChaosSaveState 完整往返序列化", () => {
  assert.equal(KEY, "dewlight.chaos.save.v1");
  const s = fresh();
  assert.equal(s.chaos?.combatPower, 99999);
  assert.equal(s.chaos?.serenaGrudge, false);
  s.chaos!.combatPower = 888888;
  s.chaos!.ratingGiven = "5star";
  s.chaos!.wheelchairActive = true;
  s.chaos!.serenaGrudge = true;
  s.chaos!.serenaApologized = false;

  const reloaded = parseChaosParodySave(JSON.stringify(s))!;
  assert.ok(reloaded);
  assert.equal(reloaded.chaos?.combatPower, 888888);
  assert.equal(reloaded.chaos?.ratingGiven, "5star");
  assert.equal(reloaded.chaos?.wheelchairActive, true);
  assert.equal(reloaded.chaos?.serenaGrudge, true);
  assert.equal(reloaded.chaos?.serenaApologized, false);
});

test("实时「策划在线热修」触发、到期与热修豁免护盾", () => {
  const s = fresh();
  const rt = createChaosPmRuntime();

  const hf = stepChaosHotfix(rt, s, 0.016, 15.0, true, 0, () => 0);
  assert.ok(hf.triggered);
  assert.equal(s.chaos!.hotfixCount, 1);

  // Expire after duration
  const expired = stepChaosHotfix(
    rt,
    s,
    0.016,
    hf.triggered!.untilAt + 0.1,
    false,
    0,
  );
  assert.equal(expired.expired, true);
  assert.equal(rt.activeHotfix, null);

  // With hotfixImmune=true, only non-negative hotfixes are picked
  s.chaos!.hotfixImmune = true;
  rt.lastHotfixAt = -99;
  const safeHf = stepChaosHotfix(rt, s, 0.016, 50.0, true, 4, () => 0);
  assert.ok(safeHf.triggered);
  assert.equal(safeHf.triggered!.enemySpeedMult >= 1 && safeHf.triggered!.energyRegenMult >= 1.4, true);
});

test("连死「电动轮椅大礼包」与「露珠高利贷」30 秒续命与逾期追债", () => {
  const s = fresh();
  const rt = createChaosPmRuntime();

  // Consecutive death wheelchair popup
  s.chaos!.consecutiveDeaths = 2;
  const wcPopup = maybeTriggerWheelchairPopup(rt, s);
  assert.ok(wcPopup && wcPopup.kind === "wheelchair");
  const acc = resolveWheelchairChoice(rt, s, "accept");
  assert.equal(acc.grantShield, 2);
  assert.equal(s.chaos!.wheelchairActive, true);
  assert.equal(s.chaos!.consecutiveDeaths, 0);

  // Dew-Loan: cannot offer against West Assassin
  assert.equal(canOfferDewLoan(rt, true, true), false);
  assert.equal(canOfferDewLoan(rt, true, false), true);
  const loanModal = openDewLoanPopup(rt);
  assert.equal(loanModal.kind, "dew-loan");

  const borrow = resolveDewLoanChoice(rt, s, "borrow", 10);
  assert.equal(borrow.borrowed, true);
  assert.equal(borrow.reviveHp, 3);
  assert.equal(rt.loan.active, true);
  assert.equal(rt.loan.expiresAt, 40);

  // Before expiry: countdown works, not defaulted
  const preTick = stepDewLoan(rt, s, 25);
  assert.equal(preTick.remainingSec, 15);
  assert.equal(preTick.defaultedNow, false);

  // Overdue: triggers default + debt collector wave every 6s
  const overdueTick = stepDewLoan(rt, s, 40.5);
  assert.equal(overdueTick.defaultedNow, true);
  assert.equal(overdueTick.collectorStrikeNow, true);
  assert.equal(s.chaos!.loanDefaults, 1);

  // Next frame before +6s does not re-trigger, after +6s re-triggers
  assert.equal(stepDewLoan(rt, s, 42.0).collectorStrikeNow, false);
  assert.equal(stepDewLoan(rt, s, 46.6).collectorStrikeNow, true);

  // Victory clears loan cleanly
  const cleared = clearDewLoanOnVictory(rt);
  assert.equal(cleared.forgiven, true);
  assert.equal(rt.loan.active, false);
});

test("buildHudMarkup 渲染 CHAOS 标题、在线热修横幅与高利贷弹窗，且不包含网游战力/好评/在线领礼", () => {
  const s = fresh();
  const titleHud = buildChaosParodyHudMarkup({
    mode: "title",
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
    bgmCue: { track: "theme", intensity: "normal", ducked: false },
    boonChoices: null,
    toastText: "",
    toastUntil: 0,
    gradeBanner: null,
    nowReal: 0,
    storageOK: true,
    toastVisible: false,
  });
  assert.ok(titleHud.markup.includes("晨露之门 · CHAOS"));
  assert.equal(titleHud.markup.includes("五星好评"), false);
  assert.equal(titleHud.markup.includes("战力"), false);

  const rt = createChaosPmRuntime();
  const modal = openDewLoanPopup(rt);
  const playHud = buildChaosParodyHudMarkup({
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
      x: 500,
      y: 1100,
      region: 0,
      hp: 3,
      maxHp: 5,
      energy: 100,
      clock: 10,
      dashAt: -999,
      healAt: -999,
      riposteUntil: -999,
      dewShield: 1,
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
      arena: true,
      inEncounter: false,
      bosses: [],
      bossTrailPct: () => 0,
      encounterCleared: new Set(),
      guideEnabled: true,
      guideChangedAt: 0,
      guideObjective: { id: "g", room: 0, title: "前进", detail: "打穿庭院" },
      nextGuideStep: { action: "向右" },
      lensObjective: "前进",
      training: false,
      totalBeads: 0,
      stats: { dashCooldown: 0.7, maxAirJumps: 1, bindCost: 25, streakDuration: 6 },
      skillSlots: [],
      chaos: {
        wheelchairActive: true,
        hotfix: {
          tag: "HOTFIX #404",
          title: "打得过爽",
          detail: "敌速 +22%",
          remainSec: 9.5,
        },
        loan: {
          active: true,
          remainingSec: 21.4,
          defaulted: false,
        },
        popup: modal,
      },
    },
  });
  assert.equal(playHud.markup.includes("战力"), false);
  assert.equal(playHud.markup.includes("99+"), false);
  assert.equal(playHud.markup.includes("在线领大礼"), false);
  assert.ok(playHud.markup.includes("露珠高利贷还债倒计时 · 21.4s"));
  assert.ok(playHud.markup.includes("chaos-popup-overlay"));
});
