import { getEdgeAuthority } from "../game/edge-authority.ts";
import { resolveEdgeEndpointBase } from "../game/edge-config.ts";
import type { Save } from "../state.ts";
import { ARMORED_ACHIEVEMENTS } from "./armored-malpractice.ts";
import { BOURNE_ACHIEVEMENTS } from "./bourne-madness.ts";
import type { InferiorRelicId } from "./experimental-malpractice.ts";
import { INQ_ACHIEVEMENTS } from "./inquisition-madness.ts";
import { ensureChaosSave } from "./pm-madness.ts";
import {
  ensurePulseHandle,
  updateCachedWorldPulseSnapshot,
  type WorldPulseSnapshot,
} from "./world-pulse.ts";

export const TELEMETRY_FLUSH_INTERVAL_SEC = 25;
export const TELEMETRY_MIN_INTERVAL_MS = 22_000;

export const TELEMETRY_ACTION_KEYS = [
  "attacks",
  "parryAttempts",
  "parrySuccesses",
  "dashes",
  "jumps",
  "heals",
  "binds",
  "skillQ",
  "skillE",
  "skillR",
  "relicActivations",
  "relicAccidents",
  "relicResonances",
  "tankMounts",
  "tankHeatShots",
  "tankApfsdsShots",
  "tankRicochets",
  "tankOverpens",
  "tankApsIntercepts",
  "tankCanOpeners",
  "serenaTaunts",
  "serenaSalutes",
  "serenaGrudges",
  "gardenTraps",
  "intelSold",
  "fakeIntelSold",
  "valentinHits",
  "cavalryPileups",
  "objectionParries",
  "airshipSummons",
  "airshipProvoked",
  "xmasTreeShakes",
  "gingerbreadEaten",
  "enemyMacroLeaks",
] as const;

export type TelemetryActionKey = (typeof TELEMETRY_ACTION_KEYS)[number];

export type TelemetryZoneKey = "garden" | "town" | "manor" | "sewer" | "outland";

export const TELEMETRY_ZONE_LABELS: Record<TelemetryZoneKey, string> = {
  garden: "晨露庭院",
  town: "晨雾驿镇",
  manor: "执政官府邸",
  sewer: "地下暗渠",
  outland: "极渊外域",
};

export type TelemetryBossKey =
  | "guardian"
  | "princess"
  | "morga"
  | "tank-boss"
  | "lord-inquisitor";

export const TELEMETRY_BOSS_LABELS: Record<TelemetryBossKey, string> = {
  guardian: "庭院守关者",
  princess: "晨星王女·艾蕾诺亚",
  morga: "烬渊铸主·莫尔加",
  "tank-boss": "MBT-99M 坦克 Boss",
  "lord-inquisitor": "西维大审判官",
};

export const TELEMETRY_COUNTER_LABELS: Record<TelemetryActionKey, string> = {
  attacks: "普攻挥剑",
  parryAttempts: "弹反尝试",
  parrySuccesses: "精准弹反",
  dashes: "闪避冲刺",
  jumps: "跳跃 / 二段跳",
  heals: "凝露回春",
  binds: "藤蔓束缚",
  skillQ: "Q 折光穿枝",
  skillE: "E 藤芽升锋",
  skillR: "R 露华回旋",
  relicActivations: "劣等宝具激活",
  relicAccidents: "宝具实验事故",
  relicResonances: "跨宝具共振",
  tankMounts: "登车驾驶坦克",
  tankHeatShots: "125mm HEAT 炮击",
  tankApfsdsShots: "125mm 钢针炮击",
  tankRicochets: "大倾角跳弹",
  tankOverpens: "钢针过穿无后效",
  tankApsIntercepts: "APS 硬杀伤拦截",
  tankCanOpeners: "王女开罐掀炮塔",
  serenaTaunts: "G 键挑衅",
  serenaSalutes: "H 键行皇室礼",
  serenaGrudges: "王女恶意定身",
  gardenTraps: "花园暗杀阵触发",
  intelSold: "情报买卖笔数",
  fakeIntelSold: "造假情报次数",
  valentinHits: "殴打瓦伦丁",
  cavalryPileups: "皇家六骑追尾",
  objectionParries: "法庭「异议成立」",
  airshipSummons: "浮空艇空突介入",
  airshipProvoked: "炮轰激怒浮空艇",
  xmasTreeShakes: "摇晃圣诞树",
  gingerbreadEaten: "食用姜饼人",
  enemyMacroLeaks: "开源零CD泄露给敌军",
};

