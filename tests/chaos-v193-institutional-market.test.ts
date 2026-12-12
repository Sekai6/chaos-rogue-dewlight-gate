import assert from "node:assert/strict";
import test from "node:test";
import {
  computeBuyBeadsCost,
  computeSellBeadsReceive,
  createEmptyExchangeSnapshot,
} from "../src/chaos/starbrand-exchange.ts";
import { createWorldPulseRuntime } from "../src/chaos/world-pulse.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { fresh, storageBehavioralDigest } from "../src/state.ts";

test("v1.93 动态税率窗口数学折算与向后兼容默认 8% 印花税", () => {
  // Default 8%
  assert.equal(computeBuyBeadsCost(5, 10), 54);
  assert.equal(computeSellBeadsReceive(5, 10), 46);

  // Elven privy 0% sell-tax / 10% buy-tax window
  assert.equal(computeBuyBeadsCost(5, 10, 0.1), 55);
  assert.equal(computeSellBeadsReceive(5, 10, 0), 50);

  // Lab fire sale 3% buy-tax / 9% sell-tax
  assert.equal(computeBuyBeadsCost(10, 10, 0.03), 103);
  assert.equal(computeSellBeadsReceive(10, 10, 0.09), 91);

  // Blackmarket squeeze 4% buy-tax
  assert.equal(computeBuyBeadsCost(10, 10, 0.04), 104);
});

test("v1.93 HUD 渲染 10 分钟限免税率窗口与五大机构龙虎榜成交流水", () => {
  const baseline = storageBehavioralDigest();
  const s = fresh();
  s.beadCoins = 200;

  const exSnap = createEmptyExchangeSnapshot("持灯者 #1993");
  exSnap.rate = 12.0;
  exSnap.buyTaxPct = 4;
  exSnap.sellTaxPct = 0;
  exSnap.buyRate = 12.5;
  exSnap.sellRate = 12.0;
  exSnap.wallet.balance = 15;
  exSnap.taxWindow = {
    id: "elven-tax-free-sell",
    title: "🌙 王庭内务府高价扫货窗口",
    badge: "0% 卖税",
    buyTaxPct: 4,
    sellTaxPct: 0,
    expiresAt: Date.now() + 300_000,
    note: "王女高价扫货，10 分钟内卖出星痕免印花税！",
  };
  exSnap.institutionTrades = [
    {
      id: 1,
      institutionId: "elven-privy",
      institutionName: "星穹精灵王庭内务府 · 塞蕾娜私房钱",
      badge: "🌙",
      direction: "buy",
      starAmount: 22,
      beadAmount: 264,
      rate: 12.0,
      intelId: "serena-fears-sister",
      reason: "24h 王女均怒爆表，内务府扫货并查扣王室机密！",
      createdAt: Date.now() - 30_000,
    },
    {
      id: 2,
      institutionId: "arcana-research-fund",
      institutionName: "本源大陆魔法科研联合基金",
      badge: "🧪",
      direction: "sell",
      starAmount: 14,
      beadAmount: 168,
      rate: 12.0,
      intelId: "lab-macro-report",
      reason: "宝具炸炉赔偿金到期，基金含泪抛售星痕填补窟窿。",
      createdAt: Date.now() - 630_000,
    },
  ];

  const pulseRt = createWorldPulseRuntime();
  pulseRt.open = true;
  pulseRt.tab = "exchange";
  pulseRt.exchangeQty = 5;

  const hud = buildChaosParodyHudMarkup({
    mode: "play",
    tab: "status",
    save: s,
    stored: null,
    storageOK: true,
    selectedDifficulty: "normal",
    preferences: { shake: true, contrast: false, ghostMode: "top", astralPresence: true },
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
    exchangeSnapshot: exSnap,
  });

  // Buy 5 @ 12 with 4% buyTax -> ceil(60 * 1.04) = 63
  assert.match(hud.markup, /-63 珠/);
  // Sell 5 @ 12 with 0% sellTax -> floor(60 * 1.0) = 60
  assert.match(hud.markup, /\+60 珠/);
  assert.match(hud.markup, /王庭内务府高价扫货窗口/);
  assert.match(hud.markup, /买税 4% \/ 卖税 0%/);
  assert.match(hud.markup, /机构龙虎榜成交流水/);
  assert.match(hud.markup, /星穹精灵王庭内务府/);
  assert.match(hud.markup, /本源大陆魔法科研联合基金/);
  assert.match(hud.markup, /serena-fears-sister/);
  assert.match(hud.markup, /https:\/\/edge\.metemeling\.xyz\/market/);
  assert.match(hud.markup, /独立行情大屏/);
  assert.equal(storageBehavioralDigest(), baseline);
});
