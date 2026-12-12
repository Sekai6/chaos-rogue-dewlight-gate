import type {
  CloudLiveOpsConfig,
  EdgeGeoMeta,
} from "../chaos/cloud-malpractice.ts";
import { resolveEdgeEndpointBase } from "./edge-config.ts";
import { hashFrameSeed } from "./frame-parity.ts";

declare const __DEWLIGHT_BROWSER_BUILD__: boolean | undefined;

export interface EdgeCoreConfig {
  gravityBase: number;
  jumpLaunchBase: number;
  wallJumpBase: number;
  parryWindowSec: number;
  bossWarnBase: number;
  bossHpBasis: number;
  coinBias: number;
  syncRevision?: number;
}

export interface EdgeTransitConfig {
  shopPriceBasis: number;
  fineBase: number;
  intelPriceMult: number;
  serenaOffenseScale: number;
  scibFreezeFineScale: number;
  syncRevision?: number;
}

export interface EdgeTankArmoryConfig {
  heatBaseDmg: number;
  heatSplashRadius: number;
  apfsdsBaseDmg: number;
  apfsdsHeavyBonus: number;
  apfsdsOverpenScale: number;
  apfsdsRicochetDeg: number;
  eraApfsdsScale: number;
  eraBareHullScaleApfsds: number;
  eraBareHullScaleHeat: number;
  canOpenerBaseChance: number;
  canOpenerFuryChance: number;
  magicLanceTrackDmg: number;
  installmentDebt: number;
  syncRevision?: number;
}

export interface EdgeRelicArmoryConfig {
  overloadPowerBonus: number;
  sideEffectBaseNormal: number;
  sideEffectBaseOverload: number;
  catastropheSlope: number;
  resonanceMultiplier: number;
  syncRevision?: number;
}

export interface EdgeInquisitionArmoryConfig {
  mobilizeSec: number;
  doubleParryPileupCount: number;
  bossBaseHp: number;
  bossEnragedHp: number;
  recessParryChain: number;
  courtBanRelicSec: number;
  syncRevision?: number;
}

export interface EdgeArmoryConfig {
  tank?: EdgeTankArmoryConfig;
  relics?: EdgeRelicArmoryConfig;
  inquisition?: EdgeInquisitionArmoryConfig;
}

export type EdgeLockStatus =
  | "idle"
  | "connecting"
  | "active"
  | "grace"
  | "network-blocked"
  | "tamper-locked";

export interface EdgeDigestBundle {
  manifest: string;
  save: string;
  boss: string;
  sector: string;
  hud: string;
  herHighness: string;
  bourne: string;
  lab: string;
  armored: string;
  inquisition: string;
  cornerOk: boolean;
  grainOk: boolean;
  audioOk: boolean;
  sig: string;
}

export interface EdgeVerificationSnapshot {
  status: EdgeLockStatus;
  sessionToken: string | null;
  expiresAt: number;
  kernelSeed: number;
  syncRevision: number;
  consecutiveNetMisses: number;
  lastError: string | null;
  lastCheckpoint: "boot" | "transit" | "armory" | "seal" | null;
  lastZone: string | null;
  lastDomain: string | null;
  lastBossId: string | null;
  rateLimitRetryAfterSec: number;
  core: EdgeCoreConfig | null;
  transit: EdgeTransitConfig | null;
  armory: EdgeArmoryConfig;
  liveOps?: CloudLiveOpsConfig | null;
  edgeMeta?: EdgeGeoMeta | null;
}

type SeedBinderFn = (
  seed: number,
  hardLocked: boolean,
  armed: boolean,
  syncRevision?: number,
) => void;
let externalSeedBinder: SeedBinderFn | null = null;
export function registerEdgeKernelBinder(fn: SeedBinderFn): void {
  externalSeedBinder = fn;
}

export type ArmoryEligibilitySlot =
  | "tank"
  | "relics"
  | "inquisition"
  | "terminal";

const ARMORY_SLOT_INDEX: Record<ArmoryEligibilitySlot, number> = {
  tank: 0,
  relics: 1,
  inquisition: 2,
  terminal: 3,
};

let externalArmoryGate: ((slotIndex: number) => boolean) | null = null;
export function registerEdgeArmoryGate(fn: (slotIndex: number) => boolean): void {
  externalArmoryGate = fn;
}

