import { getEdgeAuthority } from "../game/edge-authority.ts";
import { resolveEdgeEndpointBase } from "../game/edge-config.ts";

export type AiVerdictKind = "serena-death" | "inquisitor-trial" | "pulse-roast";

export interface AiVerdictPayload {
  kind: AiVerdictKind;
  handle: string;
  speaker?: "serena" | "inquisitor";
  deathCause?: string;
  chargesCount?: number;
  debtCoins?: number;
  parryRate?: number;
  relicAccidents?: number;
  hasTank?: boolean;
  mutatorTitle?: string;
}

export interface AiVerdictResult {
  ok: boolean;
  text: string;
  source: "workers-ai" | "cache" | "fallback";
  model?: string;
}

export type FactionId = "sivi" | "elven";

export interface FactionSandboxState {
  siviScore: number;
  elvenScore: number;
  siviPct: number;
  elvenPct: number;
  dominant: FactionId | "balanced";
  tension: number;
  updatedAt: number;
}

export interface ChronicleEntry {
  dayKey: string;
  dayIndex: number;
  dominantFaction: FactionId | "balanced";
  headline: string;
  topParryHandle: string;
  topParryScore: number;
  topVictimHandle: string;
  totalDeaths: number;
  summary: string;
  createdAt: number;
}

export const FACTION_META: Readonly<
  Record<
    FactionId | "balanced",
    {
      name: string;
      badge: string;
      color: string;
      desc: string;
    }
  >
> = {
  sivi: {
    name: "西维王国 · 铁蹄法庭",
    badge: "⚖",
    color: "#77c4ff",
    desc: "西维占优：全服悬赏报酬 +20%，边镇司法戒严与六骑执法进入战备。",
  },
  elven: {
    name: "星穹精灵王庭 · 月镜使团",
    badge: "🌙",
    color: "#e6a8ff",
    desc: "精灵占优：谍影情报交易报酬 +25%，王庭变装特勤与月镜巡查更勤快。",
  },
  balanced: {
    name: "双边冷战 · 脆弱均势",
    badge: "🌐",
    color: "#d9e6f2",
    desc: "西维与星穹王庭暂处外交胶着均势，各区维持标准混沌规则。",
  },
};

export interface FactionGameplayModifiers {
  dominant: FactionId | "balanced";
  badgeLabel: string;
  effectSummary: string;
  bountyBonusPct: number;
  royalIntelBonusPct: number;
  secretServiceRateMult: number;
}

export function computeFactionModifiers(
  dominant: FactionId | "balanced" | null | undefined,
): FactionGameplayModifiers {
  const dom: FactionId | "balanced" =
    dominant === "sivi" || dominant === "elven" ? dominant : "balanced";
  const meta = FACTION_META[dom];
  if (dom === "sivi") {
    return {
      dominant: dom,
      badgeLabel: `${meta.badge} ${meta.name}`,
      effectSummary: meta.desc,
      bountyBonusPct: 20,
      royalIntelBonusPct: 0,
      secretServiceRateMult: 1,
    };
  }
  if (dom === "elven") {
    return {
      dominant: dom,
      badgeLabel: `${meta.badge} ${meta.name}`,
      effectSummary: meta.desc,
      bountyBonusPct: 0,
      royalIntelBonusPct: 25,
      secretServiceRateMult: 1.25,
    };
  }
  return {
    dominant: "balanced",
    badgeLabel: `${meta.badge} ${meta.name}`,
    effectSummary: meta.desc,
    bountyBonusPct: 0,
    royalIntelBonusPct: 0,
    secretServiceRateMult: 1,
  };
}

export type GhostArenaId =
  | "guardian"
  | "princess"
  | "lord-inquisitor"
  | "west-assassin";

export const GHOST_ARENA_LABELS: Readonly<Record<GhostArenaId, string>> = {
  guardian: "庭院守关者",
  princess: "晨星王女·艾蕾诺亚",
  "lord-inquisitor": "西维大审判官",
  "west-assassin": "雾隙无影客 30 连",
};

