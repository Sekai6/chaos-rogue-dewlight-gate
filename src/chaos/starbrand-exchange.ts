import { getEdgeAuthority } from "../game/edge-authority.ts";
import { resolveEdgeEndpointBase } from "../game/edge-config.ts";

export interface StarbrandWalletState {
  handle: string;
  balance: number;
  totalBought: number;
  totalSold: number;
  totalSpent: number;
  avgCost?: number;
  realizedPnl?: number;
  bonusClaimed?: boolean;
  updatedAt: number;
}

export interface ExchangeTick {
  ts: number;
  rate: number;
  open?: number;
  high?: number;
  low?: number;
  close?: number;
  volume?: number;
  avgBeads: number;
  recentBurned: number;
  headline: string;
}

export interface PnlLeaderRow {
  handle: string;
  realizedPnl: number;
  balance: number;
}

export interface ExchangePnlLeaders {
  gurus: PnlLeaderRow[];
  donors: PnlLeaderRow[];
}

export type CapitalFundId = "sivi-bond" | "cold-arb" | "abyss-vc";

export interface FundNavPoint {
  ts: number;
  nav: number;
  returnPct: number;
}

export interface CapitalFundRow {
  fundId: CapitalFundId;
  name: string;
  badge: string;
  riskTier: string;
  riskLabel: string;
  color: string;
  nav: number;
  prevNav: number;
  totalShares: number;
  aumStars: number;
  weightPct: number;
  netFlow24h: number;
  lastReturnPct: number;
  lastReason: string;
  haltUntil: number;
  halted: boolean;
  subFeePct: number;
  redFeePct: number;
  ticks: FundNavPoint[];
  updatedAt: number;
}

export interface FundPositionRow {
  fundId: CapitalFundId;
  shares: number;
  costStars: number;
  valueStars: number;
  unrealizedPnlStars: number;
  realizedPnlStars: number;
}

export interface EntityBalanceRow {
  institutionId: string;
  name: string;
  badge: string;
  beadCash: number;
  starCash: number;
  debtStars: number;
  fundValueStars: number;
  grossAssets: number;
  equity: number;
  initialEquity: number;
  leverage: number;
  maxLeverage: number;
  riskAversion: number;
  interestPaid: number;
  liquidationCount: number;
  bailoutCount: number;
  lastStrategy: string;
  holdings: Record<string, number>;
  nearLiquidation: boolean;
  mustLiquidate: boolean;
}

export interface FundFlowEventRow {
  id: number;
  actor: string;
  actorKind: string;
  action: string;
  fromFund: string | null;
  toFund: string | null;
  starAmount: number;
  nav: number;
  reason: string;
  createdAt: number;
}

export interface CapitalFundsOverview {
  list: CapitalFundRow[];
  positions: Partial<Record<CapitalFundId, FundPositionRow>>;
  entities: EntityBalanceRow[];
  flows: FundFlowEventRow[];
  totalAumStars: number;
  borrowRatePct: number;
}

export interface IntelMarketQuote {
  intelId: string;
  mult: number;
  trades2h: number;
  status: "oversupply" | "scarcity" | "normal";
  note: string;
}

export type CalamityContractTarget =
  | "serena-can-opener"
  | "elenora-nuke"
  | "cavalry-pileup"
  | "lab-explosion"
  | "west-assassin";

export interface CalamityTargetDef {
  readonly id: CalamityContractTarget;
  readonly label: string;
  readonly emoji: string;
  readonly baseOdds: number;
  readonly deathCauses: readonly string[];
  readonly desc: string;
}

