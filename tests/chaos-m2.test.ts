import assert from "node:assert/strict";
import test from "node:test";
import { BOON_IDS, BOONS, computeChaosBoonStats } from "../src/boons.ts";
import {
  CHAOS_MUTATORS,
  computeChaosCombatModifiers,
  formatChaosDamagePop,
  grantBrokenPropBonusCoins,
  rollBlacksmithEnhance,
  rollChaosHealOutcome,
  rollRoomMutator,
} from "../src/chaos/numerical-madness.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh } from "../src/state.ts";
import { TOWN_SHOP_ITEMS, purchaseTownChaosItem } from "../src/town/economy.ts";

test("5 个数值策划房间双刃词条覆盖全核心属性与轮换", () => {
  assert.equal(CHAOS_MUTATORS.length, 5);
  const rolled = new Set([0, 1, 2, 3, 4].map((i) => rollRoomMutator(i, 1).id));
  assert.equal(rolled.size, 5);

  const hyper = CHAOS_MUTATORS.find((m) => m.id === "hyper-ice")!;
  assert.ok(hyper.moveSpeedMult > 1.5 && hyper.groundFrictionScale < 0.25);

  const infJump = CHAOS_MUTATORS.find((m) => m.id === "infinite-jump")!;
  assert.equal(infJump.bonusAirJumps, 3);
  assert.ok(infJump.gravityOscillation > 0);
});

test("数值弹窗只显示干脆真实数字，杜绝网游 999 万废话", () => {
  const light = formatChaosDamagePop(3, false, false, () => 0);
  assert.equal(light.text, "-3");

  const crit = formatChaosDamagePop(8, true, true, () => 0.1);
  assert.ok(crit.text.includes("-8!"));
  assert.equal(crit.text.includes("999"), false);
  assert.equal(crit.text.includes("万"), false);
});

test("4 个新 CHAOS 祝福、16 祝福超频与 3 件黑科技镇店商品齐全", () => {
  assert.equal(BOON_IDS.length, 16);
  for (const id of [
    "chaos-tri-wave",
    "chaos-coin-parry",
    "chaos-fake-potion",
    "chaos-debt-blade",
  ] as const) {
    assert.ok(BOONS[id]);
  }
  const stats = computeChaosBoonStats([
    "chaos-tri-wave",
    "chaos-coin-parry",
    "chaos-fake-potion",
    "chaos-debt-blade",
  ]);
  assert.equal(stats.chaosTriWave, true);
  assert.equal(stats.chaosCoinParry, true);
  assert.equal(stats.chaosFakePotion, true);
  assert.equal(stats.chaosDebtBlade, true);

  for (const shopId of [
    "chaos-enhance-scroll",
    "chaos-drunk-ale",
    "chaos-hotfix-pass",
  ]) {
    assert.ok(TOWN_SHOP_ITEMS.some((it) => it.id === shopId));
  }

  const s = fresh();
  s.beadCoins = 50;
  const passBuy = purchaseTownChaosItem(s, "chaos-hotfix-pass");
  assert.equal(passBuy.ok, true);
  assert.equal(s.chaos?.hotfixImmune, true);
});

test("反逻辑强度缩放（通缉+1血+黑烟/强化+微醺+假药狂热）与破坏道具给真珠币", () => {
  const s = fresh();
  s.boons.push("chaos-debt-blade", "chaos-fake-potion");
  s.chaos!.weaponEnhanceLevel = 12;

  const mods = computeChaosCombatModifiers({
    save: s,
    hp: 1,
    inTown: true,
    wantedLevel: 3,
    loanActive: true,
    mutator: CHAOS_MUTATORS[2], // glass-billionaire (dmg x2)
    boons: computeChaosBoonStats(s.boons),
    frenzyActive: true,
    drunkActive: true,
  });

  assert.equal(mods.lowHpBerserk, true);
  assert.equal(mods.wantedBonus, 3);
  assert.equal(mods.enhanceBonus, 4);
  assert.equal(mods.damageMultiplier, 2);
  assert.ok(mods.flatDamageBonus >= 15);
  assert.ok(mods.attackSpeedMult > 2.5);

  const enhOk = rollBlacksmithEnhance(s, () => 0.99);
  assert.equal(enhOk.success, true);
  assert.equal(enhOk.newLevel, 13);

  const enhBoom = rollBlacksmithEnhance(s, () => 0.01);
  assert.equal(enhBoom.success, false);
  assert.equal(enhBoom.brokenSmoke, true);
  assert.equal(enhBoom.newLevel, 11);

  const enhRepair = rollBlacksmithEnhance(s, () => 0.5);
  assert.equal(enhRepair.success, true);
  assert.equal(enhRepair.brokenSmoke, false);

  const fakeHeal = rollChaosHealOutcome(computeChaosBoonStats(s.boons), () => 0.1);
  assert.equal(fakeHeal.isFakePotion, true);
  assert.equal(fakeHeal.healAmount, 0);
  assert.equal(fakeHeal.frenzyDurationSec, 8);
  assert.equal(fakeHeal.fillEnergy, true);

  const coinsBefore = s.beadCoins;
  grantBrokenPropBonusCoins(s, 2);
  assert.equal(s.beadCoins, coinsBefore + 2);
});

test("M2 HUD 渲染房间双刃词条、武器强化/黑烟、微醺霸体与 1 血狂暴角标", () => {
  const s = fresh();
  s.chaos!.weaponEnhanceLevel = 8;
  s.chaos!.hotfixImmune = true;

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
      x: 500,
      y: 1100,
      region: 0,
      hp: 1,
      maxHp: 5,
      energy: 100,
      clock: 10,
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
      encounterCleared: new Set(),
      guideEnabled: true,
      guideChangedAt: 0,
      guideObjective: { id: "g", room: 0, title: "前进", detail: "推进" },
      nextGuideStep: { action: "向右" },
      lensObjective: "前进",
      training: false,
      totalBeads: 0,
      stats: { dashCooldown: 0.7, maxAirJumps: 1, bindCost: 25, streakDuration: 6 },
      skillSlots: [],
      chaos: {
        wheelchairActive: false,
        hotfix: null,
        loan: null,
        mutator: {
          name: "玻璃大炮暴富流",
          perk: "全伤害直接 ×2！",
          curse: "每次挨打多掉 1 血",
        },
        weaponEnhanceLevel: 8,
        weaponBrokenSmoke: false,
        drunkActive: true,
        frenzyActive: true,
        lowHpBerserk: true,
        hotfixImmune: true,
        wantedDamageBonus: 2,
        popup: null,
      },
    },
  });

  assert.ok(hud.markup.includes("玻璃大炮暴富流"));
  assert.ok(hud.markup.includes("🔥 +8"));
  assert.ok(hud.markup.includes("🍺 微醺霸体"));
  assert.ok(hud.markup.includes("💊 假药狂热"));
  assert.ok(hud.markup.includes("💢 1血狂暴"));
  assert.ok(hud.markup.includes("🛡 热修免伤"));
  assert.ok(hud.markup.includes("★ 狂徒+2"));
});