/** 0=move/idle, 1=jump, 2=dash, 3=attack, 4=parry, 5=Q, 6=E, 7=R, 8=relic, 9=hurt */
export const GHOST_ACTION_ICONS: readonly string[] = [
  "",
  "⬆",
  "💨",
  "⚔",
  "🛡",
  "⚡Q",
  "🌿E",
  "💧R",
  "🧪",
  "💥",
];

export type GhostFrame = [number, number, number, 1 | -1, number];

export interface GhostReplayRecord {
  arena: GhostArenaId;
  handle: string;
  durationMs: number;
  score: number;
  createdAt: number;
  frames: GhostFrame[];
}

export interface GhostLeaderSummary {
  arena: GhostArenaId;
  handle: string;
  durationMs: number;
  score: number;
}

export interface GhostRecorderState {
  active: boolean;
  arena: GhostArenaId | null;
  startedClock: number;
  lastSampleAt: number;
  pendingActionCode: number;
  frames: GhostFrame[];
}

export function createGhostRecorder(): GhostRecorderState {
  return {
    active: false,
    arena: null,
    startedClock: 0,
    lastSampleAt: -999,
    pendingActionCode: 0,
    frames: [],
  };
}

export function startGhostRecording(
  rec: GhostRecorderState,
  arena: GhostArenaId,
  startClock: number,
  x: number,
  y: number,
  facing: 1 | -1,
): void {
  rec.active = true;
  rec.arena = arena;
  rec.startedClock = startClock;
  rec.lastSampleAt = startClock;
  rec.pendingActionCode = 0;
  rec.frames = [[0, Math.round(x), Math.round(y), facing, 0]];
}

export function noteGhostActionCode(
  rec: GhostRecorderState,
  actionCode: number,
): void {
  if (!rec.active) return;
  rec.pendingActionCode = Math.max(0, Math.min(9, Math.floor(actionCode)));
}

export function sampleGhostRecording(
  rec: GhostRecorderState,
  clock: number,
  x: number,
  y: number,
  facing: 1 | -1,
): void {
  if (!rec.active || !rec.arena) return;
  if (rec.frames.length >= 1200) return;
  if (clock - rec.lastSampleAt < 0.098 && rec.pendingActionCode === 0) return;
  const elapsedMs = Math.max(0, Math.round((clock - rec.startedClock) * 1000));
  if (elapsedMs > 180_000) return;
  rec.lastSampleAt = clock;
  rec.frames.push([
    elapsedMs,
    Math.round(x),
    Math.round(y),
    facing >= 0 ? 1 : -1,
    rec.pendingActionCode,
  ]);
  rec.pendingActionCode = 0;
}

export function finishGhostRecording(
  rec: GhostRecorderState,
  clock: number,
  handle: string,
  score: number,
): GhostReplayRecord | null {
  if (!rec.active || !rec.arena || rec.frames.length < 2) {
    rec.active = false;
    return null;
  }
  const durationMs = Math.max(
    500,
    Math.min(180_000, Math.round((clock - rec.startedClock) * 1000)),
  );
  const record: GhostReplayRecord = {
    arena: rec.arena,
    handle,
    durationMs,
    score: Math.max(0, Math.round(score)),
    createdAt: Date.now(),
    frames: rec.frames.slice(0, 1200),
  };
  rec.active = false;
  rec.arena = null;
  return record;
}

export interface SampledGhostPose {
  x: number;
  y: number;
  facing: 1 | -1;
  actionCode: number;
  icon: string;
  done: boolean;
  progressPct: number;
}