export interface PlayerTelemetrySave {
  counters: Record<string, number>;
  relicUses: Record<string, number>;
  bossKills: Record<string, number>;
  zoneSec: Record<string, number>;
  playSec: number;
  maxKillStreak: number;
  maxComboMacroChains: number;
}

export interface UnifiedAchievementDef {
  readonly id: string;
  readonly badge: string;
  readonly title: string;
  readonly desc: string;
  readonly category: "bourne" | "armored" | "inquisition" | "core";
}

export const CHAOS_CORE_ACHIEVEMENTS: readonly UnifiedAchievementDef[] = [
  {
    id: "core-parry-master",
    badge: "🛡",
    title: "《弹反大师》",
    desc: "累计精准弹反成功 ≥ 20 次",
    category: "core",
  },
  {
    id: "core-infinite-q",
    badge: "⚡",
    title: "《折光永动机》",
    desc: "激活 12 号宝具单次打出 ≥ 8 连无限连招",
    category: "core",
  },
  {
    id: "core-opensource-victim",
    badge: "📡",
    title: "《开源社区受害者》",
    desc: "触发 12 号宝具热点未加密故障，把零 CD 宏共享给敌军",
    category: "core",
  },
  {
    id: "core-lab-rat",
    badge: "🧪",
    title: "《实验室荣誉小白鼠》",
    desc: "累计激活劣等宝具 ≥ 15 次",
    category: "core",
  },
  {
    id: "core-aa-gunner",
    badge: "🛸",
    title: "《防空炮手》",
    desc: "驾驶坦克仰射 125mm 主炮击中星露领浮空艇引发红温洗地",
    category: "core",
  },
  {
    id: "core-gingerbread",
    badge: "🍪",
    title: "《姜饼人品鉴师》",
    desc: "累计收集食用 ≥ 5 个圣诞姜饼人",
    category: "core",
  },
  {
    id: "core-tree-shaker",
    badge: "🎄",
    title: "《圣诞摇树狂魔》",
    desc: "累计摇晃节日圣诞树 ≥ 5 次",
    category: "core",
  },
  {
    id: "core-taunt-artist",
    badge: "😜",
    title: "《挑衅艺术家》",
    desc: "在战场或王女面前累计按 G 挑衅 ≥ 10 次",
    category: "core",
  },
  {
    id: "core-hundred-strikes",
    badge: "⚔",
    title: "《持灯百斩》",
    desc: "累计普攻挥剑与技能出手总数 ≥ 200 次",
    category: "core",
  },
  {
    id: "core-ten-minutes",
    badge: "⏳",
    title: "《本源大陆常驻实验体》",
    desc: "累计有效游玩时长 ≥ 10 分钟（600 秒）",
    category: "core",
  },
];

export const UNIFIED_ACHIEVEMENT_CATALOG: readonly UnifiedAchievementDef[] = [
  ...BOURNE_ACHIEVEMENTS.map((a) => ({
    id: a.id,
    badge: a.badge,
    title: a.title,
    desc: a.condition,
    category: "bourne" as const,
  })),
  ...ARMORED_ACHIEVEMENTS.map((a) => ({
    id: a.id,
    badge: a.badge,
    title: a.title,
    desc: a.condition,
    category: "armored" as const,
  })),
  ...INQ_ACHIEVEMENTS.map((a) => ({
    id: a.id,
    badge: a.badge,
    title: a.title,
    desc: a.condition,
    category: "inquisition" as const,
  })),
  ...CHAOS_CORE_ACHIEVEMENTS,
];

