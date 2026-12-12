import assert from "node:assert/strict";
import test from "node:test";
import {
  beadPriceToStarbrand,
  buildMiniSparklineSvg,
  computeBuyBeadsCost,
  computeMaxBuyStars,
  createEmptyExchangeSnapshot,
  setExchangeSnapshotForTesting,
} from "../src/chaos/starbrand-exchange.ts";
import {
  createWorldPulseRuntime,
  setWorldPulseSnapshotForTesting,
  createEmptyWorldPulseSnapshot,
} from "../src/chaos/world-pulse.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { TOWN_SHOP_ITEMS } from "../src/town/economy.ts";
import { fresh, storageBehavioralDigest } from "../src/state.ts";

test("v1.96 连续全仓买入计算 computeMaxBuyStars 与含税成本闭环", () => {
  const rate = 10.0;
  assert.equal(computeMaxBuyStars(0, rate), 0);
  assert.equal(computeMaxBuyStars(10, rate), 0); // 1★ costs 11 beads with 8% tax
  const max50 = computeMaxBuyStars(50, rate);
  assert.ok(max50 >= 1);
  assert.ok(computeBuyBeadsCost(max50, rate) <= 50);
  assert.ok(computeBuyBeadsCost(max50 + 1, rate) > 50);

  const max300 = computeMaxBuyStars(300, 11.4);
  assert.ok(computeBuyBeadsCost(max300, 11.4) <= 300);
  assert.ok(computeBuyBeadsCost(max300 + 1, 11.4) > 300);
});