export const CALAMITY_TARGETS: readonly CalamityTargetDef[] = [
  {
    id: "serena-can-opener",
    label: "被塞蕾娜开罐 / 处刑",
    emoji: "🥫",
    baseOdds: 2.2,
    deathCauses: ["serena-can-opener", "garden-hit-team"],
    desc: "开坦克挑衅王女遭徒手掀炮塔，或在庭院被特勤连招处刑。",
  },
  {
    id: "elenora-nuke",
    label: "艾蕾诺亚超位白屏核爆",
    emoji: "💥",
    baseOdds: 2.4,
    deathCauses: ["elenora-overtier", "tank-elenora-antitank"],
    desc: "将晨星王女打进半血狂怒或开坦克对轰，触发全屏超位洗地。",
  },
  {
    id: "cavalry-pileup",
    label: "西维六骑 / 大审判官暴毙",
    emoji: "⚖",
    baseOdds: 2.5,
    deathCauses: ["cavalry-charge", "lord-inquisitor"],
    desc: "遭西维皇家重骑兵团踩踏或死于大审判官七庭终审判决。",
  },
  {
    id: "lab-explosion",
    label: "劣等宝具实验事故归天",
    emoji: "🧪",
    baseOdds: 1.9,
    deathCauses: [
      "lab-annihilation-core",
      "lab-immortality-debt",
      "lab-revive-denied",
      "lab-combo-macro",
    ],
    desc: "高危劣等宝具炸膛、时间债务或魔力失控，成为学术耗材。",
  },
  {
    id: "west-assassin",
    label: "雾隙无影客 30 连斩穿心",
    emoji: "🗡",
    baseOdds: 2.7,
    deathCauses: ["west-assassin"],
    desc: "在晨雾驿镇遭遇无影客变拍快慢刀，漏弹当场阵亡。",
  },
];

export interface CalamityContractRow {
  id: string;
  handle: string;
  target: CalamityContractTarget;
  stake: number;
  odds: number;
  potentialPayout: number;
  status: "active" | "won" | "lost" | "expired";
  createdAt: number;
  expiresAt: number;
  settledCause?: string;
}

export interface InstitutionTradeRow {
  id: number;
  institutionId: string;
  institutionName: string;
  badge: string;
  direction: "buy" | "sell";
  starAmount: number;
  beadAmount: number;
  rate: number;
  intelId?: string | null;
  reason: string;
  createdAt: number;
}

export interface ExchangeTaxWindow {
  id: string;
  title: string;
  badge: string;
  buyTaxPct: number;
  sellTaxPct: number;
  expiresAt: number;
  note: string;
}

export interface ExchangeSnapshot {
  rate: number;
  fairRate?: number;
  buyRate: number;
  sellRate: number;
  taxPct: number;
  buyTaxPct?: number;
  sellTaxPct?: number;
  taxWindow?: ExchangeTaxWindow | null;
  institutionTrades?: InstitutionTradeRow[];
  pnlLeaders?: ExchangePnlLeaders;
  funds?: CapitalFundsOverview;
  avgBeads: number;
  activeHolders: number;
  recentBurned: number;
  headline: string;
  ticks: ExchangeTick[];
  intelQuotes: Record<string, IntelMarketQuote>;
  wallet: StarbrandWalletState;
  activeContract: CalamityContractRow | null;
  targetOdds: Record<CalamityContractTarget, number>;
  updatedAt: number;
}

export const STARBRAND_TAX_RATE = 0.08;

export function beadPriceToStarbrand(beadPrice: number): number {
  return Math.max(1, Math.ceil(Math.max(1, beadPrice) / 6));
}

function clampTaxRate(taxRate?: number): number {
  if (typeof taxRate !== "number" || !Number.isFinite(taxRate)) return STARBRAND_TAX_RATE;
  return Math.max(0, Math.min(0.25, taxRate));
}

export function computeBuyBeadsCost(
  starAmount: number,
  rate: number,
  taxRate: number = STARBRAND_TAX_RATE,
): number {
  const s = Math.max(1, Math.floor(starAmount));
  const r = Math.max(4, Math.min(30, Number.isFinite(rate) ? rate : 10));
  const t = clampTaxRate(taxRate);
  return Math.max(1, Math.ceil(Math.round(s * r * (1 + t) * 1e6) / 1e6));
}

export function computeSellBeadsReceive(
  starAmount: number,
  rate: number,
  taxRate: number = STARBRAND_TAX_RATE,
): number {
  const s = Math.max(1, Math.floor(starAmount));
  const r = Math.max(4, Math.min(30, Number.isFinite(rate) ? rate : 10));
  const t = clampTaxRate(taxRate);
  return Math.max(1, Math.floor(Math.round(s * r * (1 - t) * 1e6) / 1e6));
}

