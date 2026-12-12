import assert from "node:assert/strict";
import test from "node:test";
import {
  buildIndictmentSnapshot,
  CAVALRY_PILEUP_BROADCAST,
  CHAOS_V15_PATCH_HEADLINE,
  CHAOS_V15_TITLE,
  createInquisitionRuntime,
  hitInquisitorBoss,
  hitSquadronRider,
  hitValentinInManor,
  INQ_ACHIEVEMENTS,
  INQ_CHARGE_CATALOG,
  INQ_LEGAL_DISCLAIMER,
  parryInquisitorAttack,
  parrySquadronRider,
  recordInqCharge,
  resolveTankAuditChoice,
  resolveTrialPlea,
  skipMobilizationNow,
  spawnRoyalSquadron,
  SQUADRON_ROSTER,
  startInquisitorBossFight,
  stepInquisitorBoss,
  stepMobilization,
  stepRoyalSquadron,
  syncChargesFromSave,
  THUNDER_FROST_COMPAT_LINE,
} from "../src/chaos/inquisition-madness.ts";
import { buildMcDeathScreen } from "../src/chaos/overtier-chaos.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh, parseChaosParodySave } from "../src/state.ts";

test("v1.5 标题常量、10 项跨版本罪名、6 骑编队配置与 9 项司法成就", () => {
  assert.equal(CHAOS_V15_TITLE, "CHAOS v1.5 — The Inquisition Has Arrived");
  assert.ok(CHAOS_V15_PATCH_HEADLINE.includes("北境执政官"));
  assert.equal(INQ_CHARGE_CATALOG.length, 10);
  assert.equal(SQUADRON_ROSTER.length, 6);
  assert.equal(INQ_ACHIEVEMENTS.length, 9);
  assert.ok(INQ_LEGAL_DISCLAIMER.includes("CHAOS"));
});

test("殴打北境执政官瓦伦丁触发 30 秒动员、全境六骑破门与双弹反连锁交通事故 + 雷霜兼容事故", () => {
  const save = fresh();
  const rt = createInquisitionRuntime();

  const hit1 = hitValentinInManor(save, rt, 10);
  assert.equal(hit1.firstStrike, true);
  assert.equal(rt.mobilizationActive, true);
  assert.equal(rt.mobilizationRemaining, 30);
  assert.ok(save.chaos!.inqCharges!.includes("assault-archon"));
  assert.ok(save.chaos!.inqAchievements!.includes("archon-unwelcome"));

  const hit2 = hitValentinInManor(save, rt, 12);
  assert.equal(hit2.firstStrike, false);
  assert.equal(save.chaos!.inqValentinHits, 2);

  // Skip mobilization and verify full 6-rider squadron deploys
  skipMobilizationNow(rt);
  const mobEv = stepMobilization(rt, -4100, 1100, 0.1, 13);
  assert.equal(mobEv.deployedNow, true);
  assert.equal(rt.squadron.active, true);
  assert.equal(rt.squadron.riders.length, 6);

  // Advance riders into charge
  for (let t = 13.2; t <= 15.0; t += 0.2) {
    stepRoyalSquadron(rt.squadron, -4100, 1100, save, 0.2, t);
  }
  const charging = rt.squadron.riders.filter((r) => r.phase === "charge");
  assert.ok(charging.length >= 4);

  // Put front two riders (including thunder & frost nearby) within parry range
  rt.squadron.riders[0]!.phase = "charge";
  rt.squadron.riders[0]!.x = -4080;
  rt.squadron.riders[1]!.phase = "charge"; // thunder
  rt.squadron.riders[1]!.x = -4060;
  rt.squadron.riders[2]!.phase = "charge"; // frost
  rt.squadron.riders[2]!.x = -4020;

  // 1st parry: single dismount warning, NOT pileup yet (hardcore double-parry)
  const p1 = parrySquadronRider(rt.squadron, -4100, save, 16);
  assert.ok(p1.parriedRider);
  assert.equal(p1.pileupCount, 0);
  assert.equal(rt.squadron.parriesThisWave, 1);

  // 2nd parry in same wave: triggers chain pileup + Thunder/Frost compatibility accident!
  const p2 = parrySquadronRider(rt.squadron, -4100, save, 16.2);
  assert.ok(p2.parriedRider);
  assert.ok(p2.pileupCount >= 1);
  assert.equal(p2.compatAccident, true);
  assert.ok(p2.callout?.includes(CAVALRY_PILEUP_BROADCAST));
  assert.ok(p2.callout?.includes(THUNDER_FROST_COMPAT_LINE));
  assert.ok(save.chaos!.inqAchievements!.includes("royal-traffic-accident"));

  // Defeating Banner Knight enrages survivors
  const banner = rt.squadron.riders.find((r) => r.meta.kind === "banner")!;
  hitSquadronRider(banner, 999);
  const enrageEv = stepRoyalSquadron(rt.squadron, -4100, 1100, save, 0.05, 16.5);
  assert.ok(enrageEv.broadcast?.includes("暴怒"));
  assert.ok(rt.squadron.riders.some((r) => r.phase !== "defeated" && r.enraged));
});