export function isArmorySlotEligible(slot: ArmoryEligibilitySlot): boolean {
  const s = resolveActiveSnapshot();
  if (s.status === "tamper-locked") return false;
  if (!externalArmoryGate) return true;
  return externalArmoryGate(ARMORY_SLOT_INDEX[slot]);
}

export function getArmoryQualificationNotice(slot: ArmoryEligibilitySlot): string {
  switch (slot) {
    case "tank":
      return "⚠ 资格校验未通过：当前账号进度暂不符合部署条件，请先完成前置序列（代码 E-104）";
    case "relics":
      return "⚠ 资格校验未通过：当前实验许可尚未就绪，暂无法执行该指令（代码 E-207）";
    case "inquisition":
      return "⚠ 资格校验未通过：前置卷宗序列未对齐，暂无法发起调用（代码 E-312）";
    case "terminal":
      return "⚠ 资格校验未通过：前置阶段权限不足，暂无法完成该项操作（代码 E-119）";
  }
}

type PendingRetryAction = {
  kind: "boot" | "transit" | "armory" | "seal";
  arg: string;
  collector: () => EdgeDigestBundle;
} | null;

let pendingRetry: PendingRetryAction = null;
const transitCacheAt = new Map<string, number>();

function createEmptySnapshot(): EdgeVerificationSnapshot {
  return {
    status: "idle",
    sessionToken: null,
    expiresAt: 0,
    kernelSeed: 0,
    syncRevision: 0,
    consecutiveNetMisses: 0,
    lastError: null,
    lastCheckpoint: null,
    lastZone: null,
    lastDomain: null,
    lastBossId: null,
    rateLimitRetryAfterSec: 0,
    core: null,
    transit: null,
    armory: {},
    liveOps: null,
    edgeMeta: null,
  };
}

let state: EdgeVerificationSnapshot = createEmptySnapshot();

function bindKernel(
  seed: number,
  hardLocked: boolean,
  armed: boolean,
  syncRevision = state.syncRevision,
): void {
  if (externalSeedBinder) {
    externalSeedBinder(seed, hardLocked, armed, syncRevision);
  }
}

function getNodeTestProfile(): EdgeVerificationSnapshot | null {
  const nodeVer = (
    globalThis as { process?: { versions?: { node?: string } } }
  ).process?.versions?.node;
  if (typeof __DEWLIGHT_BROWSER_BUILD__ === "undefined" && Boolean(nodeVer)) {
    return {
      status: "active",
      sessionToken: "node-test-lease",
      expiresAt: Number.MAX_SAFE_INTEGER,
      kernelSeed: 0x400d572f,
      syncRevision: 0,
      consecutiveNetMisses: 0,
      lastError: null,
      lastCheckpoint: "boot",
      lastZone: "town",
      lastDomain: "all",
      lastBossId: null,
      rateLimitRetryAfterSec: 0,
      core: {
        gravityBase: 1350,
        jumpLaunchBase: -540,
        wallJumpBase: -510,
        parryWindowSec: 0.18,
        bossWarnBase: 0.6,
        bossHpBasis: 100,
        coinBias: 17,
      },
      transit: {
        shopPriceBasis: 100,
        fineBase: 4,
        intelPriceMult: 1,
        serenaOffenseScale: 1,
        scibFreezeFineScale: 1,
      },
      armory: {
        tank: {
          heatBaseDmg: 46,
          heatSplashRadius: 138,
          apfsdsBaseDmg: 74,
          apfsdsHeavyBonus: 1.28,
          apfsdsOverpenScale: 0.38,
          apfsdsRicochetDeg: 66,
          eraApfsdsScale: 0.78,
          eraBareHullScaleApfsds: 1.32,
          eraBareHullScaleHeat: 1.18,
          canOpenerBaseChance: 0.45,
          canOpenerFuryChance: 0.7,
          magicLanceTrackDmg: 38,
          installmentDebt: 120,
        },
        relics: {
          overloadPowerBonus: 0.35,
          sideEffectBaseNormal: 7,
          sideEffectBaseOverload: 15,
          catastropheSlope: 0.15,
          resonanceMultiplier: 1.35,
        },
        inquisition: {
          mobilizeSec: 30,
          doubleParryPileupCount: 2,
          bossBaseHp: 360,
          bossEnragedHp: 420,
          recessParryChain: 3,
          courtBanRelicSec: 8,
        },
      },
    };
  }
  return null;
}

