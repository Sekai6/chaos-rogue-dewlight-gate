import { resolveEdgeEndpointBase } from "../game/edge-config.ts";
import { getEdgeAuthority } from "../game/edge-authority.ts";
import type { Save } from "../state.ts";
import type {
  CloudWorldState,
  RunShareSnapshot,
} from "./cloud-malpractice.ts";
import type { DeathCauseKind } from "./overtier-chaos.ts";
import { ensureChaosSave } from "./pm-madness.ts";

export type EpitaphZone = "garden" | "town" | "manor" | "outland";

export const EPITAPH_TEMPLATES: readonly string[] = [
  "前方注意 {S}，切忌 {A}",
  "刚刚在此被 {S} {A}",
  "给后来者的忠告：见到 {S} 请立刻 {A}",
  "实测报告：{S} 配合 {A} 必出奇迹",
  "求救！{S} 正在追着我 {A}",
  "西维律法提醒：对 {S} 严禁 {A}",
  "科研伦理免责：我在 {S} 面前尝试 {A}",
  "别信说明书！{S} 根本挡不住 {A}",
];

export const EPITAPH_SUBJECTS: readonly string[] = [
  "瓦伦丁",
  "塞蕾娜殿下",
  "艾蕾诺亚",
  "大审判官",
  "皇家六骑",
  "星露浮空艇",
  "微型星穹核心",
  "无影客三十连",
  "SCIB 便衣",
  "酒馆老板",
  "因果超越靴",
  "露珠高利贷",
  "莫尔加",
  "精灵特勤",
];

export const EPITAPH_ACTIONS: readonly string[] = [
  "徒手挥剑",
  "按 G 挑衅",
  "乱按超载开关",
  "连弹两骑翻车",
  "甩锅给塞蕾娜",
  "同时卖情报给两国",
  "按 X 赌不死灵药",
  "掀飞炮塔",
  "屈膝行吻手礼",
  "拒交罚款",
  "强行领用高危样品",
  "忘踩刹车",
  "硬接超位核爆",
  "再按一次试试",
];

export const DEATH_CAUSE_LABELS: Readonly<Record<DeathCauseKind, string>> = {
  "elenora-overtier": "艾蕾诺亚超位白屏核爆",
  "elf-crossborder": "精灵军团跨界执法剁碎",
  "secret-service": "王庭特勤变装暗杀",
  "royal-cavalry": "西维讨债重骑冲撞",
  "serena-grudge": "塞蕾娜恶意定身看死",
  "garden-hit-team": "花园外勤银网处决",
  "royal-etiquette-refusal": "拒行吻手礼被王女处刑",
  "lab-watch-debt": "劣等怀表时间债务",
  "lab-boots-crash": "因果超越靴失控撞墙",
  "lab-annihilation-core": "微型星穹核心自爆",
  "lab-immortality-debt": "不完全不死灵药到期",
  "lab-gravity-fault": "重力反转高空摔死",
  "lab-crown-auth": "非法僭越冠冕审讯",
  "lab-resonance-catastrophe": "跨宝具魔力共振灾难",
  "lab-revive-denied": "复活许可证技术原因拒批",
  "lab-combo-macro": "开源零CD连招宏反噬",
  "tank-apfsds-pinned": "125mm APFSDS 钢针穿身",
  "tank-heat-vaporized": "125mm HEAT-FS 聚能炸飞",
  "tank-ammo-cookoff": "坦克弹药架殉爆上天",
  "tank-elenora-antitank": "艾蕾诺亚超位反坦克星爆",
  "tank-run-over": "五十吨主战履带碾压",
  "tank-can-opener-refusal": "坦克被王女徒手开罐处刑",
  "inq-royal-cavalry": "西维皇家六骑踩成煎饼",
  "inq-final-verdict": "大审判官终审判决斩杀",
  "inq-contempt-of-court": "当庭殴打审判官六庭极刑",
  "airforce-trooper": "星露空突小队索降围剿",
  "airforce-mana-barrage": "杀红眼浮空艇魔力炮洗地",
  "west-assassin": "雾隙无影客三十连穿身",
  boss: "庭院守关者强杀",
  morga: "烬渊铸主 · 莫尔加烤熟",
  "town-guard": "西维镇卫兵围剿",
  hazard: "庭院尖刺与魔能陷阱",
  generic: "未知大病原因暴毙",
};

export interface WorldPulseSummary {
  totalDeaths: number;
  avgSerenaDispleasure: number;
  sampleCount: number;
  totalCanOpeners: number;
  totalTrafficPileups: number;
  totalDebtLogged: number;
  avgLabRating: number;
  labSurveyCount: number;
}

export interface WorldDeathStatRow {
  cause: DeathCauseKind;
  count: number;
  pct: number;
}

