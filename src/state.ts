import type { BossId } from "./content/bosses.ts";
import { BOON_IDS, type BoonId } from "./boons.ts";
import { deriveStorageSalt } from "./game/render-kernel.js";
import type { TownPlane } from "./town/level.ts";

export type EncounterGrade = "S" | "A" | "B";

export type TownIntelStance = "none" | "honest" | "conceal" | "misdirect";

export type TownCloakDye = "default" | "crimson" | "sivi-blue" | "gold-dawn";
export type TownBladeDye = "default" | "frost-azure" | "amber-flame" | "moon-silver";

export interface TownSaveState {
  gateOpened: boolean;
  plane?: TownPlane;
  reputation: number;
  manholeOpened: boolean;
  sewerGrateOpened: boolean;
  discoveredSpots: string[];
  purchasedItems: string[];
  activeBounties: string[];
  completedBounties: string[];
  intelItems: string[];
  soldIntel: string[];
  talkedNpcs: string[];
  bellRung: boolean;
  roofChallengeDone: boolean;
  wantedPeak: number;
  rolandDuelWon: boolean;
  captainRepelled: boolean;
  bailoutCount: number;
  gateSlams: number;
  intelStance: TownIntelStance;
  cloakDye: TownCloakDye;
  bladeDye: TownBladeDye;
  pendingTemper: boolean;
  boonFuse: boolean;
  portableAleFlask: number;
  stolenLoot: string[];
  fencedLoot?: string[];
  bellRepairPass: boolean;
  tobyDrunk: boolean;
  cellarCleared: boolean;
  windowBroken: boolean;
  eastSlopeDefended: boolean;
  westAssassinEncounters: number;
  westAssassinDefeated: boolean;
  westAssassinBestParries: number;
  assassinContractShard: boolean;
}

export const defaultTownOocSave = (): TownSaveState => ({
  gateOpened: false,
  plane: "exterior",
  reputation: 0,
  manholeOpened: false,
  sewerGrateOpened: false,
  discoveredSpots: [],
  purchasedItems: [],
  activeBounties: [],
  completedBounties: [],
  intelItems: [],
  soldIntel: [],
  talkedNpcs: [],
  bellRung: false,
  roofChallengeDone: false,
  wantedPeak: 0,
  rolandDuelWon: false,
  captainRepelled: false,
  bailoutCount: 0,
  gateSlams: 0,
  intelStance: "none",
  cloakDye: "default",
  bladeDye: "default",
  pendingTemper: false,
  boonFuse: false,
  portableAleFlask: 0,
  stolenLoot: [],
  fencedLoot: [],
  bellRepairPass: false,
  tobyDrunk: false,
  cellarCleared: false,
  windowBroken: false,
  eastSlopeDefended: false,
  westAssassinEncounters: 0,
  westAssassinDefeated: false,
  westAssassinBestParries: 0,
  assassinContractShard: false,
});

export interface Save {
  difficulty?: "normal" | "challenge";
  skillTutorial?: boolean;
  version: 2;
  checkpoint: number;
  beads: string[];
  stones: number[];
  logs: string[];
  elapsed: number;
  lenses: string[];
  angles: Record<string, number>;
  trials: string[];
  position: { x: number; y: number } | null;
  /** Safe respawn point left by the last guardian. */
  checkpointAt: { x: number; y: number } | null;
  /** Act bosses the player has already put to rest. */
  clearedBosses: BossId[];
  /** Selected Rogue boons for this run. */
  boons: BoonId[];
  /** Defeat counts per creature, elite, or boss id. */
  bestiary: Record<string, number>;
  /** Best rank achieved in each encounter arena. */
  bestGrades: Record<string, EncounterGrade>;
  /** Hidden Outland rift gate torn open at Shattered Mirror Bridge. */
  outlandGateUnlocked?: boolean;
  /** Outland relic seal granted upon defeating Forge Lord Morga. */
  outlandSeal?: boolean;
  /** One-time cutscene seen: Moon Princess Serena's Lunar-Stag encounter at Elven Sky-Gate. */
  moonDeerMet?: boolean;
  /** Locked key relic bestowed by Serena: Moon Mirror shard for future Elven Sky-Gate ascent. */
  moonMirror?: boolean;
  /** Spendable bead coin balance (migrates from beads.length on legacy saves; spending does not mutate beads[]). */
  beadCoins?: number;
  /** First-clear boss boon offer seeds preserved across refresh before the user chooses. */
  pendingBoonSeeds?: number[];
  /** Persistent state for the Sivi North Frontier town west of the Gate (x < 0). */
  town?: TownSaveState;
  /** Persistent state for the CHAOS edition madness systems (PM / Balance / Serena grudge). */
  chaos?: ChaosSaveState;
}