const VALID_ACH_ID_SET = new Set(UNIFIED_ACHIEVEMENT_CATALOG.map((a) => a.id));

export function ensurePlayerTelemetry(save: Save): PlayerTelemetrySave {
  const c = ensureChaosSave(save);
  if (!c.telemetry || typeof c.telemetry !== "object") {
    c.telemetry = {
      counters: {},
      relicUses: {},
      bossKills: {},
      zoneSec: {},
      playSec: 0,
      maxKillStreak: 0,
      maxComboMacroChains: 0,
    };
  }
  c.telemetry.counters ??= {};
  c.telemetry.relicUses ??= {};
  c.telemetry.bossKills ??= {};
  c.telemetry.zoneSec ??= {};
  if (typeof c.telemetry.playSec !== "number" || !Number.isFinite(c.telemetry.playSec)) {
    c.telemetry.playSec = 0;
  }
  if (
    typeof c.telemetry.maxKillStreak !== "number" ||
    !Number.isFinite(c.telemetry.maxKillStreak)
  ) {
    c.telemetry.maxKillStreak = 0;
  }
  if (
    typeof c.telemetry.maxComboMacroChains !== "number" ||
    !Number.isFinite(c.telemetry.maxComboMacroChains)
  ) {
    c.telemetry.maxComboMacroChains = 0;
  }
  return c.telemetry;
}

export function getAllUnlockedAchievementIds(save: Save): string[] {
  const c = ensureChaosSave(save);
  const out = new Set<string>();
  for (const list of [
    c.bourneAchievements,
    c.armoredAchievements,
    c.inqAchievements,
    c.coreAchievements,
  ]) {
    if (!Array.isArray(list)) continue;
    for (const id of list) {
      if (typeof id === "string" && VALID_ACH_ID_SET.has(id)) {
        out.add(id);
      }
    }
  }
  return Array.from(out);
}

export function evaluateCoreAchievements(save: Save): UnifiedAchievementDef[] {
  const c = ensureChaosSave(save);
  const tel = ensurePlayerTelemetry(save);
  const owned = (c.coreAchievements ??= []);
  const ownedSet = new Set(owned);
  const cnt = (k: TelemetryActionKey) => tel.counters[k] ?? 0;

  const strikeTotal =
    cnt("attacks") + cnt("skillQ") + cnt("skillE") + cnt("skillR");
  const checks: Array<[string, boolean]> = [
    ["core-parry-master", cnt("parrySuccesses") >= 20],
    ["core-infinite-q", tel.maxComboMacroChains >= 8],
    ["core-opensource-victim", cnt("enemyMacroLeaks") >= 1],
    ["core-lab-rat", cnt("relicActivations") >= 15],
    ["core-aa-gunner", cnt("airshipProvoked") >= 1],
    ["core-gingerbread", cnt("gingerbreadEaten") >= 5],
    ["core-tree-shaker", cnt("xmasTreeShakes") >= 5],
    ["core-taunt-artist", cnt("serenaTaunts") >= 10],
    ["core-hundred-strikes", strikeTotal >= 200],
    ["core-ten-minutes", tel.playSec >= 600],
  ];

  const newly: UnifiedAchievementDef[] = [];
  for (const [id, ok] of checks) {
    if (!ok || ownedSet.has(id)) continue;
    owned.push(id);
    ownedSet.add(id);
    const def = CHAOS_CORE_ACHIEVEMENTS.find((a) => a.id === id);
    if (def) newly.push(def);
  }
  return newly;
}

export interface TelemetrySessionBuffer {
  counters: Record<string, number>;
  relicUses: Record<string, number>;
  bossKills: Record<string, number>;
  zoneSecFrac: Record<string, number>;
  zoneSec: Record<string, number>;
  playSecFrac: number;
  playSec: number;
  lastSentAchievements: Set<string>;
  lastFlushAtMs: number;
}