let nodeCachedProfile: EdgeVerificationSnapshot | null = null;
function resolveActiveSnapshot(): EdgeVerificationSnapshot {
  if (state.status !== "idle" || state.sessionToken || state.core) {
    return state;
  }
  if (!nodeCachedProfile) {
    nodeCachedProfile = getNodeTestProfile();
  }
  return nodeCachedProfile ?? state;
}

export function getEdgeAuthority(): EdgeVerificationSnapshot {
  return resolveActiveSnapshot();
}

export function getEdgeTankConfig(): EdgeTankArmoryConfig | null {
  const s = resolveActiveSnapshot();
  if (s.status === "tamper-locked") return null;
  return s.armory.tank ?? null;
}

export function getEdgeRelicConfig(): EdgeRelicArmoryConfig | null {
  const s = resolveActiveSnapshot();
  if (s.status === "tamper-locked") return null;
  return s.armory.relics ?? null;
}

export function getEdgeInquisitionConfig(): EdgeInquisitionArmoryConfig | null {
  const s = resolveActiveSnapshot();
  if (s.status === "tamper-locked") return null;
  return s.armory.inquisition ?? null;
}

export function getEdgeTransitConfig(): EdgeTransitConfig | null {
  const s = resolveActiveSnapshot();
  if (s.status === "tamper-locked") return null;
  return s.transit ?? null;
}

export function getEdgeCoreConfig(): EdgeCoreConfig | null {
  const s = resolveActiveSnapshot();
  if (s.status === "tamper-locked") return null;
  return s.core ?? null;
}

export function getEdgeLiveOps(): CloudLiveOpsConfig | null {
  const s = resolveActiveSnapshot();
  if (s.status === "tamper-locked") return null;
  return s.liveOps ?? null;
}

export function getEdgeGeoMeta(): EdgeGeoMeta | null {
  const s = resolveActiveSnapshot();
  if (s.status === "tamper-locked") return null;
  return s.edgeMeta ?? null;
}

export function isEdgeHardLocked(): boolean {
  return (
    state.status === "tamper-locked" || state.status === "network-blocked"
  );
}

export function isEdgeTamperLocked(): boolean {
  return state.status === "tamper-locked";
}

export function triggerEdgeTamperLock(reason = "版本校准校验失败"): void {
  state.status = "tamper-locked";
  state.lastError = reason;
  state.sessionToken = null;
  state.core = null;
  state.transit = null;
  state.armory = {};
  state.kernelSeed = 0;
  state.syncRevision = 0;
  pendingRetry = null;
  bindKernel(0, true, true, 0);
}

export function resetEdgeAuthorityForTesting(): void {
  state = createEmptySnapshot();
  nodeCachedProfile = null;
  pendingRetry = null;
  transitCacheAt.clear();
  bindKernel(0, false, false, 0);
}

export function installTestEdgeAuthority(
  patch: Partial<EdgeVerificationSnapshot>,
): void {
  state = {
    ...createEmptySnapshot(),
    status: "active",
    sessionToken: "injected-lease",
    expiresAt: Date.now() + 600_000,
    kernelSeed: 0x400d572f,
    ...patch,
    armory: {
      ...(patch.armory ?? {}),
    },
  };
  bindKernel(state.kernelSeed, state.status === "tamper-locked", true);
}

export function buildBehavioralDigestHash(rawText: string): string {
  return hashFrameSeed(rawText);
}