test("动态第 0001 号起诉书、6 项答辩分支、塞蕾娜桌脚管辖权大战与无牌坦克审查", () => {
  const save = fresh();
  save.chaos!.inqValentinHits = 1;
  save.chaos!.armoredTankCaptured = true;
  save.chaos!.armoredDebtCoins = 120;
  save.chaos!.labUseCount = 2;
  save.chaos!.intelFakeSubmitted = 1;
  save.chaos!.serenaDispleasure = 45;
  save.chaos!.scibSuspicion = 30;
  save.beadCoins = 50;

  const charges = syncChargesFromSave(save);
  assert.ok(charges.includes("assault-archon"));
  assert.ok(charges.includes("illegal-military-vehicle"));
  assert.ok(charges.includes("financial-fraud"));
  assert.ok(charges.includes("false-testimony"));

  const snap = buildIndictmentSnapshot(save);
  assert.equal(snap.caseNo, "王国公诉 · 第 0001 号");
  assert.equal(snap.defenseLawyer, "无人愿意担任");
  assert.ok(snap.totalDebt >= 120);

  const rt = createInquisitionRuntime();
  // Tank audit choice: surrender locks tank for 20s and unlocks achievement
  const audit1 = resolveTankAuditChoice(save, rt, "surrender-tank", 760, 1100, 20);
  assert.equal(audit1.dismountTank, true);
  assert.equal(rt.tankImpoundedUntil, 40);
  assert.equal(rt.activeTrial, true);
  assert.ok(save.chaos!.inqAchievements!.includes("tank-no-license"));

  // Plea: blame Serena -> jurisdiction dispute with Serena desk-leg quip + dual achievement
  const blame = resolveTrialPlea(save, rt, "blame-serena", 760, 1100, 21);
  assert.equal(blame.outcome, "jurisdiction-dispute");
  assert.equal(rt.jurisdictionOpen, true);
  assert.ok(save.chaos!.inqAchievements!.includes("jurisdiction-dispute"));
  assert.ok(save.chaos!.inqAchievements!.includes("continent-only-defendant"));

  // Plea: refuse x3 unlocks demand-appeal
  resolveTrialPlea(save, rt, "lawyer", 760, 1100, 22);
  resolveTrialPlea(save, rt, "immunity", 760, 1100, 23);
  assert.ok(save.chaos!.inqAchievements!.includes("demand-appeal"));
});

test("Lord Inquisitor 六庭 Boss 战、3 连弹反「异议成立→暂时休庭」、MC 死屏不免债与 HUD 渲染", () => {
  const save = fresh();
  save.beadCoins = 60;
  for (const ch of INQ_CHARGE_CATALOG.slice(0, 9)) {
    recordInqCharge(save, ch.id);
  }
  const rt = createInquisitionRuntime();
  startInquisitorBossFight(save, rt, 760, 1100, 10, false);
  assert.equal(rt.boss.active, true);
  assert.equal(rt.boss.frozenCoinsHeld, 15);
  assert.equal(rt.boss.banRelicsUntil, 18);

  // Advance to windup/parryWindowOpen and deliver 3 parries -> Objection x2 then Recess!
  rt.boss.phase = "windup";
  rt.boss.parryWindowOpen = true;
  const o1 = parryInquisitorAttack(rt.boss, save, 12);
  assert.equal(o1.objection, true);
  assert.equal(o1.recess, false);
  assert.ok(o1.callout.includes("异议成立"));
  assert.ok(save.chaos!.inqAchievements!.includes("objection-sustained"));

  rt.boss.phase = "windup";
  rt.boss.parryWindowOpen = true;
  const o2 = parryInquisitorAttack(rt.boss, save, 14);
  assert.equal(o2.objection, true);
  assert.equal(o2.recess, false);

  rt.boss.phase = "windup";
  rt.boss.parryWindowOpen = true;
  const o3 = parryInquisitorAttack(rt.boss, save, 16);
  assert.equal(o3.objection, true);
  assert.equal(o3.recess, true);
  assert.equal(rt.boss.phase, "recess");
  assert.ok(o3.callout.includes("暂时休庭"));

  // Defeat boss -> refunds frozen coins + bounty
  hitInquisitorBoss(rt.boss, 999);
  const defEv = stepInquisitorBoss(rt.boss, 760, 1100, save, 0.05, 17);
  assert.equal(defEv.defeatedNow, true);
  assert.ok(save.beadCoins >= 60);

  // MC death screens & charge persistence across save serialization
  const cavDeath = buildMcDeathScreen({ cause: "inq-royal-cavalry" });
  assert.ok(cavDeath.headline.includes("六骑"));
  assert.ok(cavDeath.mcBroadcast.includes("皇家烤串"));
  const verdictDeath = buildMcDeathScreen({ cause: "inq-final-verdict" });
  assert.ok(verdictDeath.mcBroadcast.includes("终审判决"));

  const parsed = parseChaosParodySave(JSON.stringify(save));
  assert.ok(parsed);
  assert.equal(parsed.chaos!.inqCharges!.length, 9);

  // Dossier & title HUD sanity
  rt.dossierOpen = true;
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
      x: 760,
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
      roomBannerIndex: 0,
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
        v15: { inqRt: rt, clock: 22 },
        popup: null,
      },
    } as never,
  });
  assert.ok(playHud.markup.includes("data-inq-dossier"));
  assert.ok(playHud.markup.includes("王国公诉 · 第 0001 号"));

  // Silence unused import lint check for spawnRoyalSquadron if needed
  assert.equal(typeof spawnRoyalSquadron, "function");
});
