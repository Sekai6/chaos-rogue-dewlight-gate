import { getEdgeAuthority } from "../game/edge-authority.ts";
import { resolveEdgeEndpointBase } from "../game/edge-config.ts";
import type { BoonId } from "../boons.ts";
import type { EpitaphZone, WorldPulseSnapshot } from "./world-pulse.ts";
import { updateCachedWorldPulseSnapshot } from "./world-pulse.ts";
import type { InferiorRelicId } from "./experimental-malpractice.ts";
import type {
  ChronicleEntry,
  FactionSandboxState,
  GhostLeaderSummary,
} from "./phantom-chronicles.ts";

export type DailyMutatorId =
  | "low-grav-macro"
  | "valentin-gold-rush"
  | "serena-short-fuse"
  | "blackmarket-fire-sale"
  | "airforce-overtime"
  | "parry-feast"
  | "cavalry-rush-hour"
  | "scib-audit-day"
  | "tank-fuel-subsidy"
  | "chaos-calm-trap";

export type HolidayOverrideMode = "auto" | "force_on" | "force_off";

export interface DailyMutatorDef {
  readonly id: DailyMutatorId;
  readonly badge: string;
  readonly title: string;
  readonly buffText: string;
  readonly curseText: string;
  readonly broadcast: string;
}

export const DAILY_MUTATORS: readonly DailyMutatorDef[] = [
  {
    id: "low-grav-macro",
    badge: "🪐",
    title: "低重力折光连招日",
    buffText: "重力 ×0.85，滞空更飘逸，连击衔接手感大幅延长",
    curseText: "12 号劣等无限连宏核心故障/开源泄密概率 ×2.0",
    broadcast: "「今日重力系数被科研部调松了一圈，顺便建议把宝具热点设个密码。」",
  },
  {
    id: "valentin-gold-rush",
    badge: "💰",
    title: "执政官撒币大酬宾",
    buffText: "殴打北境执政官瓦伦丁掉落双倍珠币（×2）",
    curseText: "瓦伦丁耐揍度提升至 ×3，府邸应急预算全塞进护甲里了",
    broadcast: "「大审判官紧急提醒：殴打执政官属于公诉重罪，除非掉落确实太多。」",
  },
  {
    id: "serena-short-fuse",
    badge: "🌙",
    title: "王女殿下高气压日",
    buffText: "行礼 / 挑衅及王室情报估值额外提升 +35%",
    curseText: "塞蕾娜不悦度增速 ×1.5，看你不顺眼时翻脸极快",
    broadcast: "「今日月相不太温和，建议见面先按 H 行礼再开口。」",
  },
  {
    id: "blackmarket-fire-sale",
    badge: "🏷",
    title: "黑市清仓大甩卖",
    buffText: "晨雾驿镇商店与酒馆黑啤统一 7 折",
    curseText: "所有劣等宝具起步不稳定度额外 +15%",
    broadcast: "「黑市清仓！保修期依旧截至按下激活键前一微秒。」",
  },
  {
    id: "airforce-overtime",
    badge: "🛸",
    title: "星露领空域宵禁日",
    buffText: "击落 / 击败空突士兵额外掉落 +6 珠币战利品",
    curseText: "四星通缉浮空艇索降与红温洗地节奏显著加快",
    broadcast: "「星露领空军宣布今日全天候低空巡逻，请勿携带无照坦克抬头。」",
  },
  {
    id: "parry-feast",
    badge: "⚔",
    title: "极限弹反狂欢日",
    buffText: "精准弹反判定窗口 +20%，弹反回能手感更宽裕",
    curseText: "弹反失误或裸吃重击额外多掉 1 点生命（高风险高回报）",
    broadcast: "「今天要么零伤全弹帅爆全场，要么直接领一张往返冥界的单程票。」",
  },
  {
    id: "cavalry-rush-hour",
    badge: "🐎",
    title: "皇家铁蹄早高峰",
    buffText: "触发皇家六骑连锁坠马与司法讨债获双倍赏金",
    curseText: "皇家重骑兵编队冲锋移速提升 +22%",
    broadcast: "「晨雾驿镇交通局提醒：今日早高峰主干道六骑并排行驶，请勿横穿。」",
  },
  {
    id: "scib-audit-day",
    badge: "🕵",
    title: "SCIB 年终双倍审计日",
    buffText: "提交给 SCIB 或精灵王庭的情报报价 +30%",
    curseText: "提交虚假情报被当场拆穿时的审计罚款 ×2",
    broadcast: "「SCIB 今日加派三名审计员，真诚祝愿各位双重间谍账目对得上。」",
  },
  {
    id: "tank-fuel-subsidy",
    badge: "🚜",
    title: "极渊装甲燃油补贴日",
    buffText: "MBT-99M 主炮装填提速 25%，开炮节奏起飞",
    curseText: "塞蕾娜对装甲违章的徒手开罐抓获概率额外上调",
    broadcast: "「极渊重工发放今日柴油补贴！炮塔是否还在车体上不在理赔范围内。」",
  },
  {
    id: "chaos-calm-trap",
    badge: "🧪",
    title: "双槽超载共振陷阱日",
    buffText: "宝具基础威力额外 +10%（科研伦理委员会全力支持）",
    curseText: "跨宝具共振事故触发率 ×2，全图随时进入失控实验状态",
    broadcast: "「实验室宣称今日一切处于受控范围——他们通常在爆炸前这么说。」",
  },
];