function makeNonce(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const arr = new Uint32Array(2);
    crypto.getRandomValues(arr);
    return `${arr[0]!.toString(16).padStart(8, "0")}${arr[1]!.toString(16).padStart(8, "0")}`;
  }
  return `${Math.floor(Math.random() * 0xffffffff)
    .toString(16)
    .padStart(8, "0")}${Date.now().toString(16)}`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const ac =
    typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer =
    ac && typeof setTimeout === "function"
      ? setTimeout(() => ac.abort(), timeoutMs)
      : null;
  try {
    return await fetch(url, {
      ...init,
      signal: ac ? ac.signal : undefined,
    });
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

function delayMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface RequestOutcome {
  ok: boolean;
  httpStatus: number;
  data: Record<string, unknown> | null;
  isNetworkError: boolean;
  retryAfterSec: number;
  errorText: string | null;
}

async function postEdgeWithRetries(
  path: string,
  body: Record<string, unknown>,
  maxAttempts = 3,
): Promise<RequestOutcome> {
  const base = resolveEdgeEndpointBase();
  const url = `${base}${path}`;
  const backoffs = [400, 900];
  let lastOutcome: RequestOutcome = {
    ok: false,
    httpStatus: 0,
    data: null,
    isNetworkError: true,
    retryAfterSec: 0,
    errorText: "网络连接失败",
  };

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (state.sessionToken) {
        headers["X-Dewlight-Session"] = state.sessionToken;
      }
      const res = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers,
          body: JSON.stringify(body),
          credentials: "omit",
          cache: "no-store",
        },
        4000,
      );
      let json: Record<string, unknown> | null = null;
      try {
        json = (await res.json()) as Record<string, unknown>;
      } catch {
        json = null;
      }
      if (res.status === 403) {
        return {
          ok: false,
          httpStatus: 403,
          data: json,
          isNetworkError: false,
          retryAfterSec: 0,
          errorText: "版本标识校验异常",
        };
      }
      if (res.status === 429) {
        const ra = Number.parseInt(res.headers.get("Retry-After") || "15", 10);
        return {
          ok: false,
          httpStatus: 429,
          data: json,
          isNetworkError: true,
          retryAfterSec: Number.isFinite(ra) && ra > 0 ? ra : 15,
          errorText: "校准服务请求频繁，请稍候重试",
        };
      }
      if (res.ok && json) {
        return {
          ok: true,
          httpStatus: res.status,
          data: json,
          isNetworkError: false,
          retryAfterSec: 0,
          errorText: null,
        };
      }
      lastOutcome = {
        ok: false,
        httpStatus: res.status,
        data: json,
        isNetworkError: res.status >= 500 || res.status === 0,
        retryAfterSec: 0,
        errorText: `服务响应异常 (${res.status})`,
      };
    } catch {
      lastOutcome = {
        ok: false,
        httpStatus: 0,
        data: null,
        isNetworkError: true,
        retryAfterSec: 0,
        errorText: "校准服务连接超时",
      };
    }

    if (attempt < maxAttempts - 1) {
      await delayMs(backoffs[attempt] ?? 900);
    }
  }
  return lastOutcome;
}

let bootPromise: Promise<boolean> | null = null;

export async function verifyEdgeBoot(
  collectDigests: () => EdgeDigestBundle,
): Promise<boolean> {
  if (state.status === "tamper-locked") return false;
  if (bootPromise) return bootPromise;

  bootPromise = (async () => {
    state.status = "connecting";
    state.lastCheckpoint = "boot";
    pendingRetry = { kind: "boot", arg: "boot", collector: collectDigests };

    const digests = collectDigests();
    if (!digests.cornerOk || !digests.grainOk || !digests.audioOk) {
      triggerEdgeTamperLock("界面标识校验异常");
      return false;
    }

    const out = await postEdgeWithRetries(
      "/v1/boot",
      {
        nonce: makeNonce(),
        ts: Date.now(),
        digests,
      },
      3,
    );

    if (out.httpStatus === 403) {
      triggerEdgeTamperLock(out.errorText ?? "版本标识校验异常");
      return false;
    }
    if (!out.ok || !out.data || !out.data.core || !out.data.sessionToken) {
      state.status = "network-blocked";
      state.consecutiveNetMisses += 1;
      state.rateLimitRetryAfterSec = out.retryAfterSec;
      state.lastError = out.errorText ?? "无法连接校准服务";
      bindKernel(0, false, true);
      return false;
    }

    state.status = "active";
    state.sessionToken = String(out.data.sessionToken);
    state.expiresAt = Number(out.data.expiresAt ?? Date.now() + 1_800_000);
    state.kernelSeed = Number(out.data.kernelSeed ?? 0) >>> 0;
    state.core = out.data.core as EdgeCoreConfig;
    if (out.data.liveOps && typeof out.data.liveOps === "object") {
      state.liveOps = out.data.liveOps as CloudLiveOpsConfig;
    }
    if (out.data.edgeMeta && typeof out.data.edgeMeta === "object") {
      state.edgeMeta = out.data.edgeMeta as EdgeGeoMeta;
    }
    if (typeof state.core?.syncRevision === "number") {
      state.syncRevision = state.core.syncRevision >>> 0;
    }
    state.consecutiveNetMisses = 0;
    state.rateLimitRetryAfterSec = 0;
    state.lastError = null;
    pendingRetry = null;
    bindKernel(state.kernelSeed, false, true, state.syncRevision);
    return true;
  })().finally(() => {
    bootPromise = null;
  });

  return bootPromise;
}