export function computeMaxBuyStars(
  beads: number,
  rate: number,
  taxRate: number = STARBRAND_TAX_RATE,
): number {
  const safeBeads = Math.max(0, Math.floor(beads));
  if (safeBeads <= 0) return 0;
  for (let s = 50; s >= 1; s--) {
    if (computeBuyBeadsCost(s, rate, taxRate) <= safeBeads) return s;
  }
  return 0;
}

export function matchDeathCauseToCalamityTarget(
  cause: string | undefined | null,
  target: CalamityContractTarget,
): boolean {
  if (!cause) return false;
  const def = CALAMITY_TARGETS.find((t) => t.id === target);
  return !!def && def.deathCauses.includes(cause);
}

export function getIntelDynamicMultiplier(
  snapshot: ExchangeSnapshot | null | undefined,
  intelId: string,
): { mult: number; status: "oversupply" | "scarcity" | "normal"; note: string } {
  const q = snapshot?.intelQuotes?.[intelId];
  if (!q) {
    return { mult: 1, status: "normal", note: "平盘 · 行情稳定" };
  }
  return {
    mult: Math.max(0.55, Math.min(2.0, q.mult)),
    status: q.status,
    note: q.note,
  };
}

export function createEmptyExchangeSnapshot(handle = "持灯者 #0000"): ExchangeSnapshot {
  return {
    rate: 10,
    fairRate: 10,
    buyRate: 10.8,
    sellRate: 9.2,
    taxPct: 8,
    buyTaxPct: 8,
    sellTaxPct: 8,
    taxWindow: null,
    institutionTrades: [],
    pnlLeaders: { gurus: [], donors: [] },
    avgBeads: 60,
    activeHolders: 1,
    recentBurned: 0,
    headline: "西维央行暂未连通，显示本地参考基准汇价",
    ticks: [],
    intelQuotes: {},
    wallet: {
      handle,
      balance: 0,
      totalBought: 0,
      totalSold: 0,
      totalSpent: 0,
      avgCost: 0,
      realizedPnl: 0,
      bonusClaimed: false,
      updatedAt: 0,
    },
    activeContract: null,
    targetOdds: {
      "serena-can-opener": 2.2,
      "elenora-nuke": 2.4,
      "cavalry-pileup": 2.5,
      "lab-explosion": 1.9,
      "west-assassin": 2.7,
    },
    updatedAt: 0,
  };
}

let cachedExchangeSnapshot: ExchangeSnapshot | null = null;
let lastExchangeFetchAt = 0;

export function getExchangeSnapshot(): ExchangeSnapshot | null {
  return cachedExchangeSnapshot;
}

export function setExchangeSnapshotForTesting(snap: ExchangeSnapshot | null): void {
  cachedExchangeSnapshot = snap;
  lastExchangeFetchAt = snap ? Date.now() : 0;
}

export async function fetchExchangeQuote(
  handle: string,
  currentBeads: number,
  force = false,
): Promise<ExchangeSnapshot | null> {
  if (typeof fetch !== "function") return cachedExchangeSnapshot;
  const now = Date.now();
  if (!force && cachedExchangeSnapshot && now - lastExchangeFetchAt < 12_000) {
    return cachedExchangeSnapshot;
  }
  try {
    const base = resolveEdgeEndpointBase();
    const token = getEdgeAuthority().sessionToken;
    const headers: Record<string, string> = {};
    if (token && token !== "node-test-lease") {
      headers["X-Dewlight-Session"] = token;
    }
    const qs = new URLSearchParams({
      handle,
      beads: String(Math.max(0, Math.floor(currentBeads))),
    });
    const res = await fetch(`${base}/v1/exchange/quote?${qs.toString()}`, {
      method: "GET",
      headers,
      cache: "no-store",
    });
    if (!res.ok) return cachedExchangeSnapshot;
    const json = (await res.json()) as { ok?: boolean; exchange?: ExchangeSnapshot };
    if (json?.ok && json.exchange) {
      cachedExchangeSnapshot = json.exchange;
      lastExchangeFetchAt = now;
      return cachedExchangeSnapshot;
    }
  } catch {
    /* Graceful offline fallback */
  }
  return cachedExchangeSnapshot;
}

