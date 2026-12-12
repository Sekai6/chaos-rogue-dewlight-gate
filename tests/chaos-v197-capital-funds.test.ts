import assert from "node:assert/strict";
import test from "node:test";
import {
  buildFundNavMiniSvg,
  createEmptyExchangeSnapshot,
  previewFundRedeem,
  setExchangeSnapshotForTesting,
} from "../src/chaos/starbrand-exchange.ts";
import {
  createEmptyWorldPulseSnapshot,
  createWorldPulseRuntime,
  setWorldPulseSnapshotForTesting,
} from "../src/chaos/world-pulse.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh, storageBehavioralDigest } from "../src/state.ts";

test("v1.97 基金高精度赎回整星痕 + 零头折算珠币双清数学", () => {
  const res = previewFundRedeem(2.35, 1.08, 9.5, 0.01);
  // gross = 2.538, net = 2.5126, whole = 2, frac = 0.5126 -> beadRefund = round(0.5126 * 9.5) = 5
  assert.equal(res.wholeStars, 2);
  assert.equal(res.beadRefund, 5);
  assert.ok(res.netStars > 2.51 && res.netStars < 2.52);

  const exact = previewFundRedeem(2, 1.0, 9.5, 0);
  assert.equal(exact.wholeStars, 2);
  assert.equal(exact.beadRefund, 0);
});

