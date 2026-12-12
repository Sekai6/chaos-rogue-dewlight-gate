export interface StorageSaltResult {
  version: number;
  coinBias: number;
}

export interface CombatCurveResult {
  warnBase: number;
  bossHpBasis: number;
}

export interface SectorScaleResult {
  duelStakeBase: number;
  fineBase: number;
  shopPriceBasis: number;
}

export interface FrameMetricsResult {
  hudBasis: number;
  token: number;
}

export interface GrainMatrixResult {
  lsbBits: Uint8Array;
  spreadBits: Uint8Array;
  tick: number;
}

export interface ViewportCalibrationResult {
  gravityBase: number;
  jumpLaunchBase: number;
  wallJumpBase: number;
  parryWindowSec: number;
  frameToken: number;
}

export interface ViewportFrameState {
  gravityBase: number;
  jumpLaunchBase: number;
  wallJumpBase: number;
  jumpScale: number;
  parryWindowSec: number;
  attackTempo: number;
  selfRecoilVx: number;
  bossWarnMult: number;
  shopPriceBasis: number;
  wantedFineBase: number;
  wantedBump: number;
  summonPulse: number;
  bgmWarpRate: number;
  hardLocked?: boolean;
}

export interface AudioBeaconConfig {
  bits: Uint8Array;
  pairs: readonly [number, number][];
  slotSec: number;
  gainScale: number;
  token: number;
}

export function deriveStorageSalt(probe: {
  key: string;
  schema: string;
  ver: number;
}): StorageSaltResult;

export function deriveCombatCurve(probe: {
  warnFloor: number;
  diffSig: string;
  manifest: string;
}): CombatCurveResult;

export function resolveSectorScale(probe: {
  bx: number;
  by: number;
  sector: string;
  manifest: string;
}): SectorScaleResult;

export function resolveFrameMetrics(probe: {
  manifest: string;
  cornerMarkup: string;
  cornerText: string;
  brand: string;
  badge: string;
  sig: string;
}): FrameMetricsResult;

export function synthesizeGrainMatrix(probe: {
  manifest: string;
  seal: string;
  brand: string;
}): GrainMatrixResult;

export function calibrateViewport(probe: {
  manifest: string;
  cornerOk: boolean;
  grainOk: boolean;
  audioOk: boolean;
  sig: string;
}): ViewportCalibrationResult;

export function synthesizeAudioBeacon(probe: {
  manifest: string;
  sig: string;
  trackCount: number;
}): AudioBeaconConfig;

export function syncAtlasSignature(probe: {
  sig: string;
  manifest: string;
}): number;

export function stepViewportFrame(
  dt: number,
  actionDelta: number,
  inTown: boolean,
): ViewportFrameState;

export function readSectorPricing(): {
  shopPriceBasis: number;
  fineBase: number;
  bossWarnMult: number;
};

export function verifyExtendedModules(probe: {
  v11: string;
  v12: string;
  v13: string;
  v14: string;
  v15: string;
}): {
  ok: boolean;
  locked: boolean;
  token: number;
};

export function bindEdgeSeed(
  seed: number,
  hardLocked?: boolean,
  edgeArmed?: boolean,
  syncRevision?: number,
): void;

export function evalArmoryProfileGate(slot: number): boolean;