export async function claimNewcomerStarbrandBonus(handle: string): Promise<{
  ok: boolean;
  bonus?: number;
  error?: string;
  wallet?: StarbrandWalletState;
  snapshot?: ExchangeSnapshot;
}> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "离线测试模式或尚未完成云端校准" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/exchange/claim-bonus`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify({ handle }),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      bonus?: number;
      error?: string;
      code?: string;
      wallet?: StarbrandWalletState;
      exchange?: ExchangeSnapshot;
    } | null;
    if (json?.exchange) {
      cachedExchangeSnapshot = json.exchange;
      lastExchangeFetchAt = Date.now();
    }
    if (!res.ok || !json?.ok) {
      return { ok: false, error: json?.error || json?.code || `领取失败 (${res.status})` };
    }
    return {
      ok: true,
      bonus: json.bonus ?? 2,
      wallet: json.wallet,
      snapshot: json.exchange,
    };
  } catch {
    return { ok: false, error: "弱网波动，开户礼未送达" };
  }
}

export async function convertBeadsStarbrand(opts: {
  handle: string;
  direction: "buy" | "sell";
  starAmount: number;
  currentBeads: number;
}): Promise<{
  ok: boolean;
  error?: string;
  beadDelta?: number;
  starDelta?: number;
  appliedTaxPct?: number;
  preRate?: number;
  postRate?: number;
  priceImpact?: number;
  tradePnl?: number;
  flavorToast?: string | null;
  wallet?: StarbrandWalletState;
  snapshot?: ExchangeSnapshot;
}> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "离线测试模式或尚未完成云端校准" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/exchange/convert`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(opts),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      code?: string;
      error?: string;
      beadDelta?: number;
      starDelta?: number;
      appliedTaxPct?: number;
      preRate?: number;
      postRate?: number;
      priceImpact?: number;
      tradePnl?: number;
      flavorToast?: string | null;
      wallet?: StarbrandWalletState;
      exchange?: ExchangeSnapshot;
    } | null;
    if (json?.exchange) {
      cachedExchangeSnapshot = json.exchange;
      lastExchangeFetchAt = Date.now();
    }
    if (!res.ok || !json?.ok) {
      return {
        ok: false,
        error: json?.error || json?.code || `兑换失败 (${res.status})`,
      };
    }
    return {
      ok: true,
      beadDelta: json.beadDelta,
      starDelta: json.starDelta,
      appliedTaxPct: json.appliedTaxPct,
      preRate: json.preRate,
      postRate: json.postRate,
      priceImpact: json.priceImpact,
      tradePnl: json.tradePnl,
      flavorToast: json.flavorToast,
      wallet: json.wallet,
      snapshot: json.exchange,
    };
  } catch {
    return { ok: false, error: "弱网波动，兑换请求未送达" };
  }
}

export async function spendStarbrand(opts: {
  handle: string;
  amount: number;
  reason: string;
  itemId?: string;
}): Promise<{
  ok: boolean;
  error?: string;
  balance?: number;
  wallet?: StarbrandWalletState;
}> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "离线模式无法核销云端星痕账本" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/starbrand/spend`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(opts),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      code?: string;
      error?: string;
      balance?: number;
      wallet?: StarbrandWalletState;
    } | null;
    if (!res.ok || !json?.ok) {
      return {
        ok: false,
        error: json?.error || json?.code || `星痕不足 (${res.status})`,
        balance: json?.balance,
      };
    }
    if (json.wallet && cachedExchangeSnapshot) {
      cachedExchangeSnapshot = {
        ...cachedExchangeSnapshot,
        wallet: json.wallet,
      };
    }
    return {
      ok: true,
      balance: json.balance ?? json.wallet?.balance,
      wallet: json.wallet,
    };
  } catch {
    return { ok: false, error: "弱网波动，星痕核销未送达" };
  }
}

export async function reportIntelMarketTrade(
  handle: string,
  intelId: string,
  coinsEarned: number,
): Promise<void> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") return;
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/exchange/intel-trade`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify({ handle, intelId, coinsEarned }),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      exchange?: ExchangeSnapshot;
    } | null;
    if (res.ok && json?.exchange) {
      cachedExchangeSnapshot = json.exchange;
      lastExchangeFetchAt = Date.now();
    }
  } catch {
    /* Non-blocking intel market report */
  }
}