export interface CloudLiveOpsConfig {
  cstDate: string;
  mutatorId: DailyMutatorId | null;
  mutatorSource: "auto" | "kv" | "off";
  holidays: {
    christmas: HolidayOverrideMode;
    aprilFools: HolidayOverrideMode;
    halloween: HolidayOverrideMode;
  };
  goalBoosts?: Record<string, number>;
  motd?: string | null;
}

export interface EdgeGeoMeta {
  country: string;
  timezone: string;
  localHour: number;
  isLateNight: boolean;
}

export interface GlobalGoalProgress {
  id: "justice-resistance" | "financial-crisis" | "opensource-calamity";
  title: string;
  current: number;
  target: number;
  pct: number;
  active: boolean;
  rewardText: string;
}

export interface DeathHotspotRow {
  zone: EpitaphZone;
  bucketX: number;
  count: number;
  topCause: string;
}

export interface GlobalDynamicTaunt {
  speaker: "serena" | "scib";
  title: string;
  line: string;
  topCause?: string;
  topRelic?: string;
}

export interface RegionTelemetryRow {
  country: string;
  players: number;
  actions: number;
  parryRate: number;
  canOpeners: number;
  topRelic: string;
}

export interface CloudWorldState {
  dynamicTaunt: GlobalDynamicTaunt | null;
  goals: GlobalGoalProgress[];
  hotspots: DeathHotspotRow[];
  snitchesByHandle: Record<string, number>;
  regions: RegionTelemetryRow[];
  liveOps: CloudLiveOpsConfig | null;
  factions?: FactionSandboxState;
  chronicles?: ChronicleEntry[];
  ghostLeaders?: GhostLeaderSummary[];
}

export interface RunShareSnapshot {
  code: string;
  handle: string;
  mutatorId: DailyMutatorId | null;
  relics: InferiorRelicId[];
  boons: BoonId[];
  maxComboChains: number;
  maxKillStreak: number;
  achievementsCount: number;
  clearedBosses: number;
  createdAt: number;
}