export interface WorldLeaderboardRow {
  rank: number;
  handle: string;
  score: number;
  meta: string;
  suspect?: boolean;
  snitchCount?: number;
}

export interface WorldEpitaphRow {
  id: number;
  handle: string;
  zone: EpitaphZone;
  x: number;
  templateId: number;
  subjectId: number;
  actionId: number;
  mourns: number;
  isSeed: boolean;
  createdAt: number;
}

export interface WorldHeadlineState {
  id: "calm" | "serena-boil" | "cold-war-spike" | "tank-stampede";
  title: string;
  serenaBroadcast: string;
  intelBonusPct: number;
  bountyBonusPct: number;
}

export interface WorldTelemetrySnapshot {
  totalPlayers: number;
  totalBatches: number;
  totalPlaySec: number;
  counters: Record<string, number>;
  relicUses: Array<{ id: string; count: number }>;
  bossKills: Array<{ id: string; count: number }>;
  zoneSec: Array<{ zone: string; sec: number }>;
  achievements: Record<string, { count: number; pct: number }>;
  records: {
    maxComboChains: number;
    maxKillStreak: number;
  };
}

export interface WorldPulseSnapshot {
  updatedAt: number;
  summary: WorldPulseSummary;
  deathDistribution: WorldDeathStatRow[];
  leaderboards: {
    outlaws: WorldLeaderboardRow[];
    objectors: WorldLeaderboardRow[];
    assassins: WorldLeaderboardRow[];
  };
  epitaphs: WorldEpitaphRow[];
  headline: WorldHeadlineState;
  telemetry?: WorldTelemetrySnapshot;
  cloudState?: CloudWorldState;
}

export interface WorldPulseRuntime {
  open: boolean;
  tab:
    | "overview"
    | "exchange"
    | "sandbox"
    | "telemetry"
    | "achievements"
    | "cloud"
    | "deaths"
    | "ranks"
    | "epitaphs";
  loading: boolean;
  lastFetchedAt: number;
  composerTemplateId: number;
  composerSubjectId: number;
  composerActionId: number;
  deathEpitaphPosted: boolean;
  mournedIds: Record<number, true>;
  statusNote: string | null;
  transferCodeOut?: string | null;
  transferExpiresAt?: number | null;
  transferInput?: string;
  shareCodeOut?: string | null;
  shareInput?: string;
  loadedShare?: RunShareSnapshot | null;
  cloudMessage?: string | null;
  aiRoastText?: string | null;
  aiRoastSource?: string | null;
  aiRoastLoading?: boolean;
  cardTheme?: "wanted" | "cyber";
  exchangeQty?: number;
  exchangeMessage?: string | null;
  contractTarget?: string;
  contractStake?: number;
}

const DEFAULT_HEADLINE: WorldHeadlineState = {
  id: "calm",
  title: "🌙 本源大陆实时监测中 · 等待今日第一位法外狂徒",
  serenaBroadcast: "「暂且风平浪静？小东西们今天安分得出奇呀。」",
  intelBonusPct: 0,
  bountyBonusPct: 0,
};

let cachedSnapshot: WorldPulseSnapshot | null = null;
let lastReportAt = 0;

export function createEmptyWorldPulseSnapshot(): WorldPulseSnapshot {
  return {
    updatedAt: 0,
    summary: {
      totalDeaths: 0,
      avgSerenaDispleasure: 0,
      sampleCount: 0,
      totalCanOpeners: 0,
      totalTrafficPileups: 0,
      totalDebtLogged: 0,
      avgLabRating: 0,
      labSurveyCount: 0,
    },
    deathDistribution: [],
    leaderboards: {
      outlaws: [],
      objectors: [],
      assassins: [],
    },
    epitaphs: [],
    headline: DEFAULT_HEADLINE,
    telemetry: {
      totalPlayers: 0,
      totalBatches: 0,
      totalPlaySec: 0,
      counters: {},
      relicUses: [],
      bossKills: [],
      zoneSec: [],
      achievements: {},
      records: { maxComboChains: 0, maxKillStreak: 0 },
    },
    cloudState: {
      dynamicTaunt: null,
      goals: [
        {
          id: "justice-resistance",
          title: "⚖ 全服司法抗争槽",
          current: 0,
          target: 15,
          pct: 0,
          active: false,
          rewardText: "全服触发「混沌顺风」：悬赏报酬 +15% · 微幅光能回复",
        },
        {
          id: "financial-crisis",
          title: "💸 皇家金融危机槽",
          current: 0,
          target: 200,
          pct: 0,
          active: false,
          rewardText: "黑市开启「金融戒严」8 折清仓 · 高利贷全服广播",
        },
        {
          id: "opensource-calamity",
          title: "📡 开源连招浩劫槽",
          current: 0,
          target: 10,
          pct: 0,
          active: false,
          rewardText: "科研伦理委员会播报 · 宝具实验额外加倍乐子",
        },
      ],
      hotspots: [],
      snitchesByHandle: {},
      regions: [],
      liveOps: null,
      factions: {
        siviScore: 10,
        elvenScore: 10,
        siviPct: 50,
        elvenPct: 50,
        dominant: "balanced",
        tension: 15,
        updatedAt: 0,
      },
      chronicles: [],
      ghostLeaders: [],
    },
  };
}