test("v1.97 基金净值迷你曲线 SVG 与 HUD 渲染三大基金 / 熔断逃生 / 一键调仓 / 五大实体强平雷达", () => {
  const baseline = storageBehavioralDigest();
  setWorldPulseSnapshotForTesting(createEmptyWorldPulseSnapshot());

  try {
    const svg = buildFundNavMiniSvg([{ nav: 0.98 }, { nav: 1.04 }, { nav: 1.09 }], "#ff8d99");
    assert.match(svg, /class="pulse-fund-svg"/);
    assert.match(svg, /#ff8d99/);

    const snap = createEmptyExchangeSnapshot("持灯者 #1997");
    snap.rate = 10.0;
    snap.sellRate = 9.2;
    snap.wallet.balance = 8;
    snap.funds = {
      totalAumStars: 340,
      borrowRatePct: 0.31,
      list: [
        {
          fundId: "sivi-bond",
          name: "西维主权债券与印花税信托",
          badge: "🛡",
          riskTier: "low",
          riskLabel: "低波避险",
          color: "#6ce5ff",
          nav: 1.045,
          prevNav: 1.03,
          totalShares: 135,
          aumStars: 141.08,
          weightPct: 41.5,
          netFlow24h: 12,
          lastReturnPct: 1.46,
          lastReason: "印花税分红入池",
          haltUntil: 0,
          halted: false,
          subFeePct: 0.5,
          redFeePct: 0.5,
          ticks: [{ ts: 1, nav: 1.0, returnPct: 0 }, { ts: 2, nav: 1.045, returnPct: 1.46 }],
          updatedAt: 2,
        },
        {
          fundId: "cold-arb",
          name: "SCIB × 星穹冷战情报量化对冲",
          badge: "🛰",
          riskTier: "medium",
          riskLabel: "中波宏观",
          color: "#ffd97d",
          nav: 1.12,
          prevNav: 1.08,
          totalShares: 98,
          aumStars: 109.76,
          weightPct: 32.3,
          netFlow24h: 5,
          lastReturnPct: 3.7,
          lastReason: "稀缺情报贡献 Alpha",
          haltUntil: 0,
          halted: false,
          subFeePct: 1.0,
          redFeePct: 1.0,
          ticks: [{ ts: 1, nav: 1.08, returnPct: 0 }, { ts: 2, nav: 1.12, returnPct: 3.7 }],
          updatedAt: 2,
        },
        {
          fundId: "abyss-vc",
          name: "极渊军工科研与灾难再保险风投",
          badge: "☢",
          riskTier: "high",
          riskLabel: "高危杠杆",
          color: "#ff8d99",
          nav: 0.81,
          prevNav: 0.91,
          totalShares: 110,
          aumStars: 89.1,
          weightPct: 26.2,
          netFlow24h: -18,
          lastReturnPct: -10.99,
          lastReason: "灾难对赌赔付触发熔断",
          haltUntil: Date.now() + 600_000,
          halted: true,
          subFeePct: 1.5,
          redFeePct: 2.0,
          ticks: [{ ts: 1, nav: 0.91, returnPct: 0 }, { ts: 2, nav: 0.81, returnPct: -10.99 }],
          updatedAt: 2,
        },
      ],
      positions: {
        "abyss-vc": {
          fundId: "abyss-vc",
          shares: 3.2,
          costStars: 3.0,
          valueStars: 2.59,
          unrealizedPnlStars: -0.41,
          realizedPnlStars: 0,
        },
      },
      entities: [
        {
          institutionId: "arcana-research-fund",
          name: "本源大陆魔法科研联合基金",
          badge: "🧪",
          beadCash: 320,
          starCash: 18,
          debtStars: 115,
          fundValueStars: 140,
          grossAssets: 190,
          equity: 75,
          initialEquity: 210,
          leverage: 2.38,
          maxLeverage: 2.4,
          riskAversion: 0.55,
          interestPaid: 2.4,
          liquidationCount: 1,
          bailoutCount: 0,
          lastStrategy: "🚨 遭黑市暗庄盯上高杠杆猎杀",
          holdings: { "abyss-vc": 110 },
          nearLiquidation: true,
          mustLiquidate: false,
        },
      ],
      flows: [
        {
          id: 1,
          actor: "🎲 晨雾黑市暗庄",
          actorKind: "institution",
          action: "redeem",
          fromFund: "abyss-vc",
          toFund: null,
          starAmount: 14,
          nav: 0.81,
          reason: "🎯 猎杀预警！逼空强平",
          createdAt: 1000,
        },
      ],
    };
    setExchangeSnapshotForTesting(snap);

    const pulseRt = createWorldPulseRuntime();
    pulseRt.open = true;
    pulseRt.tab = "exchange";
    const s = fresh();
    s.beadCoins = 90;

    const { markup } = buildChaosParodyHudMarkup({
      mode: "play",
      tab: "status",
      save: s,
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
      scene: {
        started: true,
        clock: 5,
        healAt: -10,
        pickupAt: -10,
        pickupCount: 0,
        x: 0,
        y: 0,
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
        arena: false,
        inEncounter: false,
        bosses: [],
        bossTrailPct: () => 0,
        princess: null,
        princessTrailPct: 0,
        encounterStatus: [],
        encounterCleared: new Set(),
        enemies: [],
        killStreak: 0,
        lastKillAt: -10,
        guideEnabled: false,
        training: false,
        skillSlots: [],
      } as any,
    });

    assert.match(markup, /pulse-capital-bar/);
    assert.match(markup, /pulse-funds-grid/);
    assert.match(markup, /西维主权债券与印花税信托/);
    assert.match(markup, /极渊军工科研与灾难再保险风投/);
    assert.match(markup, /pulse-fund-halted/);
    assert.match(markup, /data-fund-sub="sivi-bond:1"/);
    // Halted abyss-vc keeps subscribe disabled while allowing redeem escape & one-click switch!
    assert.match(markup, /data-fund-sub="abyss-vc:1" type="button" disabled/);
    assert.match(markup, /data-fund-redeem="abyss-vc:100" type="button"\s*>全赎 \(2✦\+5◈\)/);
    assert.match(markup, /data-fund-switch="abyss-vc:sivi-bond:100"/);
    assert.match(markup, /pulse-entities-grid/);
    assert.match(markup, /is-danger/);
    assert.match(markup, /🚨 濒临强平 2\.38(&times;|×)/);
  } finally {
    setExchangeSnapshotForTesting(null);
    setWorldPulseSnapshotForTesting(null);
  }

  assert.equal(storageBehavioralDigest(), baseline);
});