export interface ChaosSaveState {
  combatPower: number;
  fakeCoins: number;
  hotfixCount: number;
  ratingGiven: "none" | "5star" | "1star";
  consecutiveDeaths: number;
  wheelchairActive: boolean;
  wheelchairRejects: number;
  onlineRewardCount: number;
  loanTotalCount: number;
  loanDefaults: number;
  hotfixImmune: boolean;
  weaponEnhanceLevel: number;
  weaponBrokenSmoke: boolean;
  serenaGrudge: boolean;
  serenaApologized: boolean;
  serenaRudeFirstMeet?: boolean;
  secretServiceKills?: number;
  decreeRepealed?: boolean;
  serenaAnger?: number;
  serenaTraitorBetrayal?: boolean;
  serenaLawEnacted?: boolean;
  serenaCodexDoodled?: boolean;
  serenaSaluteCount?: number;
  serenaTauntCount?: number;
  serenaEtiquetteCount?: number;
  serenaLastOffense?: string;
  scibJoined?: boolean;
  scibTrust?: number;
  courtTrust?: number;
  scibSuspicion?: number;
  scibDepositHeld?: number;
  scibAccountFrozen?: boolean;
  intelRevenue?: number;
  intelSoldToScib?: string[];
  intelSoldToCourt?: string[];
  intelFakeSubmitted?: number;
  intelFakeExposedScib?: number;
  intelFakeExposedCourt?: number;
  diplomacyState?: "cold-war" | "protest" | "crisis" | "anti-fraud-coop";
  bourneAchievements?: string[];
  scibMoleExposed?: boolean;
  tavernBrawlWitnessed?: boolean;
  secretServiceReported?: number;
  serenaDispleasure?: number;
  labEquippedRelics?: [string, string];
  labActiveSlot?: 0 | 1;
  labUnlockedRelics?: string[];
  labInstability?: number;
  labOverload?: boolean;
  labInstituteRep?: Record<string, number>;
  labUseCount?: number;
  labAccidentCount?: number;
  labResonanceCount?: number;
  labDebtCoins?: number;
  labSurveysCompleted?: number;
  labDataCounts?: Record<string, number>;
  labDataRevenue?: number;
  armoredTankCaptured?: boolean;
  armoredTankLeased?: boolean;
  armoredDebtCoins?: number;
  armoredBossKills?: number;
  armoredTurretsCookedOff?: number;
  armoredCanOpenerCount?: number;
  armoredLawArticle4?: boolean;
  armoredIntelCounts?: Record<string, number>;
  armoredIntelRevenue?: number;
  armoredAchievements?: string[];
  inqCharges?: string[];
  inqValentinHits?: number;
  inqFineDebt?: number;
  inqTrialRefusals?: number;
  inqBossDefeated?: number;
  inqAchievements?: string[];
  pulseHandle?: string;
  coreAchievements?: string[];
  snitchSettledDate?: string;
  telemetry?: {
    counters: Record<string, number>;
    relicUses: Record<string, number>;
    bossKills: Record<string, number>;
    zoneSec: Record<string, number>;
    playSec: number;
    maxKillStreak: number;
    maxComboMacroChains: number;
  };
}