export function sampleGhostPoseAt(
  replay: GhostReplayRecord,
  elapsedMs: number,
): SampledGhostPose | null {
  const frames = replay.frames;
  if (!frames.length) return null;
  const first = frames[0]!;
  const last = frames[frames.length - 1]!;
  const clamped = Math.max(0, elapsedMs);
  if (clamped >= last[0]) {
    return {
      x: last[1],
      y: last[2],
      facing: last[3],
      actionCode: last[4],
      icon: GHOST_ACTION_ICONS[last[4]] ?? "",
      done: true,
      progressPct: 100,
    };
  }
  if (clamped <= first[0]) {
    return {
      x: first[1],
      y: first[2],
      facing: first[3],
      actionCode: first[4],
      icon: GHOST_ACTION_ICONS[first[4]] ?? "",
      done: false,
      progressPct: 0,
    };
  }
  let lo = 0;
  let hi = frames.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (frames[mid]![0] <= clamped) lo = mid;
    else hi = mid;
  }
  const a = frames[lo]!;
  const b = frames[hi]!;
  const span = Math.max(1, b[0] - a[0]);
  const t = Math.max(0, Math.min(1, (clamped - a[0]) / span));
  const actionCode = b[4] > 0 && t > 0.35 ? b[4] : a[4];
  return {
    x: a[1] + (b[1] - a[1]) * t,
    y: a[2] + (b[2] - a[2]) * t,
    facing: t >= 0.5 ? b[3] : a[3],
    actionCode,
    icon: GHOST_ACTION_ICONS[actionCode] ?? "",
    done: false,
    progressPct: Math.min(
      100,
      Math.round((clamped / Math.max(1, replay.durationMs)) * 100),
    ),
  };
}

const GHOST_STORAGE_PREFIX = "dewlight.chaos.ghost.v1.";

export function loadLocalBestGhost(
  arena: GhostArenaId,
): GhostReplayRecord | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(`${GHOST_STORAGE_PREFIX}${arena}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GhostReplayRecord;
    if (
      parsed &&
      parsed.arena === arena &&
      Array.isArray(parsed.frames) &&
      parsed.frames.length >= 2
    ) {
      return parsed;
    }
  } catch {
    /* Optional local storage read. */
  }
  return null;
}

export function saveLocalBestGhost(replay: GhostReplayRecord): boolean {
  try {
    if (typeof localStorage === "undefined") return false;
    const prev = loadLocalBestGhost(replay.arena);
    const better =
      !prev ||
      replay.score > prev.score ||
      (replay.score === prev.score && replay.durationMs < prev.durationMs);
    if (!better) return false;
    localStorage.setItem(
      `${GHOST_STORAGE_PREFIX}${replay.arena}`,
      JSON.stringify(replay),
    );
    return true;
  } catch {
    return false;
  }
}

export async function requestAiVerdict(
  payload: AiVerdictPayload,
): Promise<AiVerdictResult | null> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return null;
  }
  const ctrl =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/ai/verdict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(payload),
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as AiVerdictResult;
    return json?.ok && typeof json.text === "string" ? json : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function uploadGhostReplay(
  replay: GhostReplayRecord,
): Promise<boolean> {
  const token = getEdgeAuthority().sessionToken;
  if (!token || token === "node-test-lease" || typeof fetch !== "function") {
    return false;
  }
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/ghost/upload`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Dewlight-Session": token,
      },
      body: JSON.stringify(replay),
    });
    return !!res.ok;
  } catch {
    return false;
  }
}

export async function fetchTopGhostReplay(
  arena: GhostArenaId,
): Promise<GhostReplayRecord | null> {
  if (typeof fetch !== "function") return null;
  try {
    const base = resolveEdgeEndpointBase();
    const res = await fetch(`${base}/v1/ghost/${encodeURIComponent(arena)}`, {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      ok?: boolean;
      ghost?: GhostReplayRecord | null;
    };
    if (json?.ok && json.ghost && Array.isArray(json.ghost.frames)) {
      return json.ghost;
    }
    return null;
  } catch {
    return null;
  }
}

export type CardTheme = "wanted" | "cyber";

export function buildCardSvgUrl(
  shareCode: string,
  theme: CardTheme = "wanted",
): string {
  const norm = shareCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  const base = resolveEdgeEndpointBase();
  return `${base}/v1/card/${norm}.svg${theme === "cyber" ? "?theme=cyber" : ""}`;
}

export function buildCardMarkdown(
  shareCode: string,
  theme: CardTheme,
  handle: string,
): string {
  const url = buildCardSvgUrl(shareCode, theme);
  return `[![CHAOS 战绩通缉令 · ${handle}](${url})](https://github.com/Sekai6/chaos-rogue-dewlight-gate)`;
}