export async function verifyEdgeTransit(
  zone: "town" | "outland" | "manor",
  collectDigests: () => EdgeDigestBundle,
  force = false,
): Promise<boolean> {
  if (state.status === "tamper-locked") return false;
  if (!state.sessionToken) {
    triggerEdgeTamperLock("缺少有效校准凭证");
    return false;
  }
  const lastAt = transitCacheAt.get(zone) ?? -Infinity;
  const nowMs = Date.now();
  if (!force && state.transit && nowMs - lastAt < 30_000) {
    return true;
  }

  state.lastCheckpoint = "transit";
  state.lastZone = zone;
  pendingRetry = { kind: "transit", arg: zone, collector: collectDigests };

  const digests = collectDigests();
  if (!digests.cornerOk || !digests.grainOk || !digests.audioOk) {
    triggerEdgeTamperLock("界面标识校验异常");
    return false;
  }

  const out = await postEdgeWithRetries(
    "/v1/transit",
    {
      zone,
      nonce: makeNonce(),
      ts: nowMs,
      digests,
    },
    3,
  );

  if (out.httpStatus === 403) {
    triggerEdgeTamperLock(out.errorText ?? "版本标识校验异常");
    return false;
  }

  if (!out.ok || !out.data || !out.data.transit) {
    state.consecutiveNetMisses += 1;
    state.rateLimitRetryAfterSec = out.retryAfterSec;
    state.lastError = out.errorText ?? "过境校准失败";
    if (state.consecutiveNetMisses <= 1 && state.core) {
      state.status = "grace";
      return true;
    }
    state.status = "network-blocked";
    return false;
  }

  state.status = "active";
  state.consecutiveNetMisses = 0;
  state.rateLimitRetryAfterSec = 0;
  state.lastError = null;
  state.transit = out.data.transit as EdgeTransitConfig;
  const hasTransitRev = typeof state.transit?.syncRevision === "number";
  if (hasTransitRev) {
    state.syncRevision = (state.transit.syncRevision ?? 0) >>> 0;
  }
  if (typeof out.data.kernelSeed === "number") {
    state.kernelSeed = out.data.kernelSeed >>> 0;
    bindKernel(state.kernelSeed, false, true, state.syncRevision);
  } else if (hasTransitRev) {
    bindKernel(state.kernelSeed, false, true, state.syncRevision);
  }
  if (typeof out.data.refreshedExpiresAt === "number") {
    state.expiresAt = out.data.refreshedExpiresAt;
  }
  transitCacheAt.set(zone, nowMs);
  pendingRetry = null;
  return true;
}