export async function openCalamityContract(opts: {
  handle: string;
  target: CalamityContractTarget;
  stake: number;
}): Promise<{
  ok: boolean;
  error?: string;
  contract?: CalamityContractRow;
  wallet?: StarbrandWalletState;
}> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "离线模式暂不支持签发对赌合约" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/contracts/open`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(opts),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      code?: string;
      error?: string;
      contract?: CalamityContractRow;
      wallet?: StarbrandWalletState;
    } | null;
    if (!res.ok || !json?.ok) {
      return {
        ok: false,
        error: json?.error || json?.code || `签约失败 (${res.status})`,
      };
    }
    if (cachedExchangeSnapshot) {
      cachedExchangeSnapshot = {
        ...cachedExchangeSnapshot,
        activeContract: json.contract ?? cachedExchangeSnapshot.activeContract,
        wallet: json.wallet ?? cachedExchangeSnapshot.wallet,
      };
    }
    return {
      ok: true,
      contract: json.contract,
      wallet: json.wallet,
    };
  } catch {
    return { ok: false, error: "弱网波动，合约未送达" };
  }
}

export async function settleCalamityContract(opts: {
  handle: string;
  contractId: string;
  deathCause: string;
}): Promise<{
  ok: boolean;
  won?: boolean;
  payout?: number;
  reason?: string;
  contract?: CalamityContractRow;
  wallet?: StarbrandWalletState;
}> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, reason: "offline" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/contracts/settle`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(opts),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      won?: boolean;
      payout?: number;
      reason?: string;
      contract?: CalamityContractRow;
      wallet?: StarbrandWalletState;
    } | null;
    if (!res.ok || !json?.ok) {
      return { ok: false, reason: json?.reason ?? "settle_failed" };
    }
    if (cachedExchangeSnapshot) {
      cachedExchangeSnapshot = {
        ...cachedExchangeSnapshot,
        activeContract: null,
        wallet: json.wallet ?? cachedExchangeSnapshot.wallet,
      };
    }
    return {
      ok: true,
      won: json.won,
      payout: json.payout,
      reason: json.reason,
      contract: json.contract,
      wallet: json.wallet,
    };
  } catch {
    return { ok: false, reason: "network" };
  }
}

export function previewFundRedeem(
  shares: number,
  nav: number,
  sellRate: number,
  redFee = 0.01,
): {
  grossStars: number;
  netStars: number;
  wholeStars: number;
  fracStars: number;
  beadRefund: number;
} {
  const safeShares = Math.max(0, Number(shares) || 0);
  const safeNav = Math.max(0.35, Number(nav) || 1);
  const safeSell = Math.max(1, Number(sellRate) || 9);
  const fee = Math.max(0, Math.min(0.1, Number(redFee) || 0));
  const grossStars = safeShares * safeNav;
  const netStars = Math.round(grossStars * (1 - fee) * 10000) / 10000;
  const wholeStars = Math.floor(netStars + 1e-6);
  const fracStars = Math.max(0, Math.round((netStars - wholeStars) * 10000) / 10000);
  const beadRefund = fracStars > 0.0005 ? Math.max(1, Math.round(fracStars * safeSell)) : 0;
  return {
    grossStars: Math.round(grossStars * 10000) / 10000,
    netStars,
    wholeStars,
    fracStars,
    beadRefund,
  };
}