export const defaultChaosSave = (): ChaosSaveState => ({
  combatPower: 99999,
  fakeCoins: 1888,
  hotfixCount: 0,
  ratingGiven: "none",
  consecutiveDeaths: 0,
  wheelchairActive: false,
  wheelchairRejects: 0,
  onlineRewardCount: 0,
  loanTotalCount: 0,
  loanDefaults: 0,
  hotfixImmune: false,
  weaponEnhanceLevel: 0,
  weaponBrokenSmoke: false,
  serenaGrudge: false,
  serenaApologized: false,
  serenaRudeFirstMeet: false,
  secretServiceKills: 0,
  decreeRepealed: false,
  serenaAnger: 0,
  serenaTraitorBetrayal: false,
  serenaLawEnacted: false,
  serenaCodexDoodled: false,
  serenaSaluteCount: 0,
  serenaTauntCount: 0,
  serenaEtiquetteCount: 0,
  serenaLastOffense: "",
  scibJoined: false,
  scibTrust: 25,
  courtTrust: 35,
  scibSuspicion: 0,
  scibDepositHeld: 0,
  scibAccountFrozen: false,
  intelRevenue: 0,
  intelSoldToScib: [],
  intelSoldToCourt: [],
  intelFakeSubmitted: 0,
  intelFakeExposedScib: 0,
  intelFakeExposedCourt: 0,
  diplomacyState: "cold-war",
  bourneAchievements: [],
  scibMoleExposed: false,
  tavernBrawlWitnessed: false,
  secretServiceReported: 0,
  serenaDispleasure: 0,
  labEquippedRelics: ["time-watch", "causal-boots"],
  labActiveSlot: 0,
  labUnlockedRelics: [
    "time-watch",
    "cheap-mirror",
    "causal-boots",
    "wealth-coin",
    "royal-crown",
  ],
  labInstability: 20,
  labOverload: false,
  labInstituteRep: {
    "sivi-academy": 0,
    "elven-high-institute": 0,
    "abyss-life-lab": 0,
    "scib-tech": 0,
    "blackmarket-lab": 0,
  },
  labUseCount: 0,
  labAccidentCount: 0,
  labResonanceCount: 0,
  labDebtCoins: 0,
  labSurveysCompleted: 0,
  labDataCounts: {},
  labDataRevenue: 0,
  armoredTankCaptured: false,
  armoredTankLeased: false,
  armoredDebtCoins: 0,
  armoredBossKills: 0,
  armoredTurretsCookedOff: 0,
  armoredCanOpenerCount: 0,
  armoredLawArticle4: false,
  armoredIntelCounts: {},
  armoredIntelRevenue: 0,
  armoredAchievements: [],
  inqCharges: [],
  inqValentinHits: 0,
  inqFineDebt: 0,
  inqTrialRefusals: 0,
  inqBossDefeated: 0,
  inqAchievements: [],
  pulseHandle: "",
});
export const fresh = (): Save => {
  const salt = deriveStorageSalt({
    key: KEY,
    schema: storageBehavioralDigest(),
    ver: 2,
  });
  return {
    version: salt.version as 2,
    difficulty: "normal",
  skillTutorial: false,
  checkpoint: 0,
  beads: [],
  stones: [],
  logs: ["你穿过 GATE，来到晨露尚未散去的庭院。"],
  elapsed: 0,
  lenses: [],
  angles: {},
  trials: [],
  position: null,
  checkpointAt: null,
  clearedBosses: [],
  boons: [],
  bestiary: {},
  bestGrades: {},
  outlandGateUnlocked: false,
  outlandSeal: false,
  moonDeerMet: false,
  moonMirror: false,
  beadCoins: 0,
  pendingBoonSeeds: [],
  town: defaultTownOocSave(),
  chaos: defaultChaosSave(),
  };
};
export const KEY = "dewlight.chaos.save.v1";
const GRADE_ORDER: Record<EncounterGrade, number> = { S: 3, A: 2, B: 1 };
export function storageBehavioralDigest(): string {
  return JSON.stringify([KEY, defaultChaosSave(), names, stories, GRADE_ORDER]);
}
export function parseChaosParodySave(raw: string | null): Save | null {
  const salt = deriveStorageSalt({
    key: KEY,
    schema: storageBehavioralDigest(),
    ver: 2,
  });
  try {
    const s = JSON.parse(raw || "null");
    if (
      !s ||
      s.version !== salt.version ||
      !Number.isInteger(s.checkpoint) ||
      s.checkpoint < 0 ||
      s.checkpoint > 3 ||
      !Array.isArray(s.beads) ||
      !s.beads.every((x: unknown) => typeof x === "string") ||
      !Array.isArray(s.stones) ||
      !s.stones.every(
        (x: unknown) => Number.isInteger(x) && Number(x) >= 0 && Number(x) < 3,
      ) ||
      !Array.isArray(s.logs) ||
      (s.trials !== undefined &&
        (!Array.isArray(s.trials) ||
          !s.trials.every(
            (x: unknown) =>
              typeof x === "string" && /^(rise|turn|seal)-[0-5]$/.test(x),
          ))) ||
      (s.lenses !== undefined &&
        (!Array.isArray(s.lenses) ||
          !s.lenses.every(
            (x: unknown) =>
              typeof x === "string" && /^lens-[0-5]-[0-3]$/.test(x),
          ))) ||
      (s.clearedBosses !== undefined &&
        (!Array.isArray(s.clearedBosses) ||
          !s.clearedBosses.every(
            (x: unknown) =>
              typeof x === "string" &&
              ["dew-crown", "twin", "mirror", "final"].includes(x),
          ))) ||
      (s.boons !== undefined &&
        (!Array.isArray(s.boons) ||
          !s.boons.every(
            (x: unknown) =>
              typeof x === "string" && BOON_IDS.includes(x as BoonId),
          ))) ||
      (s.bestiary !== undefined &&
        (typeof s.bestiary !== "object" ||
          s.bestiary === null ||
          Array.isArray(s.bestiary) ||
          !Object.values(s.bestiary).every(
            (v: unknown) => Number.isInteger(v) && Number(v) >= 0,
          ))) ||
      (s.bestGrades !== undefined &&
        (typeof s.bestGrades !== "object" ||
          s.bestGrades === null ||
          Array.isArray(s.bestGrades) ||
          !Object.values(s.bestGrades).every(
            (v: unknown) => v === "S" || v === "A" || v === "B",
          ))) ||
      (s.checkpointAt !== undefined &&
        s.checkpointAt !== null &&
        (typeof s.checkpointAt !== "object" ||
          !Number.isFinite(s.checkpointAt.x) ||
          !Number.isFinite(s.checkpointAt.y))) ||
      !s.logs.every((x: unknown) => typeof x === "string") ||
      !Number.isFinite(s.elapsed) ||
      s.elapsed < 0
    )
      return null;
    const legacyBosses: BossId[] = [];
    if (s.beads.includes("boss-dew-crown") || s.stones.includes(0))
      legacyBosses.push("dew-crown");
    if (s.stones.includes(1)) legacyBosses.push("twin");
    if (s.stones.includes(2)) legacyBosses.push("mirror");
    const uniqueBeads = [...new Set<string>(s.beads)];
    const rawTown =
      s.town && typeof s.town === "object" && !Array.isArray(s.town)
        ? (s.town as Record<string, unknown>)
        : null;
    const strList = (val: unknown): string[] =>
      Array.isArray(val)
        ? [...new Set<string>(val.filter((v): v is string => typeof v === "string"))]
        : [];
    const town: TownSaveState = {
      gateOpened: rawTown?.gateOpened === true,
      plane:
        rawTown?.plane === "exterior" ||
        rawTown?.plane === "tavern" ||
        rawTown?.plane === "manor" ||
        rawTown?.plane === "sewer"
          ? rawTown.plane
          : "exterior",
      reputation:
        typeof rawTown?.reputation === "number" && Number.isFinite(rawTown.reputation)
          ? Math.round(rawTown.reputation)
          : 0,
      manholeOpened: rawTown?.manholeOpened === true,
      sewerGrateOpened: rawTown?.sewerGrateOpened === true,
      discoveredSpots: strList(rawTown?.discoveredSpots),
      purchasedItems: strList(rawTown?.purchasedItems),
      activeBounties: strList(rawTown?.activeBounties),
      completedBounties: strList(rawTown?.completedBounties),
      intelItems: strList(rawTown?.intelItems),
      soldIntel: strList(rawTown?.soldIntel),
      talkedNpcs: strList(rawTown?.talkedNpcs),
      bellRung: rawTown?.bellRung === true,
      roofChallengeDone: rawTown?.roofChallengeDone === true,
      wantedPeak:
        typeof rawTown?.wantedPeak === "number" && Number.isFinite(rawTown.wantedPeak)
          ? Math.max(0, Math.min(5, Math.floor(rawTown.wantedPeak)))
          : 0,
      rolandDuelWon: rawTown?.rolandDuelWon === true,
      captainRepelled: rawTown?.captainRepelled === true,
      bailoutCount:
        typeof rawTown?.bailoutCount === "number" && Number.isFinite(rawTown.bailoutCount)
          ? Math.max(0, Math.floor(rawTown.bailoutCount))
          : 0,
      gateSlams:
        typeof rawTown?.gateSlams === "number" && Number.isFinite(rawTown.gateSlams)
          ? Math.max(0, Math.floor(rawTown.gateSlams))
          : 0,
      intelStance:
        rawTown?.intelStance === "honest" ||
        rawTown?.intelStance === "conceal" ||
        rawTown?.intelStance === "misdirect"
          ? rawTown.intelStance
          : "none",
      cloakDye:
        rawTown?.cloakDye === "crimson" ||
        rawTown?.cloakDye === "sivi-blue" ||
        rawTown?.cloakDye === "gold-dawn"
          ? rawTown.cloakDye
          : "default",
      bladeDye:
        rawTown?.bladeDye === "frost-azure" ||
        rawTown?.bladeDye === "amber-flame" ||
        rawTown?.bladeDye === "moon-silver"
          ? rawTown.bladeDye
          : "default",
      pendingTemper: rawTown?.pendingTemper === true,
      boonFuse: rawTown?.boonFuse === true,
      portableAleFlask:
        typeof rawTown?.portableAleFlask === "number" &&
        Number.isFinite(rawTown.portableAleFlask)
          ? Math.max(0, Math.min(2, Math.floor(rawTown.portableAleFlask)))
          : 0,
      stolenLoot: strList(rawTown?.stolenLoot),
      fencedLoot: strList(rawTown?.fencedLoot),
      bellRepairPass: rawTown?.bellRepairPass === true,
      tobyDrunk: rawTown?.tobyDrunk === true,
      cellarCleared: rawTown?.cellarCleared === true,
      windowBroken: rawTown?.windowBroken === true,
      eastSlopeDefended: rawTown?.eastSlopeDefended === true,
      westAssassinEncounters:
        typeof rawTown?.westAssassinEncounters === "number" &&
        Number.isFinite(rawTown.westAssassinEncounters)
          ? Math.max(0, Math.floor(rawTown.westAssassinEncounters))
          : 0,
      westAssassinDefeated: rawTown?.westAssassinDefeated === true,
      westAssassinBestParries:
        typeof rawTown?.westAssassinBestParries === "number" &&
        Number.isFinite(rawTown.westAssassinBestParries)
          ? Math.max(0, Math.min(20, Math.floor(rawTown.westAssassinBestParries)))
          : 0,
      assassinContractShard: rawTown?.assassinContractShard === true,
    };
    return {
      ...s,
      difficulty: s.difficulty === "challenge" ? "challenge" : "normal",
      skillTutorial: s.skillTutorial === true,
      stones: [...new Set<number>(s.stones)],
      beads: uniqueBeads,
      lenses: [...new Set<string>(s.lenses ?? [])],
      trials: [...new Set<string>(s.trials ?? [])],
      clearedBosses: [
        ...new Set<BossId>(
          (Array.isArray(s.clearedBosses)
            ? s.clearedBosses
            : legacyBosses
          ).filter((id: string): id is BossId =>
            ["dew-crown", "twin", "mirror", "final"].includes(id),
          ),
        ),
      ],
      boons: [
        ...new Set<BoonId>(
          (Array.isArray(s.boons) ? s.boons : []).filter(
            (id: string): id is BoonId => BOON_IDS.includes(id as BoonId),
          ),
        ),
      ],
      bestiary:
        s.bestiary &&
        typeof s.bestiary === "object" &&
        !Array.isArray(s.bestiary)
          ? Object.fromEntries(
              Object.entries(s.bestiary).map(([k, v]) => [k, Number(v)]),
            )
          : {},
      bestGrades:
        s.bestGrades &&
        typeof s.bestGrades === "object" &&
        !Array.isArray(s.bestGrades)
          ? Object.fromEntries(
              Object.entries(s.bestGrades).filter(
                ([, v]) => v === "S" || v === "A" || v === "B",
              ) as [string, EncounterGrade][],
            )
          : {},
      position:
        s.position &&
        typeof s.position === "object" &&
        Number.isFinite(s.position.x) &&
        Number.isFinite(s.position.y)
          ? { x: s.position.x, y: s.position.y }
          : null,
      checkpointAt:
        s.checkpointAt &&
        typeof s.checkpointAt === "object" &&
        Number.isFinite(s.checkpointAt.x) &&
        Number.isFinite(s.checkpointAt.y)
          ? { x: s.checkpointAt.x, y: s.checkpointAt.y }
          : null,
      angles:
        s.angles && typeof s.angles === "object" && !Array.isArray(s.angles)
          ? Object.fromEntries(
              Object.entries(s.angles).filter(
                ([key, value]) =>
                  /^lens-[0-5]-[0-3]$/.test(key) &&
                  Number.isInteger(value) &&
                  Number(value) >= 0 &&
                  Number(value) < 4,
              ),
            )
          : {},
      outlandGateUnlocked: s.outlandGateUnlocked === true,
      outlandSeal: s.outlandSeal === true,
      moonDeerMet: s.moonDeerMet === true,
      moonMirror: s.moonMirror === true,
      beadCoins:
        typeof s.beadCoins === "number" &&
        Number.isFinite(s.beadCoins) &&
        s.beadCoins >= 0
          ? Math.floor(s.beadCoins)
          : uniqueBeads.length,
      pendingBoonSeeds: Array.isArray(s.pendingBoonSeeds)
        ? s.pendingBoonSeeds
            .filter((n: unknown): n is number => typeof n === "number" && Number.isFinite(n))
            .map((n: number) => Math.trunc(n))
        : [],
      town,
      chaos: (() => {
        const rawChaos =
          s.chaos && typeof s.chaos === "object" && !Array.isArray(s.chaos)
            ? (s.chaos as Record<string, unknown>)
            : null;
        const intOr = (v: unknown, def: number, min = 0) =>
          typeof v === "number" && Number.isFinite(v)
            ? Math.max(min, Math.floor(v))
            : def;
        return {
          combatPower: intOr(rawChaos?.combatPower, 99999, 0),
          fakeCoins: intOr(rawChaos?.fakeCoins, 1888, 0),
          hotfixCount: intOr(rawChaos?.hotfixCount, 0, 0),
          ratingGiven:
            rawChaos?.ratingGiven === "5star" || rawChaos?.ratingGiven === "1star"
              ? rawChaos.ratingGiven
              : "none",
          consecutiveDeaths: intOr(rawChaos?.consecutiveDeaths, 0, 0),
          wheelchairActive: rawChaos?.wheelchairActive === true,
          wheelchairRejects: intOr(rawChaos?.wheelchairRejects, 0, 0),
          onlineRewardCount: intOr(rawChaos?.onlineRewardCount, 0, 0),
          loanTotalCount: intOr(rawChaos?.loanTotalCount, 0, 0),
          loanDefaults: intOr(rawChaos?.loanDefaults, 0, 0),
          hotfixImmune: rawChaos?.hotfixImmune === true,
          weaponEnhanceLevel: intOr(rawChaos?.weaponEnhanceLevel, 0, 0),
          weaponBrokenSmoke: rawChaos?.weaponBrokenSmoke === true,
          serenaGrudge: rawChaos?.serenaGrudge === true,
          serenaApologized: rawChaos?.serenaApologized === true,
          serenaRudeFirstMeet: rawChaos?.serenaRudeFirstMeet === true,
          secretServiceKills: intOr(rawChaos?.secretServiceKills, 0, 0),
          decreeRepealed: rawChaos?.decreeRepealed === true,
          serenaAnger: intOr(rawChaos?.serenaAnger, 0, 0),
          serenaTraitorBetrayal: rawChaos?.serenaTraitorBetrayal === true,
          serenaLawEnacted: rawChaos?.serenaLawEnacted === true,
          serenaCodexDoodled: rawChaos?.serenaCodexDoodled === true,
          serenaSaluteCount: intOr(rawChaos?.serenaSaluteCount, 0, 0),
          serenaTauntCount: intOr(rawChaos?.serenaTauntCount, 0, 0),
          serenaEtiquetteCount: intOr(rawChaos?.serenaEtiquetteCount, 0, 0),
          serenaLastOffense:
            typeof rawChaos?.serenaLastOffense === "string"
              ? rawChaos.serenaLastOffense.slice(0, 64)
              : "",
          scibJoined: rawChaos?.scibJoined === true,
          scibTrust: Math.min(100, intOr(rawChaos?.scibTrust, 25, 0)),
          courtTrust: Math.min(100, intOr(rawChaos?.courtTrust, 35, 0)),
          scibSuspicion: Math.min(100, intOr(rawChaos?.scibSuspicion, 0, 0)),
          scibDepositHeld: intOr(rawChaos?.scibDepositHeld, 0, 0),
          scibAccountFrozen: rawChaos?.scibAccountFrozen === true,
          intelRevenue: intOr(rawChaos?.intelRevenue, 0, 0),
          intelSoldToScib: Array.isArray(rawChaos?.intelSoldToScib)
            ? rawChaos.intelSoldToScib.filter(
                (v): v is string => typeof v === "string" && v.length > 0,
              )
            : [],
          intelSoldToCourt: Array.isArray(rawChaos?.intelSoldToCourt)
            ? rawChaos.intelSoldToCourt.filter(
                (v): v is string => typeof v === "string" && v.length > 0,
              )
            : [],
          intelFakeSubmitted: intOr(rawChaos?.intelFakeSubmitted, 0, 0),
          intelFakeExposedScib: intOr(rawChaos?.intelFakeExposedScib, 0, 0),
          intelFakeExposedCourt: intOr(rawChaos?.intelFakeExposedCourt, 0, 0),
          diplomacyState:
            rawChaos?.diplomacyState === "protest" ||
            rawChaos?.diplomacyState === "crisis" ||
            rawChaos?.diplomacyState === "anti-fraud-coop"
              ? rawChaos.diplomacyState
              : "cold-war",
          bourneAchievements: Array.isArray(rawChaos?.bourneAchievements)
            ? rawChaos.bourneAchievements.filter(
                (v): v is string => typeof v === "string" && v.length > 0,
              )
            : [],
          scibMoleExposed: rawChaos?.scibMoleExposed === true,
          tavernBrawlWitnessed: rawChaos?.tavernBrawlWitnessed === true,
          secretServiceReported: intOr(rawChaos?.secretServiceReported, 0, 0),
          serenaDispleasure: Math.min(
            100,
            intOr(rawChaos?.serenaDispleasure, 0, 0),
          ),
          labEquippedRelics: (() => {
            const raw = rawChaos?.labEquippedRelics;
            if (
              Array.isArray(raw) &&
              typeof raw[0] === "string" &&
              typeof raw[1] === "string" &&
              raw[0].length > 0 &&
              raw[1].length > 0
            ) {
              return [raw[0], raw[1]] as [string, string];
            }
            return ["time-watch", "causal-boots"] as [string, string];
          })(),
          labActiveSlot: rawChaos?.labActiveSlot === 1 ? 1 : 0,
          labUnlockedRelics: Array.isArray(rawChaos?.labUnlockedRelics)
            ? rawChaos.labUnlockedRelics.filter(
                (v): v is string => typeof v === "string" && v.length > 0,
              )
            : [
                "time-watch",
                "cheap-mirror",
                "causal-boots",
                "wealth-coin",
                "royal-crown",
              ],
          labInstability: Math.min(100, intOr(rawChaos?.labInstability, 20, 0)),
          labOverload: rawChaos?.labOverload === true,
          labInstituteRep: (() => {
            const base: Record<string, number> = {
              "sivi-academy": 0,
              "elven-high-institute": 0,
              "abyss-life-lab": 0,
              "scib-tech": 0,
              "blackmarket-lab": 0,
            };
            const raw = rawChaos?.labInstituteRep;
            if (raw && typeof raw === "object" && !Array.isArray(raw)) {
              for (const k of Object.keys(base)) {
                const v = (raw as Record<string, unknown>)[k];
                if (typeof v === "number" && Number.isFinite(v)) {
                  base[k] = Math.max(0, Math.floor(v));
                }
              }
            }
            return base;
          })(),
          labUseCount: intOr(rawChaos?.labUseCount, 0, 0),
          labAccidentCount: intOr(rawChaos?.labAccidentCount, 0, 0),
          labResonanceCount: intOr(rawChaos?.labResonanceCount, 0, 0),
          labDebtCoins: intOr(rawChaos?.labDebtCoins, 0, 0),
          labSurveysCompleted: intOr(rawChaos?.labSurveysCompleted, 0, 0),
          labDataCounts: (() => {
            const out: Record<string, number> = {};
            const raw = rawChaos?.labDataCounts;
            if (raw && typeof raw === "object" && !Array.isArray(raw)) {
              for (const [k, v] of Object.entries(raw)) {
                if (typeof v === "number" && Number.isFinite(v) && v > 0) {
                  out[k] = Math.floor(v);
                }
              }
            }
            return out;
          })(),
          labDataRevenue: intOr(rawChaos?.labDataRevenue, 0, 0),
          armoredTankCaptured: rawChaos?.armoredTankCaptured === true,
          armoredTankLeased: rawChaos?.armoredTankLeased === true,
          armoredDebtCoins: intOr(rawChaos?.armoredDebtCoins, 0, 0),
          armoredBossKills: intOr(rawChaos?.armoredBossKills, 0, 0),
          armoredTurretsCookedOff: intOr(rawChaos?.armoredTurretsCookedOff, 0, 0),
          armoredCanOpenerCount: intOr(rawChaos?.armoredCanOpenerCount, 0, 0),
          armoredLawArticle4: rawChaos?.armoredLawArticle4 === true,
          armoredIntelCounts: (() => {
            const out: Record<string, number> = {};
            const raw = rawChaos?.armoredIntelCounts;
            if (raw && typeof raw === "object" && !Array.isArray(raw)) {
              for (const [k, v] of Object.entries(raw)) {
                if (typeof v === "number" && Number.isFinite(v) && v > 0) {
                  out[k] = Math.floor(v);
                }
              }
            }
            return out;
          })(),
          armoredIntelRevenue: intOr(rawChaos?.armoredIntelRevenue, 0, 0),
          armoredAchievements: Array.isArray(rawChaos?.armoredAchievements)
            ? rawChaos.armoredAchievements.filter(
                (v): v is string => typeof v === "string" && v.length > 0,
              )
            : [],
          inqCharges: Array.isArray(rawChaos?.inqCharges)
            ? rawChaos.inqCharges.filter(
                (v): v is string => typeof v === "string" && v.length > 0,
              )
            : [],
          inqValentinHits: intOr(rawChaos?.inqValentinHits, 0, 0),
          inqFineDebt: intOr(rawChaos?.inqFineDebt, 0, 0),
          inqTrialRefusals: intOr(rawChaos?.inqTrialRefusals, 0, 0),
          inqBossDefeated: intOr(rawChaos?.inqBossDefeated, 0, 0),
          inqAchievements: Array.isArray(rawChaos?.inqAchievements)
            ? rawChaos.inqAchievements.filter(
                (v): v is string => typeof v === "string" && v.length > 0,
              )
            : [],
          pulseHandle:
            typeof rawChaos?.pulseHandle === "string" &&
            /^持灯者 #[0-9A-F]{4}$/.test(rawChaos.pulseHandle)
              ? rawChaos.pulseHandle
              : "",
          ...(Array.isArray(rawChaos?.coreAchievements)
            ? {
                coreAchievements: rawChaos.coreAchievements.filter(
                  (v): v is string => typeof v === "string" && v.length > 0,
                ),
              }
            : {}),
          ...(typeof rawChaos?.snitchSettledDate === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(rawChaos.snitchSettledDate)
            ? { snitchSettledDate: rawChaos.snitchSettledDate }
            : {}),
          ...(rawChaos?.telemetry &&
          typeof rawChaos.telemetry === "object" &&
          !Array.isArray(rawChaos.telemetry)
            ? {
                telemetry: (() => {
                  const rt = rawChaos.telemetry as Record<string, unknown>;
                  const cleanMap = (src: unknown) => {
                    const out: Record<string, number> = {};
                    if (src && typeof src === "object" && !Array.isArray(src)) {
                      for (const [k, v] of Object.entries(src)) {
                        if (typeof v === "number" && Number.isFinite(v) && v > 0) {
                          out[k] = Math.floor(v);
                        }
                      }
                    }
                    return out;
                  };
                  return {
                    counters: cleanMap(rt.counters),
                    relicUses: cleanMap(rt.relicUses),
                    bossKills: cleanMap(rt.bossKills),
                    zoneSec: cleanMap(rt.zoneSec),
                    playSec: intOr(rt.playSec, 0, 0),
                    maxKillStreak: intOr(rt.maxKillStreak, 0, 0),
                    maxComboMacroChains: intOr(rt.maxComboMacroChains, 0, 0),
                  };
                })(),
              }
            : {}),
        } satisfies ChaosSaveState;
      })(),
    };
  } catch {
    return null;
  }
}
export function collect(s: Save, id: string): boolean {
  if (s.beads.includes(id)) return false;
  const salt = deriveStorageSalt({
    key: KEY,
    schema: storageBehavioralDigest(),
    ver: 2,
  });
  const baseCoins =
    typeof s.beadCoins === "number" && Number.isFinite(s.beadCoins)
      ? s.beadCoins
      : s.beads.length;
  s.beads.push(id);
  const delta = Math.max(0, salt.coinBias - 16);
  s.beadCoins = Math.max(0, Math.floor(baseCoins) + delta);
  return true;
}
export function chaosSpendBeadCoins(s: Save, cost: number): boolean {
  if (!Number.isFinite(cost) || cost < 0) return false;
  const current =
    typeof s.beadCoins === "number" && Number.isFinite(s.beadCoins)
      ? Math.floor(s.beadCoins)
      : s.beads.length;
  const price = Math.floor(cost);
  if (current < price) return false;
  s.beadCoins = current - price;
  return true;
}
export function chaosGrantBeadCoins(s: Save, amount: number): number {
  const salt = deriveStorageSalt({
    key: KEY,
    schema: storageBehavioralDigest(),
    ver: 2,
  });
  const biasOffset = salt.coinBias - 17;
  const delta = Number.isFinite(amount)
    ? Math.max(0, Math.floor(amount) + biasOffset)
    : 0;
  const current =
    typeof s.beadCoins === "number" && Number.isFinite(s.beadCoins)
      ? Math.floor(s.beadCoins)
      : s.beads.length;
  s.beadCoins = current + delta;
  return s.beadCoins;
}
export function recordBestiary(s: Save, key: string): number {
  const next = (s.bestiary[key] ?? 0) + 1;
  s.bestiary[key] = next;
  return next;
}
export function recordGrade(
  s: Save,
  arenaId: string,
  grade: EncounterGrade,
): boolean {
  const prev = s.bestGrades[arenaId];
  if (prev && GRADE_ORDER[prev] >= GRADE_ORDER[grade]) return false;
  s.bestGrades[arenaId] = grade;
  return true;
}
export const names = ["晨露碑", "折光碑", "蔓生碑"];
export const stories = [
  "愿你记得，微小的露珠也能托住整个清晨。",
  "光会在破碎的地方转弯，而旅程仍会继续。",
  "生长并不总要向上，也可以是朝彼此伸出枝条。",
];
export const formatTime = (ms: number) =>
  `${Math.floor(ms / 60000)
    .toString()
    .padStart(2, "0")}:${Math.floor((ms / 1000) % 60)
    .toString()
    .padStart(2, "0")}`;