export async function verifyEdgeArmory(
  domain: "tank" | "relics" | "inquisition",
  collectDigests: () => EdgeDigestBundle,
  force = false,
): Promise<boolean> {
  if (state.status === "tamper-locked") return false;
  if (!state.sessionToken) {
    triggerEdgeTamperLock("缺少有效校准凭证");
    return false;
  }
  if (!force && state.armory[domain]) {
    return true;
  }

  state.lastCheckpoint = "armory";
  state.lastDomain = domain;
  pendingRetry = { kind: "armory", arg: domain, collector: collectDigests };

  const digests = collectDigests();
  if (!digests.cornerOk || !digests.grainOk || !digests.audioOk) {
    triggerEdgeTamperLock("界面标识校验异常");
    return false;
  }

  const out = await postEdgeWithRetries(
    "/v1/armory",
    {
      domain,
      nonce: makeNonce(),
      ts: Date.now(),
      digests,
    },
    3,
  );

  if (out.httpStatus === 403) {
    triggerEdgeTamperLock(out.errorText ?? "版本标识校验异常");
    return false;
  }

  const armoryPayload = out.data?.armory as EdgeArmoryConfig | undefined;
  if (!out.ok || !out.data || !armoryPayload || !armoryPayload[domain]) {
    state.consecutiveNetMisses += 1;
    state.rateLimitRetryAfterSec = out.retryAfterSec;
    state.lastError = out.errorText ?? "重型系统校准失败";
    // Armory has NO offline config in browser unless grace already holds domain
    if (
      state.consecutiveNetMisses <= 1 &&
      state.core &&
      Boolean(state.armory[domain])
    ) {
      state.status = "grace";
      return true;
    }
    state.status = "network-blocked";
    return false;
  }

  state.status = "active";
  state.consecutiveNetMisses = 0;
  state.rateLimitRetryAfterSec = 0;
  state.lastError = null;
  state.armory = {
    ...state.armory,
    [domain]: armoryPayload[domain],
  };
  const hasArmoryRev = typeof armoryPayload[domain]?.syncRevision === "number";
  if (hasArmoryRev) {
    state.syncRevision = (armoryPayload[domain]?.syncRevision ?? 0) >>> 0;
  }
  if (typeof out.data.kernelSeed === "number") {
    state.kernelSeed = out.data.kernelSeed >>> 0;
    bindKernel(state.kernelSeed, false, true, state.syncRevision);
  } else if (hasArmoryRev) {
    bindKernel(state.kernelSeed, false, true, state.syncRevision);
  }
  pendingRetry = null;
  return true;
}

export async function verifyEdgeSeal(
  bossId: string,
  collectDigests: () => EdgeDigestBundle,
): Promise<boolean> {
  if (state.status === "tamper-locked") return false;
  if (!state.sessionToken) {
    triggerEdgeTamperLock("缺少有效校准凭证");
    return false;
  }

  state.lastCheckpoint = "seal";
  state.lastBossId = bossId;
  pendingRetry = { kind: "seal", arg: bossId, collector: collectDigests };

  const digests = collectDigests();
  if (!digests.cornerOk || !digests.grainOk || !digests.audioOk) {
    triggerEdgeTamperLock("界面标识校验异常");
    return false;
  }

  const out = await postEdgeWithRetries(
    "/v1/seal",
    {
      bossId,
      nonce: makeNonce(),
      ts: Date.now(),
      digests,
    },
    3,
  );

  if (out.httpStatus === 403) {
    triggerEdgeTamperLock(out.errorText ?? "版本标识校验异常");
    return false;
  }

  if (!out.ok || !out.data) {
    state.consecutiveNetMisses += 1;
    state.rateLimitRetryAfterSec = out.retryAfterSec;
    state.lastError = out.errorText ?? "战局封印校准失败";
    if (state.consecutiveNetMisses <= 1 && state.core) {
      state.status = "grace";
      return true;
    }
    state.status = "network-blocked";
    return false;
  }

  state.status = "active";
  state.consecutiveNetMisses = 0;
  state.rateLimitRetryAfterSec = 0;
  state.lastError = null;
  if (typeof out.data.kernelSeed === "number") {
    state.kernelSeed = out.data.kernelSeed >>> 0;
    bindKernel(state.kernelSeed, false, true);
  }
  if (typeof out.data.refreshedExpiresAt === "number") {
    state.expiresAt = out.data.refreshedExpiresAt;
  }
  pendingRetry = null;
  return true;
}

export async function retryEdgeCalibration(
  fallbackCollector: () => EdgeDigestBundle,
): Promise<boolean> {
  if (state.status === "tamper-locked") return false;
  const pending = pendingRetry;
  const collector = pending?.collector ?? fallbackCollector;
  if (!state.sessionToken || !pending || pending.kind === "boot") {
    return verifyEdgeBoot(collector);
  }
  if (pending.kind === "transit") {
    return verifyEdgeTransit(
      pending.arg as "town" | "outland" | "manor",
      collector,
      true,
    );
  }
  if (pending.kind === "armory") {
    return verifyEdgeArmory(
      pending.arg as "tank" | "relics" | "inquisition",
      collector,
      true,
    );
  }
  return verifyEdgeSeal(pending.arg, collector);
}