export function getCstDateString(nowMs: number = Date.now()): string {
  const d = new Date(Number(nowMs) + 8 * 3600 * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function pickDailyMutatorForCstDate(dateStr: string): DailyMutatorDef {
  let h = 0x811c9dc5;
  for (let i = 0; i < dateStr.length; i += 1) {
    h ^= dateStr.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const idx = (h >>> 0) % DAILY_MUTATORS.length;
  return DAILY_MUTATORS[idx]!;
}

export function getDailyMutatorById(
  id: string | null | undefined,
): DailyMutatorDef | null {
  if (!id) return null;
  return DAILY_MUTATORS.find((m) => m.id === id) ?? null;
}

export function resolveActiveDailyMutator(
  liveOps?: CloudLiveOpsConfig | null,
  nowMs: number = Date.now(),
): {
  mutator: DailyMutatorDef | null;
  source: "auto" | "kv" | "off";
  dateStr: string;
} {
  const dateStr = liveOps?.cstDate || getCstDateString(nowMs);
  if (liveOps?.mutatorSource === "off") {
    return { mutator: null, source: "off", dateStr };
  }
  if (liveOps?.mutatorId) {
    const found = getDailyMutatorById(liveOps.mutatorId);
    if (found) {
      return {
        mutator: found,
        source: liveOps.mutatorSource === "kv" ? "kv" : "auto",
        dateStr,
      };
    }
  }
  return {
    mutator: pickDailyMutatorForCstDate(dateStr),
    source: "auto",
    dateStr,
  };
}

export interface MutatorModifiers {
  gravityMult: number;
  parryWindowMult: number;
  serenaDispleasureMult: number;
  shopDiscountMult: number;
  intelPriceMult: number;
  fakeIntelFineMult: number;
  relicAccidentMult: number;
  relicResonanceMult: number;
  relicPowerBonus: number;
  relicBaseInstabilityBonus: number;
  tankReloadMult: number;
  canOpenerBonus: number;
  valentinHpMult: number;
  valentinCoinMult: number;
  cavalrySpeedMult: number;
  airforceBonusCoins: number;
  extraDamageOnMiss: number;
  macroLeakMult: number;
}

export function computeMutatorModifiers(
  mutatorId: DailyMutatorId | null | undefined,
): MutatorModifiers {
  const m: MutatorModifiers = {
    gravityMult: 1,
    parryWindowMult: 1,
    serenaDispleasureMult: 1,
    shopDiscountMult: 1,
    intelPriceMult: 1,
    fakeIntelFineMult: 1,
    relicAccidentMult: 1,
    relicResonanceMult: 1,
    relicPowerBonus: 0,
    relicBaseInstabilityBonus: 0,
    tankReloadMult: 1,
    canOpenerBonus: 0,
    valentinHpMult: 1,
    valentinCoinMult: 1,
    cavalrySpeedMult: 1,
    airforceBonusCoins: 0,
    extraDamageOnMiss: 0,
    macroLeakMult: 1,
  };
  switch (mutatorId) {
    case "low-grav-macro":
      m.gravityMult = 0.85;
      m.relicAccidentMult = 2;
      m.macroLeakMult = 2;
      break;
    case "valentin-gold-rush":
      m.valentinHpMult = 3;
      m.valentinCoinMult = 2;
      break;
    case "serena-short-fuse":
      m.serenaDispleasureMult = 1.5;
      m.intelPriceMult = 1.35;
      break;
    case "blackmarket-fire-sale":
      m.shopDiscountMult = 0.7;
      m.relicBaseInstabilityBonus = 15;
      break;
    case "airforce-overtime":
      m.airforceBonusCoins = 6;
      break;
    case "parry-feast":
      m.parryWindowMult = 1.2;
      m.extraDamageOnMiss = 1;
      break;
    case "cavalry-rush-hour":
      m.cavalrySpeedMult = 1.22;
      break;
    case "scib-audit-day":
      m.intelPriceMult = 1.3;
      m.fakeIntelFineMult = 2;
      break;
    case "tank-fuel-subsidy":
      m.tankReloadMult = 0.75;
      m.canOpenerBonus = 0.15;
      break;
    case "chaos-calm-trap":
      m.relicPowerBonus = 0.1;
      m.relicResonanceMult = 2;
      break;
  }
  return m;
}

export function buildLateNightRoast(
  localHour: number,
  speaker: "serena" | "tavern",
): { title: string; line: string } {
  const hh = String(Math.max(0, Math.min(23, Math.floor(localHour)))).padStart(
    2,
    "0",
  );
  if (speaker === "tavern") {
    return {
      title: `🍺 酒馆深夜劝睡（当地时间 ${hh}:xx）`,
      line: `「凌晨 ${hh} 点还握着晨露剑在门口晃悠？酒馆最后一个橡木桶都收起来了，黑啤明天喝，早点睡吧！」`,
    };
  }
  return {
    title: `🌙 王女深夜月镜查房（当地时间 ${hh}:xx）`,
    line: `「都凌晨 ${hh} 点了还不去睡觉？本殿下连夜间监控费都不想跟你算了——快滚去休息，小东西！」`,
  };
}

const REGION_NAME_MAP: Readonly<Record<string, string>> = {
  CN: "中国大陆",
  HK: "中国香港",
  MO: "中国澳门",
  TW: "中国台湾",
  US: "美国",
  JP: "日本",
  KR: "韩国",
  SG: "新加坡",
  GB: "英国",
  DE: "德国",
  FR: "法国",
  CA: "加拿大",
  AU: "澳大利亚",
  RU: "俄罗斯",
  XX: "神秘虚空域",
};

export function formatRegionLabel(countryCode: string): string {
  const code = String(countryCode || "XX")
    .trim()
    .toUpperCase();
  const label = REGION_NAME_MAP[code];
  return label ? `${label} (${code})` : code;
}

export async function snitchTopOutlaw(
  targetHandle: string,
  reporterHandle: string,
): Promise<{ ok: boolean; duplicate?: boolean; count?: number; error?: string }> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "需要联机校准会话" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/bounty/snitch`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify({ targetHandle, reporterHandle }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      duplicate?: boolean;
      count?: number;
      code?: string;
      pulse?: WorldPulseSnapshot;
    };
    if (json?.ok && json.pulse) {
      updateCachedWorldPulseSnapshot(json.pulse);
    }
    return {
      ok: !!res.ok && !!json?.ok,
      duplicate: !!json?.duplicate,
      count: Number(json?.count ?? 0),
      error: res.ok ? undefined : json?.code || `HTTP ${res.status}`,
    };
  } catch {
    return { ok: false, error: "网络波动，举报提交失败" };
  }
}

export async function createCloudTransferCode(
  saveJson: string,
  handle: string,
): Promise<{ ok: boolean; code?: string; expiresAt?: number; error?: string }> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "需要联机校准会话" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/transfer/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify({ saveJson, handle }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      code?: string;
      expiresAt?: number;
      codeErr?: string;
    };
    if (!res.ok || !json?.ok || !json.code) {
      return { ok: false, error: json?.codeErr || `HTTP ${res.status}` };
    }
    return { ok: true, code: json.code, expiresAt: json.expiresAt };
  } catch {
    return { ok: false, error: "云端引继服务暂时不可用" };
  }
}

export async function claimCloudTransferCode(code: string): Promise<{
  ok: boolean;
  handle?: string;
  saveJson?: string;
  error?: string;
}> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "需要联机校准会话" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/transfer/claim`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify({ code: code.trim().toUpperCase() }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      handle?: string;
      saveJson?: string;
      code?: string;
    };
    if (!res.ok || !json?.ok || !json.saveJson) {
      return {
        ok: false,
        error:
          json?.code === "TRANSFER_NOT_FOUND"
            ? "引继码不存在或已超过 7 天有效期"
            : json?.code || `HTTP ${res.status}`,
      };
    }
    return { ok: true, handle: json.handle, saveJson: json.saveJson };
  } catch {
    return { ok: false, error: "拉取云存档失败" };
  }
}

export async function createRunShareCode(
  snapshot: Omit<RunShareSnapshot, "code" | "createdAt">,
): Promise<{ ok: boolean; code?: string; error?: string }> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, error: "需要联机校准会话" };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/share/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(snapshot),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      code?: string;
      codeErr?: string;
    };
    if (!res.ok || !json?.ok || !json.code) {
      return { ok: false, error: json?.codeErr || `HTTP ${res.status}` };
    }
    return { ok: true, code: json.code };
  } catch {
    return { ok: false, error: "战报分享码生成失败" };
  }
}

export async function fetchRunShareCode(code: string): Promise<{
  ok: boolean;
  share?: RunShareSnapshot;
  error?: string;
}> {
  if (typeof fetch !== "function") {
    return { ok: false, error: "离线状态无法读取战报码" };
  }
  try {
    const norm = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!norm) return { ok: false, error: "请输入 6 位战报分享码" };
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/share/${encodeURIComponent(norm)}`, {
      method: "GET",
      cache: "no-store",
    });
    const json = (await res.json()) as {
      ok?: boolean;
      share?: RunShareSnapshot;
      code?: string;
    };
    if (!res.ok || !json?.ok || !json.share) {
      return {
        ok: false,
        error:
          res.status === 404 ? "战报分享码不存在" : json?.code || `HTTP ${res.status}`,
      };
    }
    return { ok: true, share: json.share };
  } catch {
    return { ok: false, error: "拉取战报失败" };
  }
}