export function createTelemetryBuffer(): TelemetrySessionBuffer {
  return {
    counters: {},
    relicUses: {},
    bossKills: {},
    zoneSecFrac: {},
    zoneSec: {},
    playSecFrac: 0,
    playSec: 0,
    lastSentAchievements: new Set<string>(),
    lastFlushAtMs: 0,
  };
}

export function recordTelemetryAction(
  save: Save,
  buf: TelemetrySessionBuffer,
  key: TelemetryActionKey,
  delta = 1,
): void {
  const n = Math.max(0, Math.floor(delta));
  if (n <= 0) return;
  const tel = ensurePlayerTelemetry(save);
  tel.counters[key] = (tel.counters[key] ?? 0) + n;
  buf.counters[key] = (buf.counters[key] ?? 0) + n;
}

export function recordTelemetryRelicUse(
  save: Save,
  buf: TelemetrySessionBuffer,
  relicId: InferiorRelicId,
  outcome: "normal" | "side-effect" | "catastrophe",
  hasResonance: boolean,
): void {
  const tel = ensurePlayerTelemetry(save);
  tel.relicUses[relicId] = (tel.relicUses[relicId] ?? 0) + 1;
  buf.relicUses[relicId] = (buf.relicUses[relicId] ?? 0) + 1;
  recordTelemetryAction(save, buf, "relicActivations", 1);
  if (outcome !== "normal") {
    recordTelemetryAction(save, buf, "relicAccidents", 1);
  }
  if (hasResonance) {
    recordTelemetryAction(save, buf, "relicResonances", 1);
  }
}

export function recordTelemetryBossKill(
  save: Save,
  buf: TelemetrySessionBuffer,
  bossKey: TelemetryBossKey,
): void {
  const tel = ensurePlayerTelemetry(save);
  tel.bossKills[bossKey] = (tel.bossKills[bossKey] ?? 0) + 1;
  buf.bossKills[bossKey] = (buf.bossKills[bossKey] ?? 0) + 1;
}

export function recordTelemetryStreak(
  save: Save,
  killStreak: number,
  comboChains: number,
): void {
  const tel = ensurePlayerTelemetry(save);
  if (killStreak > tel.maxKillStreak) {
    tel.maxKillStreak = Math.floor(killStreak);
  }
  if (comboChains > tel.maxComboMacroChains) {
    tel.maxComboMacroChains = Math.floor(comboChains);
  }
}

export function tickTelemetryPlaytime(
  save: Save,
  buf: TelemetrySessionBuffer,
  zone: TelemetryZoneKey,
  dtSec: number,
): void {
  if (!Number.isFinite(dtSec) || dtSec <= 0 || dtSec > 1) return;
  const tel = ensurePlayerTelemetry(save);
  buf.playSecFrac += dtSec;
  if (buf.playSecFrac >= 1) {
    const whole = Math.floor(buf.playSecFrac);
    buf.playSecFrac -= whole;
    buf.playSec += whole;
    tel.playSec += whole;
  }
  buf.zoneSecFrac[zone] = (buf.zoneSecFrac[zone] ?? 0) + dtSec;
  if (buf.zoneSecFrac[zone]! >= 1) {
    const wholeZ = Math.floor(buf.zoneSecFrac[zone]!);
    buf.zoneSecFrac[zone]! -= wholeZ;
    buf.zoneSec[zone] = (buf.zoneSec[zone] ?? 0) + wholeZ;
    tel.zoneSec[zone] = (tel.zoneSec[zone] ?? 0) + wholeZ;
  }
}

export function hasPendingTelemetryDelta(
  save: Save,
  buf: TelemetrySessionBuffer,
): boolean {
  if (buf.playSec > 0) return true;
  if (Object.values(buf.counters).some((v) => v > 0)) return true;
  if (Object.values(buf.relicUses).some((v) => v > 0)) return true;
  if (Object.values(buf.bossKills).some((v) => v > 0)) return true;
  if (Object.values(buf.zoneSec).some((v) => v > 0)) return true;
  const allAch = getAllUnlockedAchievementIds(save);
  return allAch.some((id) => !buf.lastSentAchievements.has(id));
}