export function createWorldPulseRuntime(): WorldPulseRuntime {
  return {
    open: false,
    tab: "overview",
    loading: false,
    lastFetchedAt: 0,
    composerTemplateId: 0,
    composerSubjectId: 0,
    composerActionId: 0,
    deathEpitaphPosted: false,
    mournedIds: {},
    statusNote: null,
    transferCodeOut: null,
    transferExpiresAt: null,
    transferInput: "",
    shareCodeOut: null,
    shareInput: "",
    loadedShare: null,
    cloudMessage: null,
    aiRoastText: null,
    aiRoastSource: null,
    aiRoastLoading: false,
    cardTheme: "wanted",
    exchangeQty: 5,
    exchangeMessage: null,
    contractTarget: "serena-can-opener",
    contractStake: 2,
  };
}

export function getWorldPulseSnapshot(): WorldPulseSnapshot {
  return cachedSnapshot ?? createEmptyWorldPulseSnapshot();
}

export function setWorldPulseSnapshotForTesting(
  snap: WorldPulseSnapshot | null,
): void {
  cachedSnapshot = snap;
}

export function updateCachedWorldPulseSnapshot(snap: WorldPulseSnapshot): void {
  cachedSnapshot = snap;
}

export function getActiveWorldHeadlineBonus(): WorldHeadlineState {
  return cachedSnapshot?.headline ?? DEFAULT_HEADLINE;
}

export function ensurePulseHandle(save: Save): string {
  const c = ensureChaosSave(save);
  if (
    typeof c.pulseHandle === "string" &&
    /^持灯者 #[0-9A-F]{4}$/.test(c.pulseHandle)
  ) {
    return c.pulseHandle;
  }
  let code = "";
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const arr = new Uint16Array(1);
    crypto.getRandomValues(arr);
    code = arr[0]!.toString(16).toUpperCase().padStart(4, "0");
  } else {
    code = Math.floor(Math.random() * 0xffff)
      .toString(16)
      .toUpperCase()
      .padStart(4, "0");
  }
  c.pulseHandle = `持灯者 #${code}`;
  return c.pulseHandle;
}

export function formatPresetEpitaph(
  templateId: number,
  subjectId: number,
  actionId: number,
): string {
  const tpl =
    EPITAPH_TEMPLATES[
      Math.max(0, Math.min(EPITAPH_TEMPLATES.length - 1, Math.floor(templateId)))
    ]!;
  const subj =
    EPITAPH_SUBJECTS[
      Math.max(0, Math.min(EPITAPH_SUBJECTS.length - 1, Math.floor(subjectId)))
    ]!;
  const act =
    EPITAPH_ACTIONS[
      Math.max(0, Math.min(EPITAPH_ACTIONS.length - 1, Math.floor(actionId)))
    ]!;
  return tpl.replace("{S}", subj).replace("{A}", act);
}

