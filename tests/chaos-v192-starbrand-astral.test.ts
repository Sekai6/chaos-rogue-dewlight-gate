import assert from "node:assert/strict";
import test from "node:test";
import {
  CALAMITY_TARGETS,
  beadPriceToStarbrand,
  buildMiniSparklineSvg,
  computeBuyBeadsCost,
  computeSellBeadsReceive,
  createEmptyExchangeSnapshot,
  getIntelDynamicMultiplier,
  matchDeathCauseToCalamityTarget,
} from "../src/chaos/starbrand-exchange.ts";
import { repairAndResupplyTank, createTankModuleState } from "../src/chaos/armored-malpractice.ts";
import { purchaseTownChaosItem } from "../src/town/economy.ts";
import { createEmptyWorldPulseSnapshot, createWorldPulseRuntime } from "../src/chaos/world-pulse.ts";
import { buildChaosParodyHudMarkup } from "../src/game/hud.ts";
import { parsePreferences } from "../src/preferences.ts";
import { fresh, storageBehavioralDigest } from "../src/state.ts";

test("v1.92 星痕汇率折算、8%印花税、灾难合约匹配、K线SVG与偏好兼容性", () => {
  assert.equal(beadPriceToStarbrand(1), 1);
  assert.equal(beadPriceToStarbrand(12), 2);
  assert.equal(beadPriceToStarbrand(30), 5);
  assert.equal(computeBuyBeadsCost(5, 10), 54);
  assert.equal(computeSellBeadsReceive(5, 10), 46);

  assert.equal(matchDeathCauseToCalamityTarget("serena-can-opener", "serena-can-opener"), true);
  assert.equal(matchDeathCauseToCalamityTarget("elenora-overtier", "elenora-nuke"), true);
  assert.equal(matchDeathCauseToCalamityTarget("lord-inquisitor", "cavalry-pileup"), true);
  assert.equal(matchDeathCauseToCalamityTarget("lab-combo-macro", "lab-explosion"), true);
  assert.equal(matchDeathCauseToCalamityTarget("west-assassin", "west-assassin"), true);
  assert.equal(matchDeathCauseToCalamityTarget("west-assassin", "elenora-nuke"), false);
  assert.equal(CALAMITY_TARGETS.length, 5);

  const svg = buildMiniSparklineSvg([]);
  assert.match(svg, /<svg class="pulse-kline-svg"/);
  assert.match(svg, /<polyline/);

  assert.equal(parsePreferences(null).astralPresence, true);
  assert.equal(parsePreferences(JSON.stringify({ astralPresence: false })).astralPresence, false);
});

test("v1.92 paidExternally 向后兼容且不改动存档签名基准", () => {
  const baseline = storageBehavioralDigest();
  const s = fresh();
  s.beadCoins = 0;

  // Normal local purchase fails with 0 beads
  const localFail = purchaseTownChaosItem(s, "mist-ale");
  assert.equal(localFail.ok, false);

  // Externally paid via cloud Starbrand succeeds cleanly
  const extOk = purchaseTownChaosItem(s, "mist-ale", { paidExternally: true });
  assert.equal(extOk.ok, true);
  assert.equal(s.beadCoins, 0);

  const tankMod = createTankModuleState();
  tankMod.hullHp = 10;
  const repFail = repairAndResupplyTank(s, tankMod, 5, 12);
  assert.equal(repFail.ok, false);
  const repOk = repairAndResupplyTank(s, tankMod, 5, 12, { paidExternally: true, starCost: 2 });
  assert.equal(repOk.ok, true);
  assert.match(repOk.line, /2 ✦ 星痕/);

  assert.equal(storageBehavioralDigest(), baseline);
});

test("v1.92 HUD 渲染顶部星痕余额、星痕交易所页签、动态情报供需标签与全服灵光快讯", () => {
  const s = fresh();
  s.beadCoins = 88;
  const exSnap = createEmptyExchangeSnapshot("持灯者 #1992");
  exSnap.rate = 14.2;
  exSnap.buyRate = 15.3;
  exSnap.sellRate = 13.1;
  exSnap.avgBeads = 95;
  exSnap.wallet.balance = 17;
  exSnap.intelQuotes = {
    "morga-dossier": {
      intelId: "morga-dossier",
      mult: 0.55,
      trades2h: 5,
      status: "oversupply",
      note: "市场已卷成红海，换个 Boss 霍霍吧",
    },
    "serena-fears-sister": {
      intelId: "serena-fears-sister",
      mult: 2.0,
      trades2h: 0,
      status: "scarcity",
      note: "绝密稀缺 · 飙升 ×2.0",
    },
  };
  assert.equal(getIntelDynamicMultiplier(exSnap, "morga-dossier").mult, 0.55);
  assert.equal(getIntelDynamicMultiplier(exSnap, "serena-fears-sister").mult, 2.0);

  const pulseRt = createWorldPulseRuntime();
  pulseRt.open = true;
  pulseRt.tab = "exchange";
  createEmptyWorldPulseSnapshot();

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
    astralFlash: {
      id: "fl-1",
      kind: "elenora-nuke",
      handle: "持灯者 #7A2F",
      zone: "garden",
      text: "⚡【全服快讯】持灯者 #7A2F 刚刚在庭院把树冠炸塌了！",
      untilAt: Date.now() + 5000,
    },
    astralPeerCount: 3,
  });

  assert.match(hud.markup, /✦ <strong>17<\/strong>/);
  assert.match(hud.markup, /星痕外汇交易所/);
  assert.match(hud.markup, /1 ✦ = 14\.2 珠币/);
  assert.match(hud.markup, /单局灾难对赌期权/);
  assert.match(hud.markup, /morga-dossier/);
  assert.match(hud.markup, /chaos-astral-flash-edge/);
  assert.match(hud.markup, /刚刚在庭院把树冠炸塌了/);
});