test("v1.96 OHLC K线蜡烛图、影线与成交量柱渲染（保留 polyline 兼容）", () => {
  const svg = buildMiniSparklineSvg([
    { ts: 1, rate: 9.8, open: 9.2, high: 10.1, low: 9.0, close: 9.8, volume: 12, avgBeads: 55, recentBurned: 0, headline: "开盘" },
    { ts: 2, rate: 9.4, open: 9.8, high: 10.0, low: 9.3, close: 9.4, volume: 22, avgBeads: 56, recentBurned: 10, headline: "回落" },
    { ts: 3, rate: 10.6, open: 9.4, high: 10.8, low: 9.4, close: 10.6, volume: 35, avgBeads: 58, recentBurned: 20, headline: "拉升" },
  ]);
  assert.match(svg, /class="pulse-kline-svg"/);
  assert.match(svg, /<line /);
  assert.match(svg, /<rect /);
  assert.match(svg, /<polyline /);
  assert.match(svg, /#7ff0ae/); // up candle
  assert.match(svg, /#ff8d99/); // down candle
});

test("v1.96 HUD 渲染交易所持仓成本/浮盈、体验金、全仓按钮、股神榜与城镇一键换汇购买", () => {
  const baseline = storageBehavioralDigest();
  const prevWorld = createEmptyWorldPulseSnapshot();
  setWorldPulseSnapshotForTesting(prevWorld);

  try {
    // 1. Exchange tab: zero-balance newcomer sees +2 bonus button + PnL leaders + PnL strip
    const snapZero = createEmptyExchangeSnapshot("持灯者 #1996");
    snapZero.rate = 10.2;
    snapZero.fairRate = 9.9;
    snapZero.wallet = {
      handle: "持灯者 #1996",
      balance: 0,
      totalBought: 0,
      totalSold: 0,
      totalSpent: 0,
      avgCost: 0,
      realizedPnl: 18,
      bonusClaimed: false,
      updatedAt: 1000,
    };
    snapZero.pnlLeaders = {
      gurus: [{ handle: "持灯者 #0001", realizedPnl: 88, balance: 12 }],
      donors: [{ handle: "持灯者 #9999", realizedPnl: -42, balance: 1 }],
    };
    snapZero.ticks = [
      { ts: 1000, rate: 9.6, open: 9.4, high: 9.8, low: 9.3, close: 9.6, volume: 14, avgBeads: 60, recentBurned: 0, headline: "首盘" },
      { ts: 2000, rate: 10.2, open: 9.6, high: 10.4, low: 9.5, close: 10.2, volume: 26, avgBeads: 62, recentBurned: 20, headline: "拉盘" },
    ];
    setExchangeSnapshotForTesting(snapZero);

    const pulseRt = createWorldPulseRuntime();
    pulseRt.open = true;
    pulseRt.tab = "exchange";
    const save = fresh();
    save.beadCoins = 55;

    const commonScene = {
      started: true,
      clock: 5,
      healAt: -10,
      pickupAt: -10,
      pickupCount: 0,
      x: -1800,
      y: 1260,
      hp: 6,
      maxHp: 6,
      energy: 100,
      dewShield: 0,
      snared: false,
      snareRemaining: 0,
      chilled: false,
      chillRemaining: 0,
      dollActive: false,
      dollRecoverReady: false,
      riposteUntil: -1,
      stats: {
        maxHp: 6,
        healCharges: 2,
        dashCooldown: 0.45,
        attackPower: 1,
        swordDamage: 1,
        maxAirJumps: 1,
        comboWindow: 0.35,
        lotusDamage: 2,
        skillCostScale: 1,
        beadMagnetRadius: 60,
        streakDuration: 4,
      },
      region: 0,
      bosses: [],
      enemies: [],
      killStreak: 0,
      lastKillAt: -10,
      guideEnabled: false,
      training: false,
      skillSlots: [],
      townDistrict: "山麓露天市集",
      townPlane: "exterior",
    } as any;

    const maxBuy55 = computeMaxBuyStars(55, 10.2);
    assert.ok(maxBuy55 >= 1);

    const hudEx = buildChaosParodyHudMarkup({
      mode: "play",
      tab: "status",
      save,
      stored: null,
      storageOK: true,
      selectedDifficulty: "normal",
      preferences: { shake: true, contrast: false, ghostMode: "top" },
      muted: false,
      volume: 0.7,
      bgmVolume: 0.6,
      quality: "dream",
      graphicsBusy: false,
      reduced: false,
      nowReal: 0,
      bgmCue: { track: "theme", label: "Morning Dew" },
      toastVisible: false,
      toastText: "",
      boonChoices: null,
      gradeBanner: null,
      princessChoice: null,
      worldPulse: pulseRt,
      scene: commonScene,
    });

    assert.match(hudEx.markup, /data-ex-claim-bonus="1"/);
    assert.match(hudEx.markup, /领取央行开户体验金/);
    assert.match(hudEx.markup, /pulse-pnl-strip/);
    assert.match(hudEx.markup, /持仓均价/);
    assert.match(hudEx.markup, /浮动盈亏/);
    assert.match(hudEx.markup, /累计交割/);
    assert.match(hudEx.markup, new RegExp(`data-ex-buy="${maxBuy55}"`));
    assert.match(hudEx.markup, /最大买入/);
    assert.match(hudEx.markup, /全部清仓/);
    assert.match(hudEx.markup, /pulse-pnl-leaders/);
    assert.match(hudEx.markup, /炒汇股神/);
    assert.match(hudEx.markup, /持灯者 #0001/);
    assert.match(hudEx.markup, /慈善韭菜/);
    assert.match(hudEx.markup, /持灯者 #9999/);
    assert.match(hudEx.markup, /pulse-kline-svg/);

    // 2. Town Shop auto-exchange label when coins suffice for deficit
    pulseRt.open = false;
    snapZero.wallet.balance = 1;
    snapZero.wallet.bonusClaimed = true;
    const expectedStarCost = beadPriceToStarbrand(9);
    const expectedDeficit = Math.max(0, expectedStarCost - 1);
    const expectedNeedBeads = computeBuyBeadsCost(expectedDeficit, 10.2);

    const hudShop = buildChaosParodyHudMarkup({
      mode: "play",
      tab: "status",
      save,
      stored: null,
      storageOK: true,
      selectedDifficulty: "normal",
      preferences: { shake: true, contrast: false, ghostMode: "top" },
      muted: false,
      volume: 0.7,
      bgmVolume: 0.6,
      quality: "dream",
      graphicsBusy: false,
      reduced: false,
      nowReal: 0,
      bgmCue: { track: "theme", label: "Morning Dew" },
      toastVisible: false,
      toastText: "",
      boonChoices: null,
      gradeBanner: null,
      princessChoice: null,
      worldPulse: pulseRt,
      scene: commonScene,
      townPanel: {
        kind: "shop",
        shopId: "blacksmith",
        npcName: "黑铁匠哈根",
        title: "星徽锻炉铺",
        subtitle: "先代星铜与高耐热护符在这里重新淬火。",
        coins: 40,
        reputation: 25,
        purchasedItems: ["sivi-star-signet"],
        items: [
          {
            ...TOWN_SHOP_ITEMS.find((i) => i.id === "sivi-pommel")!,
            owned: false,
            cantAfford: false,
            effectivePrice: 9,
            priceNote: "星勋优待 -25%",
          },
        ],
      } as any,
    });
    assert.match(
      hudShop.markup,
      new RegExp(`购置 · ${expectedStarCost} ✦ 星痕（💱 补 ${expectedDeficit}✦ / -${expectedNeedBeads}珠）`),
    );
  } finally {
    setExchangeSnapshotForTesting(null);
    setWorldPulseSnapshotForTesting(null);
  }

  assert.equal(storageBehavioralDigest(), baseline);
});