export async function subscribeCapitalFund(opts: {
  handle: string;
  fundId: CapitalFundId;
  starAmount: number;
}): Promise<{
  ok: boolean;
  error?: string;
  sharesMinted?: number;
  feeStars?: number;
  nav?: number;
  exchange?: ExchangeSnapshot;
}> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "离线模式暂不支持基金认购（请连接边缘服务）" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/funds/subscribe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(opts),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      code?: string;
      error?: string;
      sharesMinted?: number;
      feeStars?: number;
      nav?: number;
      exchange?: ExchangeSnapshot;
    } | null;
    if (!res.ok || !json?.ok) {
      return { ok: false, error: json?.error || json?.code || `申购失败 (${res.status})` };
    }
    if (json.exchange) {
      cachedExchangeSnapshot = json.exchange;
      lastExchangeFetchAt = Date.now();
    }
    return {
      ok: true,
      sharesMinted: json.sharesMinted,
      feeStars: json.feeStars,
      nav: json.nav,
      exchange: json.exchange,
    };
  } catch {
    return { ok: false, error: "弱网波动，基金申购未送达" };
  }
}

export async function redeemCapitalFund(opts: {
  handle: string;
  fundId: CapitalFundId;
  pct: number;
}): Promise<{
  ok: boolean;
  error?: string;
  sharesBurned?: number;
  netStars?: number;
  wholeStars?: number;
  beadRefund?: number;
  realizedBeadPnl?: number;
  flavorToast?: string | null;
  exchange?: ExchangeSnapshot;
}> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "离线模式暂不支持基金赎回（请连接边缘服务）" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/funds/redeem`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(opts),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      code?: string;
      error?: string;
      sharesBurned?: number;
      netStars?: number;
      wholeStars?: number;
      beadRefund?: number;
      realizedBeadPnl?: number;
      flavorToast?: string | null;
      exchange?: ExchangeSnapshot;
    } | null;
    if (!res.ok || !json?.ok) {
      return { ok: false, error: json?.error || json?.code || `赎回失败 (${res.status})` };
    }
    if (json.exchange) {
      cachedExchangeSnapshot = json.exchange;
      lastExchangeFetchAt = Date.now();
    }
    return {
      ok: true,
      sharesBurned: json.sharesBurned,
      netStars: json.netStars,
      wholeStars: json.wholeStars,
      beadRefund: json.beadRefund,
      realizedBeadPnl: json.realizedBeadPnl,
      flavorToast: json.flavorToast,
      exchange: json.exchange,
    };
  } catch {
    return { ok: false, error: "弱网波动，基金赎回未送达" };
  }
}

export async function switchCapitalFund(opts: {
  handle: string;
  fromFundId: CapitalFundId;
  toFundId: CapitalFundId;
  pct: number;
}): Promise<{
  ok: boolean;
  error?: string;
  switchedStars?: number;
  sharesMinted?: number;
  exchange?: ExchangeSnapshot;
}> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "离线模式暂不支持一键调仓（请连接边缘服务）" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/funds/switch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(opts),
    });
    const json = (await res.json().catch(() => null)) as {
      ok?: boolean;
      code?: string;
      error?: string;
      switchedStars?: number;
      sharesMinted?: number;
      exchange?: ExchangeSnapshot;
    } | null;
    if (!res.ok || !json?.ok) {
      return { ok: false, error: json?.error || json?.code || `调仓失败 (${res.status})` };
    }
    if (json.exchange) {
      cachedExchangeSnapshot = json.exchange;
      lastExchangeFetchAt = Date.now();
    }
    return {
      ok: true,
      switchedStars: json.switchedStars,
      sharesMinted: json.sharesMinted,
      exchange: json.exchange,
    };
  } catch {
    return { ok: false, error: "弱网波动，跨基金调仓未送达" };
  }
}

export function buildFundNavMiniSvg(
  points: readonly { nav: number }[],
  strokeColor = "#6ce5ff",
): string {
  const pts = points.length >= 2 ? points.slice(-16) : [{ nav: 1 }, { nav: 1 }];
  const vals = pts.map((p) => Number(p.nav || 1));
  const minV = Math.max(0.25, Math.min(...vals) - 0.02);
  const maxV = Math.max(...vals, minV + 0.06) + 0.02;
  const span = Math.max(0.02, maxV - minV);
  const w = 160;
  const h = 34;
  const coords = vals
    .map((v, i) => {
      const x = Math.round((4 + (i / Math.max(1, vals.length - 1)) * (w - 8)) * 10) / 10;
      const y = Math.round((4 + (1 - (v - minV) / span) * (h - 8)) * 10) / 10;
      return `${x},${y}`;
    })
    .join(" ");
  return `<svg class="pulse-fund-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="基金单位净值曲线"><polyline fill="none" stroke="${strokeColor}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="${coords}"/></svg>`;
}

export function buildMiniSparklineSvg(ticks: readonly ExchangeTick[]): string {
  const pts: ExchangeTick[] =
    ticks.length >= 2
      ? ticks.slice(-16)
      : [
          { ts: 1, rate: 9.6, open: 9.3, high: 9.8, low: 9.2, close: 9.6, volume: 10, avgBeads: 58, recentBurned: 0, headline: "" },
          { ts: 2, rate: 10.4, open: 9.6, high: 10.6, low: 9.5, close: 10.4, volume: 16, avgBeads: 61, recentBurned: 20, headline: "" },
          { ts: 3, rate: 10.0, open: 10.4, high: 10.5, low: 9.8, close: 10.0, volume: 12, avgBeads: 60, recentBurned: 10, headline: "" },
        ];
  const highs = pts.map((p) => p.high ?? p.rate);
  const lows = pts.map((p) => p.low ?? p.rate);
  const minR = Math.max(4, Math.min(...lows) - 0.5);
  const maxR = Math.max(...highs, minR + 1.2) + 0.4;
  const span = Math.max(0.5, maxR - minR);
  const maxV = Math.max(1, ...pts.map((p) => Math.max(1, p.volume ?? 0)));
  const w = 260;
  const h = 58;
  const padTop = 6;
  const volH = 10;
  const chartH = h - padTop - volH - 4;
  const mapY = (val: number) =>
    Math.round((padTop + (1 - (val - minR) / span) * chartH) * 10) / 10;
  const stepX = (w - 20) / Math.max(1, pts.length - 1);
  const bodyW = Math.max(4, Math.min(10, stepX * 0.52));

  const coords: string[] = [];
  const candles: string[] = [];
  pts.forEach((p, i) => {
    const x = Math.round((10 + i * stepX) * 10) / 10;
    const c = p.close ?? p.rate;
    const o = p.open ?? c;
    const hi = Math.max(o, c, p.high ?? c);
    const lo = Math.min(o, c, p.low ?? c);
    const yO = mapY(o);
    const yC = mapY(c);
    const yH = mapY(hi);
    const yL = mapY(lo);
    coords.push(`${x},${yC}`);
    const up = c >= o;
    const col = up ? "#7ff0ae" : "#ff8d99";
    const top = Math.min(yO, yC);
    const bh = Math.max(2, Math.abs(yC - yO));
    const vh = Math.max(1, Math.round((Math.max(1, p.volume ?? 0) / maxV) * volH));
    candles.push(
      `<line x1="${x}" y1="${yH}" x2="${x}" y2="${yL}" stroke="${col}" stroke-width="1.2"/>` +
        `<rect x="${Math.round((x - bodyW / 2) * 10) / 10}" y="${top}" width="${bodyW}" height="${bh}" rx="1" fill="${col}" fill-opacity="0.88"/>` +
        `<rect x="${Math.round((x - bodyW / 2) * 10) / 10}" y="${h - 2 - vh}" width="${bodyW}" height="${vh}" fill="${col}" fill-opacity="0.24"/>`,
    );
  });
  return `<svg class="pulse-kline-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="星痕汇率近期 OHLC K线">
    <line x1="8" y1="${Math.round(padTop + chartH / 2)}" x2="${w - 8}" y2="${Math.round(padTop + chartH / 2)}" stroke="rgba(255,220,140,0.16)" stroke-dasharray="3 3"/>
    <polyline fill="none" stroke="rgba(255,216,125,0.45)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" points="${coords.join(" ")}"/>
    ${candles.join("")}
  </svg>`;
}