export function pickDefaultEpitaphForDeath(cause: DeathCauseKind): {
  templateId: number;
  subjectId: number;
  actionId: number;
} {
  switch (cause) {
    case "elenora-overtier":
    case "tank-elenora-antitank":
      return { templateId: 0, subjectId: 2, actionId: 12 }; // 前方注意 艾蕾诺亚，切忌 硬接超位核爆
    case "tank-can-opener-refusal":
      return { templateId: 1, subjectId: 1, actionId: 7 }; // 刚刚在此被 塞蕾娜殿下 掀飞炮塔
    case "royal-etiquette-refusal":
    case "serena-grudge":
    case "garden-hit-team":
      return { templateId: 2, subjectId: 1, actionId: 8 }; // 给后来者的忠告：见到 塞蕾娜殿下 请立刻 屈膝行吻手礼
    case "inq-royal-cavalry":
      return { templateId: 1, subjectId: 4, actionId: 3 }; // 刚刚在此被 皇家六骑 连弹两骑翻车
    case "inq-final-verdict":
    case "inq-contempt-of-court":
      return { templateId: 5, subjectId: 3, actionId: 9 }; // 西维律法提醒：对 大审判官 严禁 拒交罚款
    case "lab-annihilation-core":
    case "lab-resonance-catastrophe":
      return { templateId: 6, subjectId: 6, actionId: 13 }; // 科研伦理免责：我在 微型星穹核心 面前尝试 再按一次试试
    case "lab-boots-crash":
      return { templateId: 7, subjectId: 10, actionId: 11 }; // 别信说明书！因果超越靴 根本挡不住 忘踩刹车
    case "lab-watch-debt":
    case "lab-immortality-debt":
    case "lab-revive-denied":
      return { templateId: 6, subjectId: 10, actionId: 6 };
    case "west-assassin":
      return { templateId: 4, subjectId: 7, actionId: 0 }; // 求救！无影客三十连 正在追着我 徒手挥剑
    case "secret-service":
      return { templateId: 0, subjectId: 13, actionId: 5 };
    case "royal-cavalry":
      return { templateId: 4, subjectId: 11, actionId: 9 };
    case "morga":
      return { templateId: 0, subjectId: 12, actionId: 0 };
    case "tank-ammo-cookoff":
    case "tank-apfsds-pinned":
    case "tank-heat-vaporized":
    case "tank-run-over":
      return { templateId: 3, subjectId: 5, actionId: 2 };
    default:
      return { templateId: 0, subjectId: 0, actionId: 0 }; // 前方注意 瓦伦丁，切忌 徒手挥剑
  }
}

export async function fetchWorldPulse(
  forceFresh = false,
): Promise<WorldPulseSnapshot | null> {
  if (typeof fetch !== "function") return cachedSnapshot;
  try {
    const base = resolveEdgeEndpointBase();
    const url = `${base}/v1/pulse${forceFresh ? "?fresh=1" : ""}`;
    const res = await fetch(url, { method: "GET", cache: "no-store" });
    if (!res.ok) return cachedSnapshot;
    const json = (await res.json()) as {
      ok?: boolean;
      pulse?: WorldPulseSnapshot;
    };
    if (json?.ok && json.pulse) {
      cachedSnapshot = json.pulse;
      return cachedSnapshot;
    }
  } catch {
    /* Silent weak-network degradation: never lock gameplay on optional social telemetry. */
  }
  return cachedSnapshot;
}

export interface WorldPulseReportPayload {
  handle: string;
  deaths?: number;
  deathCause?: DeathCauseKind;
  deathZone?: EpitaphZone;
  deathX?: number;
  canOpeners?: number;
  pileups?: number;
  debtDelta?: number;
  labRating?: number;
  serenaDispleasure?: number;
  tankEvents?: number;
  leaks?: number;
  outlawScore?: number;
  outlawMeta?: string;
  objectorScore?: number;
  objectorMeta?: string;
  assassinParries?: number;
  assassinMeta?: string;
}

export async function reportWorldPulseDelta(
  payload: WorldPulseReportPayload,
): Promise<boolean> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return false;
  }
  const now = Date.now();
  if (!payload.deathCause && !payload.labRating && now - lastReportAt < 10_000) {
    return false;
  }
  lastReportAt = now;
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/pulse/report`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return false;
    const json = (await res.json()) as {
      ok?: boolean;
      pulse?: WorldPulseSnapshot;
    };
    if (json?.ok && json.pulse) {
      cachedSnapshot = json.pulse;
    }
    return true;
  } catch {
    return false;
  }
}

export async function postMistEpitaph(opts: {
  handle: string;
  zone: EpitaphZone;
  x: number;
  templateId: number;
  subjectId: number;
  actionId: number;
}): Promise<{ ok: boolean; snapshot: WorldPulseSnapshot | null }> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false, snapshot: cachedSnapshot };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/epitaph`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(opts),
    });
    if (!res.ok) return { ok: false, snapshot: cachedSnapshot };
    const json = (await res.json()) as {
      ok?: boolean;
      pulse?: WorldPulseSnapshot;
    };
    if (json?.ok && json.pulse) {
      cachedSnapshot = json.pulse;
    }
    return { ok: true, snapshot: cachedSnapshot };
  } catch {
    return { ok: false, snapshot: cachedSnapshot };
  }
}

export async function mournMistEpitaph(
  epitaphId: number,
): Promise<{ ok: boolean; mourns?: number }> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return { ok: false };
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/epitaph/mourn`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify({ epitaphId }),
    });
    if (!res.ok) return { ok: false };
    const json = (await res.json()) as {
      ok?: boolean;
      mourns?: number;
      pulse?: WorldPulseSnapshot;
    };
    if (json?.ok && json.pulse) {
      cachedSnapshot = json.pulse;
    }
    return { ok: true, mourns: json.mourns };
  } catch {
    return { ok: false };
  }
}