export interface TelemetryBatchPayload {
  handle: string;
  zone: TelemetryZoneKey;
  playSec: number;
  counters: Record<string, number>;
  relicUses: Record<string, number>;
  bossKills: Record<string, number>;
  zoneSec: Record<string, number>;
  achievements: string[];
  maxKillStreak: number;
  maxComboMacroChains: number;
  forceFlush?: boolean;
}

export function buildTelemetryBatchPayload(
  save: Save,
  buf: TelemetrySessionBuffer,
  zone: TelemetryZoneKey,
  forceFlush = false,
): { payload: TelemetryBatchPayload; commitSent: () => void } {
  const tel = ensurePlayerTelemetry(save);
  const allAch = getAllUnlockedAchievementIds(save);
  const unsentAch = allAch.filter((id) => !buf.lastSentAchievements.has(id));
  const payload: TelemetryBatchPayload = {
    handle: ensurePulseHandle(save),
    zone,
    playSec: buf.playSec,
    counters: { ...buf.counters },
    relicUses: { ...buf.relicUses },
    bossKills: { ...buf.bossKills },
    zoneSec: { ...buf.zoneSec },
    achievements: unsentAch,
    maxKillStreak: tel.maxKillStreak,
    maxComboMacroChains: tel.maxComboMacroChains,
    ...(forceFlush ? { forceFlush: true } : {}),
  };

  const commitSent = () => {
    buf.counters = {};
    buf.relicUses = {};
    buf.bossKills = {};
    buf.zoneSec = {};
    buf.playSec = 0;
    for (const id of unsentAch) buf.lastSentAchievements.add(id);
    buf.lastFlushAtMs = Date.now();
  };

  return { payload, commitSent };
}

export async function flushTelemetryBatch(
  save: Save,
  buf: TelemetrySessionBuffer,
  opts: {
    enabled: boolean;
    zone: TelemetryZoneKey;
    force?: boolean;
    beacon?: boolean;
  },
): Promise<boolean> {
  if (!opts.enabled) return false;
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease") return false;
  if (!hasPendingTelemetryDelta(save, buf)) return false;

  const nowMs = Date.now();
  const minGap = opts.beacon ? 0 : opts.force ? 2_500 : TELEMETRY_MIN_INTERVAL_MS;
  if (minGap > 0 && nowMs - buf.lastFlushAtMs < minGap) {
    return false;
  }

  const { payload, commitSent } = buildTelemetryBatchPayload(
    save,
    buf,
    opts.zone,
    !!opts.force || !!opts.beacon,
  );
  const base = resolveEdgeEndpointBase();
  const url = `${base}/v1/telemetry/batch`;

  if (
    opts.beacon &&
    typeof navigator !== "undefined" &&
    typeof navigator.sendBeacon === "function" &&
    typeof Blob === "function"
  ) {
    try {
      const sent = navigator.sendBeacon(
        url,
        new Blob([JSON.stringify({ ...payload, sessionToken: token })], {
          type: "application/json",
        }),
      );
      if (sent) commitSent();
      return sent;
    } catch {
      return false;
    }
  }

  if (typeof fetch !== "function") return false;
  buf.lastFlushAtMs = nowMs;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return false;
    commitSent();
    const json = (await res.json()) as {
      ok?: boolean;
      pulse?: WorldPulseSnapshot;
    };
    if (json?.ok && json.pulse) {
      updateCachedWorldPulseSnapshot(json.pulse);
    }
    return true;
  } catch {
    return false;
  }
}

export function formatAchievementRarity(pct: number): {
  label: string;
  tier: "legendary" | "epic" | "rare" | "common";
} {
  if (pct <= 5) return { label: "传说", tier: "legendary" };
  if (pct <= 18) return { label: "史诗", tier: "epic" };
  if (pct <= 45) return { label: "稀有", tier: "rare" };
  return { label: "常见", tier: "common" };
}
