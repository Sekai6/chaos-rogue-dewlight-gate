import { SkillRuntime } from "@dewlight/action-skill";
import { skillContains } from "@dewlight/action-skill";
import {
  MOVES,
  PARRY,
  PARRY_ENERGY,
  PARRY_WINDOW,
  SKILLS,
  SKILL_IDS,
  SECOND_STAGE,
  isArmorBreakingMove,
  isSkill,
  nextAttack,
  skillBlockText,
  type MoveId,
  type SkillId,
  type SkillPose,
} from "./content/skills.ts";
import type { SkillEvent, SkillHit } from "@dewlight/action-skill";
import type { Difficulty, DewGuardianOoc } from "./boss";
import { SkillArt } from "./skill-art";
import { IntentSelector, type IntentTarget } from "@dewlight/action-a";
import Phaser from "phaser";
import "./style.css";
import { WebGPUCompositor } from "./webgpu";
import { ArtDirector } from "./art";
import { worldXVisualTheme } from "./canopy-theme";
import { JourneyCamera } from "./camera";
import { WindArt } from "./wind-art";
import { sampleWind, windZones } from "./wind";
import { guideLanding, type GuideObjective } from "./navigation";
import { recordWindTrial } from "./trials";
import { GuideArt } from "./guide-art";
import { parsePreferences } from "./preferences";
import { BgmPlayer, resolveBgmCue, type BgmCue, type BgmTrackId } from "./bgm";
import {
  buildChaosCodexEntries,
  chaosFilterCodexEntries,
  type CodexCategoryId,
} from "./codex-data";
import { renderCodexParodyBody } from "./codex-ui";
import {
  BOONS,
  SYNERGIES,
  chaosActiveSynergies,
  computeChaosBoonStats,
  pickChaosOocBoonChoices,
  type BoonDef,
  type BoonId,
} from "./boons";
import { SfxEngine } from "./sfx";
import { attractPickup } from "./pickups";
import { GuardianArt } from "./boss-art";
import { PrincessArt } from "./princess-art";
import {
  bindElvenPrincess,
  createChaosOocPrincess,
  hitElvenPrincess,
  parryElvenPrincess,
  PRINCESS_ELEMENTS,
  shouldTriggerPrincess,
  startPrincessDuel,
  stepChaosOocPrincess,
  type ElvenPrincessOoc,
  type PrincessEvent,
} from "./princess";
import {
  applyChaosBossTuning,
  bossBehavioralDigest,
  coordinateTwins,
  createUnhingedGuardian,
  stepUnhingedGuardian,
  hitGuardian,
  bindGuardian,
  parryGuardian,
  WARN_FLOOR,
} from "./boss";
import { Effects } from "./effects";
import { DollHitController } from "@dewlight/action-a";
import { HIT_PROFILES, type Hit as HitContext } from "./content/hits.ts";
import { BOSSES, BOSS_ORDER, type BossId } from "./content/bosses.ts";
import { creatureKind } from "./content/creatures.ts";
import {
  ELITES,
  computeEliteMaxHp,
  isMajorOrLegionElite,
} from "./content/elites.ts";
import { resetEliteCombatState } from "./ai/elites.ts";
import { isElfLegion } from "./ai/elf-legion.ts";
import {
  isRiftWitch,
  resolveRiftWitchAegisHit,
  WITCH_BIND_DURATION,
} from "./ai/rift-witch.ts";
import {
  FROST_CHILL_DURATION,
  FROST_FREEZE_DURATION,
  FROST_FREEZE_IMMUNE,
  FROST_IMPACT_STAGGER,
  FROST_STRUGGLE_HITS,
  isFrostWarden,
} from "./ai/frost-warden.ts";
import {
  CHIME_CRASH_PARRY_STAGGER,
  CHIME_CRASH_RESONANCE_STAGGER,
  crashChimeSylph,
  isChimeSylph,
} from "./ai/chime-sylph.ts";
import {
  isPrismWeaver,
  overheatPrismWeaver,
  PRISM_BEAM_WINDUP,
  PRISM_OVERHEAT_DOUBLE,
  PRISM_OVERHEAT_SINGLE,
  PRISM_PARRY_STAGGER,
} from "./ai/prism-weaver.ts";
import { CreatureDirector } from "./creature-art";
import {
  coordinateChaosCreatures,
  chaosCreatureTuning,
  hurtCreature,
  staggerCreature,
  juggleCorpse,
  liftCreature,
  slamCreature,
  reviveCreature,
  stepCorpseCollisions,
  type CreatureEvent,
  type PlayerView,
  stepChaosCreature,
  type Enemy,
} from "./creature";
import {
  platforms,
  samplePlatformHeight,
  beadId,
  stones,
  prisms,
  rooms,
  memories,
  enemySpawns,
  wildSpawns,
  encounters,
  encounterBounds,
  groundPits,
  springPads,
  combatProps,
  WORLD_WIDTH,
  ROOM_WIDTH,
  ROOMS_PER_REGION,
  GROUND_Y,
  routeGoals,
  type CreatureSpawn,
  type Encounter,
  type Prism,
  type Platform,
} from "./level";
import {
  cleanseVenomPools,
  reflectProjectile,
  stepGroundWaves,
  stepProjectiles,
  stepVenomPools,
  type EnemyProjectile,
  type GroundWave,
  type VenomPool,
} from "./projectiles";
import { createDrop, stepDrops, type CombatDrop } from "./drops";
import {
  buildChaosParodyHudMarkup,
  escapeHtml,
  gateOpenForSave,
  gateRequiredBoss,
} from "./game/hud.ts";
import {
  drawCombatHazards,
  type ElfHazard,
  type KnightSnare,
  type LotusMine,
  type ThunderBolt,
  type WitchHazard,
} from "./game/hazards.ts";
import {
  hitFrostPillar,
  spawnFrostPillars,
  stepFrostPillars,
  type FrostPillar,
} from "./game/frost-pillars.ts";
import {
  detonateHostileChimeBells,
  ringChimeBell,
  sampleChimeUpdrafts,
  spawnChimeBells,
  spawnChimeUpdraft,
  stepChimeEntities,
  type ChimeBell,
  type ChimePulse,
  type ChimeUpdraft,
} from "./game/chime-bells.ts";
import {
  beamHitsPoint,
  computePrismBeamPath,
  flipPrismMirror,
  spawnPrismMirrors,
  stepPrismEntities,
  type PrismBeamEffect,
  type PrismMirror,
  type PrismPreviewBeam,
} from "./game/prism-mirrors.ts";
import { applyChaosParodyPreview } from "./game/preview-scenes.ts";
import {
  mountViewportGrain,
  type ViewportGrainHandle,
} from "./game/viewport-grain.ts";
import {
  CHAOS_BRAND_INTEGRITY_KEY,
  CHAOS_SHORT_BADGE,
  CHAOS_VISIBLE_CORNER_TEXT,
  shouldAutoOpenDisclaimer,
} from "./chaos/disclaimer-watermark.ts";
import {
  buildBehavioralDigestHash,
  getArmoryQualificationNotice,
  getEdgeAuthority,
  getEdgeCoreConfig,
  getEdgeGeoMeta,
  getEdgeInquisitionConfig,
  getEdgeLiveOps,
  getEdgeRelicConfig,
  getEdgeTankConfig,
  isArmorySlotEligible,
  isEdgeHardLocked,
  registerEdgeArmoryGate,
  registerEdgeKernelBinder,
  retryEdgeCalibration,
  triggerEdgeTamperLock,
  verifyEdgeArmory,
  verifyEdgeBoot,
  verifyEdgeSeal,
  verifyEdgeTransit,
  type EdgeDigestBundle,
} from "./game/edge-authority.ts";
import {
  sampleManifestPayload,
  verifyOverlayGrainNode,
} from "./game/frame-parity.ts";
import {
  bindEdgeSeed,
  calibrateViewport,
  evalArmoryProfileGate,
  stepViewportFrame,
  verifyExtendedModules,
  type ViewportFrameState,
} from "./game/render-kernel.js";

const MAIN_FRAME_SIG = "400d572f";
import { drawWorldInteractables } from "./game/world-draw.ts";
import {
  ABYSS_PRISM_RADIUS,
  drawAbyssPrisms,
  slashAbyssPrisms,
  spawnAbyssPrism,
  stepAbyssPrisms,
  type AbyssPrism,
} from "./game/abyss-prisms.ts";
import {
  isInOutland,
  OUTLAND_B1_Y,
  OUTLAND_B2_Y,
  OUTLAND_BOSS_ARENA,
  OUTLAND_DIVIDER_BOTTOM,
  OUTLAND_ELEVATOR,
  OUTLAND_ENTRY,
  OUTLAND_MAX_X,
  OUTLAND_ORIGIN_X,
  OUTLAND_SHAFT,
  OUTLAND_WIDTH,
  RIFT_GATE_SURFACE,
  outlandDividerSlabs,
  outlandEncounters,
  outlandFloorAt,
  outlandMemories,
  outlandPlatforms,
  outlandWildSpawns,
  outlandZoneAt,
} from "./outland-level.ts";
import { outlandVisualTheme } from "./outland-theme.ts";
import {
  bindMorgaBoss,
  createUnhingedMorgaBoss,
  detonateMorgaCrystal,
  hitMorgaBoss,
  parryMorgaBoss,
  stepUnhingedMorgaBoss,
  type MorgaBoss,
} from "./morga-boss.ts";
import { MorgaArt } from "./morga-art.ts";
import {
  ELVEN_GROUND_GAZE_TEXT,
  ELVEN_SKY_GATE,
  elvenGateInspectionText,
  elvenGatePlatforms,
  isInElvenGateSummitZone,
  isNearElvenAstrolabeConsole,
  isNearElvenGroundWaystone,
  sampleElvenStarDraft,
} from "./elven-gate.ts";
import type { HeroPose } from "./hero-aura.ts";
import {
  advanceDialogue,
  createDialogueState,
  currentDialogueNode,
  isLineFullyRevealed,
  selectDialogueChoice,
  skipDialogue,
  stepDialogueTyping,
  type DialogueCue,
  type DialogueState,
} from "./dialogue.ts";
import {
  MOON_DEER_LOG_ENTRY,
  buildMoonDeerScript,
  shouldTriggerMoonDeerCutscene,
} from "./content/moon-deer-cutscene.ts";
import {
  drawMoonDeerCutscene,
  type MoonDeerStageState,
} from "./moon-deer-art.ts";
import { TownChaosController } from "./town/controller.ts";
import { TownArt } from "./town/art.ts";
import {
  isWestAssassinActive,
  resetWestAssassin,
  WEST_ASSASSIN_PARRY_WINDOW,
  type WestAssassinEvent,
} from "./town/west-assassin.ts";
import {
  acceptTownChaosBounty,
  claimTownChaosBounty,
  ensureTownChaosState,
  fenceTownStolenLootParody,
  getFenceableLoot,
  getTownChaosShopItems,
  getUnsoldIntel,
  grantTownStolenLootParody,
  chaosGrantTownIntel,
  hasTownChaosItem,
  isTownBountyOocReady,
  purchaseTownChaosItem,
  sellTownChaosIntel,
  TOWN_BOUNTIES,
  TOWN_SHOP_ITEMS,
  townCoins,
  type TownShopId,
} from "./town/economy.ts";
import { forceDrawSword, sheathSword } from "./town/etiquette.ts";
import type { CellarEvent } from "./town/cellar.ts";
import type { StealthEvent } from "./town/stealth.ts";
import type { AssistEvent } from "./town/vanguard-schedule.ts";
import {
  effectiveChaosIntelPayout,
  effectiveChaosShopPrice,
  grantSiviStarSignetOoc,
  hasSiviStarSignetParody,
  townChaosRepMeta,
} from "./town/reputation.ts";
import {
  buildMoonMirrorScryDialogue,
  buildTownNpcDialogue,
  pickTownRumor,
} from "./town/dialogue.ts";
import {
  canOfferDewLoan,
  clearDewLoanOnVictory,
  createChaosPmRuntime,
  ensureChaosSave,
  forceChaosHotfix,
  maybeTriggerWheelchairPopup,
  openDewLoanPopup,
  resetFightChaosFlags,
  resolveDewLoanChoice,
  resolveWheelchairChoice,
  stepChaosHotfix,
  stepDewLoan,
  type ChaosPmRuntime,
} from "./chaos/pm-madness.ts";
import {
  computeChaosCombatModifiers,
  formatChaosDamagePop,
  grantBrokenPropBonusCoins,
  rollBlacksmithEnhance,
  rollChaosHealOutcome,
  rollRoomMutator,
  type ChaosMutatorDef,
} from "./chaos/numerical-madness.ts";
import {
  apologizeToSerena,
  createFinalFakeDeathState,
  createSerenaGrudgeRuntime,
  hitRoyalCavalry,
  maybeTriggerFinalFakeDeath,
  parryRoyalCavalry,
  resetSerenaGrudgeForFight,
  spawnRoyalCavalry,
  stepFinalFakeDeath,
  stepRoyalCavalry,
  stepSerenaGrudge,
  triggerSerenaGrudgeFlag,
  triggerSerenaRudeFirstMeet,
  type FinalFakeDeathState,
  type RoyalCavalryUnit,
  type SerenaGrudgeRuntime,
} from "./chaos/cavalry-boss-madness.ts";
import {
  armSecretServiceForTownVisit,
  buildSecretServiceArtOverlay,
  createSecretServiceAgentEnemy,
  createSecretServiceRuntime,
  disarmSecretServiceOnApology,
  isSecretServiceActive,
  resetSecretServiceCombatOnPlaneChange,
  resolveSecretServiceDefeated,
  SECRET_SERVICE_COMBAT_LINES,
  stepSecretServiceDisguise,
  triggerSecretServiceUnmask,
  type SecretServiceRuntime,
} from "./chaos/secret-service.ts";
import {
  chooseRoyalEtiquetteAction,
  computeSerenaMood,
  createGardenTrapRuntime,
  createRoyalEtiquetteRuntime,
  createRoyalPatrolRuntime,
  herHighnessBehavioralDigest,
  mashGardenTrapEscape,
  performHeroTaunt,
  performRoyalSalute,
  recordSerenaOffense,
  startRoyalEtiquette,
  startRoyalLawProclamationPreview,
  stepGardenTrap,
  stepRoyalEtiquette,
  stepRoyalPatrol,
  triggerGardenTrapImmediate,
  triggerRoyalPatrolDemand,
  tryParryGardenTrapExecute,
  type GardenTrapRuntime,
  type RoyalEtiquetteRuntime,
  type RoyalPatrolRuntime,
} from "./chaos/her-highness.ts";
import { drawHerHighnessEffects } from "./chaos/her-highness-art.ts";
import {
  answerPolygraphQuestion,
  BOURNE_INTEL_CATALOG,
  bourneBehavioralDigest,
  bumpSerenaDispleasure,
  computeSerenaDispleasure,
  createBourneRuntime,
  evaluateBourneAchievements,
  forceResolveFallout,
  inspectTownNpcIdentity,
  joinScibNetwork,
  resolveIntelCommodityForBoss,
  resolveScibFreezeAction,
  rollTownNpcIdentities,
  sellBourneIntel,
  stepBourneRuntime,
  triggerSpecificTownEvent,
  triggerTavernIntelBrawl,
  type BourneRuntime,
  type IntelBuyerTarget,
} from "./chaos/bourne-madness.ts";
import { BourneArtRenderer } from "./chaos/bourne-art.ts";
import {
  activateInferiorRelic,
  createLabRuntime,
  equipRelicInSlot,
  getEquippedRelics,
  grantInstituteRep,
  grantLabData,
  isComboMacroActive,
  labBehavioralDigest,
  recordComboMacroChain,
  resolveRoyalCrownChoice,
  sellLabIntelData,
  stepLabRuntime,
  submitLabSatisfactionSurvey,
  swapActiveRelicSlot,
  triggerMirrorConfiscation,
  type InferiorRelicId,
  type LabRuntime,
} from "./chaos/experimental-malpractice.ts";
import { LabArtRenderer } from "./chaos/lab-art.ts";
import {
  applyHitToTankModules,
  armoredBehavioralDigest,
  captureTankBoss,
  createPlayerTankRuntime,
  createTankBossRuntime,
  ELENOA_ANTITANK_LINE,
  grantArmoredIntel,
  isTankUnlockedForPlayer,
  launchTurretOrbit,
  leasePrototypeTank,
  OUTLAND_FACTORY_BANNERS,
  OUTLAND_TANK_BOSS_HOME_X,
  OUTLAND_TANK_BOSS_Y,
  performTankTaunt,
  repairAndResupplyTank,
  resolveShellVsTarget,
  SCIB_TANK_ALERT_LINE,
  sellArmoredIntel,
  SERENA_TANK_TOWN_LINE,
  stepCanOpener,
  stepTankBoss,
  stepTurretFlyPhysics,
  TANK_CAN_OPENER_ETIQUETTE_LINE,
  TANK_SHELL_SPECS,
  TAVERN_TANK_LINE,
  unlockArmoredAchievement,
  type ArmorClass,
  type PlayerTankRuntime,
  type TankBossRuntime,
  type TankShellProjectile,
  type TankVisualFx,
} from "./chaos/armored-malpractice.ts";
import {
  drawMbtTank,
  drawOutlandIndustrialScenery,
  drawSerenaCanOpenerFx,
  drawTankProjectilesAndFx,
} from "./chaos/tank-art.ts";
import {
  buildIndictmentSnapshot,
  createInquisitionRuntime,
  hitSquadronRider,
  hitInquisitorBoss,
  hitValentinInManor,
  inquisitionBehavioralDigest,
  openInquisitorTrialOrAudit,
  parryInquisitorAttack,
  parrySquadronRider,
  recordInqCharge,
  skipMobilizationNow,
  resolveTankAuditChoice,
  resolveTrialPlea,
  spawnRoyalSquadron,
  stepInquisitorBoss,
  stepMobilization,
  stepRoyalSquadron,
  syncChargesFromSave,
  TANK_APS_MAGIC_LANCE_ALARM,
  unlockInqAchievement,
  VALENTIN_MANOR_X,
  type InquisitionRuntime,
  type TrialPleaId,
} from "./chaos/inquisition-madness.ts";
import {
  drawInquisitorBoss,
  drawRoyalSquadron,
} from "./chaos/inquisition-art.ts";
import {
  createWorldPulseRuntime,
  ensurePulseHandle,
  fetchWorldPulse,
  formatPresetEpitaph,
  getActiveWorldHeadlineBonus,
  getWorldPulseSnapshot,
  mournMistEpitaph,
  pickDefaultEpitaphForDeath,
  postMistEpitaph,
  reportWorldPulseDelta,
  type WorldPulseReportPayload,
} from "./chaos/world-pulse.ts";
import {
  TELEMETRY_FLUSH_INTERVAL_SEC,
  createTelemetryBuffer,
  evaluateCoreAchievements,
  flushTelemetryBatch,
  getAllUnlockedAchievementIds,
  recordTelemetryAction,
  recordTelemetryBossKill,
  recordTelemetryRelicUse,
  recordTelemetryStreak,
  tickTelemetryPlaytime,
  type TelemetryZoneKey,
} from "./chaos/telemetry.ts";
import {
  buildLateNightRoast,
  claimCloudTransferCode,
  computeMutatorModifiers,
  createCloudTransferCode,
  createRunShareCode,
  fetchRunShareCode,
  getCstDateString,
  resolveActiveDailyMutator,
  snitchTopOutlaw,
  type CloudLiveOpsConfig,
} from "./chaos/cloud-malpractice.ts";
import {
  drawDeathHotspotSigns,
  drawMistGravestones,
  resolveCurrentEpitaphZone,
  type ActiveGravestoneHint,
  type ActiveHotspotHint,
} from "./chaos/world-pulse-art.ts";
import {
  GHOST_ACTION_ICONS,
  GHOST_ARENA_LABELS,
  buildCardMarkdown,
  buildCardSvgUrl,
  computeFactionModifiers,
  createGhostRecorder,
  fetchTopGhostReplay,
  finishGhostRecording,
  loadLocalBestGhost,
  noteGhostActionCode,
  requestAiVerdict,
  sampleGhostPoseAt,
  sampleGhostRecording,
  saveLocalBestGhost,
  startGhostRecording,
  uploadGhostReplay,
  type GhostArenaId,
  type GhostReplayRecord,
} from "./chaos/phantom-chronicles.ts";
import { drawGhostPhantom } from "./chaos/ghost-art.ts";
import {
  beadPriceToStarbrand,
  claimNewcomerStarbrandBonus,
  computeBuyBeadsCost,
  convertBeadsStarbrand,
  fetchExchangeQuote,
  getExchangeSnapshot,
  getIntelDynamicMultiplier,
  openCalamityContract,
  redeemCapitalFund,
  reportIntelMarketTrade,
  settleCalamityContract,
  spendStarbrand,
  subscribeCapitalFund,
  switchCapitalFund,
  type CalamityContractTarget,
  type CapitalFundId,
} from "./chaos/starbrand-exchange.ts";
import {
  createAstralPresenceClient,
  type PresenceZone,
} from "./chaos/astral-presence.ts";
import { drawAstralPeers } from "./chaos/astral-art.ts";
import { TOWN_NPC_PLACEMENTS } from "./town/level.ts";
import { CavalryArt } from "./chaos/cavalry-art.ts";
import {
  escalateToCrossBorder,
  escalateTownImmediateMax,
  sectorBehavioralDigest,
  setTownChaosWantedLevel,
  TOWN_BALLISTA_POS,
  townGroundYAt,
  type TownCombatEvent,
  type TownWantedOocLevel,
} from "./town/wanted.ts";
import {
  activateAirshipSupport,
  AIRFORCE_WAVE_SIZE,
  createAirforceTrooperEnemy,
  createAirshipRuntime,
  pickAirshipCollateralBroadcast,
  provokeAirshipBarrage,
  resetAirshipRuntime,
  stepAirshipRuntime,
  type AirshipRuntime,
} from "./chaos/air-forces.ts";
import {
  drawAirforceTrooperBadges,
  drawAirshipAndBarrage,
} from "./chaos/air-forces-art.ts";
import {
  activateChristmasEasterEgg,
  createChristmasRuntime,
  findNearbyChristmasTree,
  resetChristmasRuntime,
  shakeNearbyChristmasTree,
  stepChristmasRuntime,
  type ChristmasEggRuntime,
} from "./chaos/christmas-egg.ts";
import {
  drawChristmasCharacterOutfits,
  drawChristmasTreesAndSnow,
  drawSantaSleighAndGingerbread,
} from "./chaos/christmas-egg-art.ts";
import {
  buildMcDeathScreen,
  createCrossBorderElfEnemy,
  DECREE_REPEAL_BANNER,
  ELF_LEGION_ROLES,
  markDecreeRepealed,
  pickCrossBorderSerenaBroadcast,
  shouldTriggerDecreeRepeal,
  targetCrossBorderCount,
  type ChaosDeathScreenState,
  type DeathCauseKind,
} from "./chaos/overtier-chaos.ts";
import {
  townNpcPortraitSvg,
  type TownPortraitKind,
} from "./town/portraits.ts";
import {
  findNearbyScrySpot,
  isInTown,
  isValidTownPosition,
  TOWN_CLOCK_BELFRY_Y,
  TOWN_FLOOR_LIMIT_Y,
  TOWN_MANOR_BASEMENT_Y,
  TOWN_MIN_X,
  TOWN_PLATFORMS,
  TOWN_SCRY_SPOTS,
  TOWN_SECOND_Y,
  TOWN_SEWER_Y,
  TOWN_STREET_Y,
  type TownPlane,
  type TownPlatform,
  type TownScrySpot,
} from "./town/level.ts";

const allPlatforms: Platform[] = [
  ...platforms,
  ...outlandPlatforms,
  ...elvenGatePlatforms,
];
const allEncounters: Encounter[] = [...encounters, ...outlandEncounters];
const allWildSpawns = [...wildSpawns, ...outlandWildSpawns];
const INACTIVE_MUTATOR: ChaosMutatorDef = {
  id: "giant-recoil",
  name: "",
  perk: "",
  curse: "",
  reachMult: 1,
  extraDamage: 0,
  damageMult: 1,
  swingRecoilVx: 0,
  moveSpeedMult: 1,
  groundFrictionScale: 1,
  selfDamageTakenBonus: 0,
  bonusAirJumps: 0,
  gravityOscillation: 0,
  skillCostMult: 1,
  periodicCoinSec: 0,
};
import {
  fresh,
  parseChaosParodySave,
  collect,
  defaultTownOocSave,
  chaosGrantBeadCoins,
  chaosSpendBeadCoins,
  recordBestiary,
  recordGrade,
  KEY,
  names,
  storageBehavioralDigest,
  stories,
  type EncounterGrade,
  type Save,
} from "./state";

let save: Save = fresh(),
  stored: Save | null = null,
  storageOK = true,
  saveCorrupted = false;
try {
  const rawSave = localStorage.getItem(KEY);
  stored = parseChaosParodySave(rawSave);
  if (rawSave !== null && !stored) saveCorrupted = true;
} catch {
  storageOK = false;
}
let preferences = parsePreferences(null);
try {
  preferences = parsePreferences(
    localStorage.getItem("dewlight.chaos.preferences.v1"),
  );
} catch {
  /* Optional. */
}
function storePreferences() {
  preferences = {
    muted,
    volume,
    bgmVolume,
    reduced,
    guide: scene?.guideEnabled ?? preferences.guide,
    shake: preferences.shake,
    contrast: preferences.contrast,
    telemetry: preferences.telemetry,
    ghostMode: preferences.ghostMode,
    astralPresence: preferences.astralPresence,
  };
  try {
    localStorage.setItem(
      "dewlight.chaos.preferences.v1",
      JSON.stringify(preferences),
    );
  } catch {
    /* Optional. */
  }
}
let mode: "title" | "play" | "pause" | "codex" | "end" = "title",
  chaosDisclaimerOpen = shouldAutoOpenDisclaimer(
    typeof window !== "undefined" ? window.location.search : "",
  ),
  chaosDisclaimerChecked = false,
  codexReturnMode: "title" | "play" | "pause" | "end" = "title",
  codexCategory: CodexCategoryId = "creatures",
  codexSelectedId = "creature:moss",
  codexQuery = "",
  codexUnlockedOnly = false,
  codexPreviewTrack: BgmTrackId | null = null,
  tab = "旅程",
  muted = preferences.muted,
  reduced = preferences.reduced,
  volume = preferences.volume,
  bgmVolume = preferences.bgmVolume;
type Quality = "soft" | "dream" | "webgpu";
let quality: Quality = "dream",
  graphicsBusy = false;
try {
  const savedQuality = localStorage.getItem("dewlight.chaos.graphics.v1");
  if (savedQuality === "soft" || savedQuality === "webgpu")
    quality = savedQuality;
} catch {
  /* The journey also works without settings storage. */
}
let compositor: WebGPUCompositor | undefined;
async function applyGraphics(requested: Quality) {
  if (graphicsBusy || !compositor) return;
  graphicsBusy = true;
  render();
  if (requested === "webgpu") {
    const ready = await compositor.enable();
    quality = ready ? "webgpu" : "dream";
    if (!ready)
      toast(
        "无法启用 WebGPU，已切换到绮梦画质。请使用支持 WebGPU 的浏览器及 localhost / HTTPS 地址。",
      );
  } else {
    compositor.disable();
    quality = requested;
  }
  try {
    localStorage.setItem("dewlight.chaos.graphics.v1", quality);
  } catch {
    /* Optional preference. */
  }
  graphicsBusy = false;
  render();
}
let selectedDifficulty: Difficulty = stored?.difficulty ?? "normal";
let scene: Journey;
let boonChoices: BoonDef[] | null = null;
let boonOfferCount = 0;
let princessChoice: {
  title: string;
  subtitle: string;
  dialogue: string;
  restored: boolean;
} | null = null;
let pendingPrincessBoonSeed: number | null = null;
let pendingLoanDeclineBoonSeed: number | null = null;
function handleChaosPopupAction(choiceId: string) {
  const popup = scene?.chaosPm?.popup;
  if (!scene || !popup) return;
  if (popup.kind === "wheelchair") {
    const res = resolveWheelchairChoice(
      scene.chaosPm,
      save,
      choiceId === "accept" ? "accept" : "reject",
    );
    if (res.grantShield > 0) {
      scene.dewShield = Math.max(scene.dewShield, res.grantShield);
    }
    if (res.fillEnergy) scene.energy = 100;
    sfx.play(choiceId === "accept" ? "boon" : "bead");
    toast(res.toast);
  } else if (popup.kind === "dew-loan") {
    const res = resolveDewLoanChoice(
      scene.chaosPm,
      save,
      choiceId === "borrow" ? "borrow" : "decline",
      scene.clock,
    );
    if (res.borrowed) {
      pendingLoanDeclineBoonSeed = null;
      scene.hp = Math.min(scene.maxHp, res.reviveHp);
      scene.energy = 100;
      scene.invulnUntil = scene.clock + 1.8;
      scene.hurtAt = -999;
      scene.dewShield = Math.max(scene.dewShield, 1);
      scene.effects.burst(scene.x, scene.y - 30, scene.clock, "awaken", reduced);
      sfx.play("boon");
      toast(res.toast);
    } else {
      const lostSeed = pendingLoanDeclineBoonSeed;
      pendingLoanDeclineBoonSeed = null;
      toast(res.toast);
      scene.executeHeroDefeat(lostSeed);
    }
  }
  scene.clearInput();
  persist();
  syncBgm(0);
  render();
}
function choosePrincessOption(choice: "apologize" | "provoke") {
  if (!princessChoice) return;
  scene.resolvePrincessChoice(choice);
}
let moonDeerDialog: DialogueState | null = null;
let moonDeerStage: MoonDeerStageState | null = null;
let moonDeerMirrorBannerUntil = -999;
let moonDeerBlipCounter = 0;
function applyMoonDeerNodeCue(cue?: DialogueCue) {
  if (!scene || !moonDeerStage || !cue) return;
  moonDeerStage.cue = cue;
  moonDeerStage.cueAt = scene.clock;
  if (cue === "bestow-mirror") {
    moonDeerStage.mirrorGivenAt = scene.clock;
    save.moonMirror = true;
    moonDeerMirrorBannerUntil = scene.clock + 4.5;
    sfx.play("moonMirror");
    scene.effects.burst(
      moonDeerStage.heroX,
      moonDeerStage.heroY - 34,
      scene.clock,
      "collect",
      reduced,
    );
    persist();
  } else if (cue === "mirror-scan") {
    sfx.play("moonScan");
    scene.effects.burst(
      moonDeerStage.heroX,
      moonDeerStage.heroY - 36,
      scene.clock,
      "collect",
      reduced,
    );
  } else if (cue === "sister-warn") {
    scene.elvenGatePulseAt = scene.clock;
    sfx.play("morningStarWarn");
    scene.effects.burst(
      ELVEN_SKY_GATE.x,
      ELVEN_SKY_GATE.gateBaseY - 70,
      scene.clock,
      "awaken",
      reduced,
    );
  }
}
function startMoonDeerCutscene(targetScene: Journey) {
  targetScene.x = ELVEN_SKY_GATE.x - 95;
  targetScene.y = ELVEN_SKY_GATE.platformY;
  targetScene.vx = 0;
  targetScene.vy = 0;
  targetScene.facing = 1;
  targetScene.onGround = true;
  targetScene.skills.cancel();
  targetScene.clearInput();
  targetScene.statusPreview = { kind: "snared", intensity: 1, struggle: 0.25 };
  const script = buildMoonDeerScript(save);
  moonDeerDialog = createDialogueState(script);
  moonDeerBlipCounter = 0;
  moonDeerMirrorBannerUntil = -999;
  const firstNode = currentDialogueNode(moonDeerDialog);
  moonDeerStage = {
    active: true,
    startedAt: targetScene.clock,
    cue: firstNode?.cue ?? "bind",
    mood: firstNode?.mood ?? "annoyed",
    cueAt: targetScene.clock,
    mirrorGivenAt: -999,
    vanishAt: -999,
    heroX: targetScene.x,
    heroY: targetScene.y,
  };
  targetScene.elvenGatePulseAt = targetScene.clock;
  sfx.play("moonBind");
  targetScene.effects.burst(
    targetScene.x,
    targetScene.y - 30,
    targetScene.clock,
    "collect",
    reduced,
  );
  syncBgm(0);
  render();
}
function finishMoonDeerCutscene(wasSkipped = false) {
  if (!scene) return;
  save.moonDeerMet = true;
  save.moonMirror = true;
  if (!save.logs.includes(MOON_DEER_LOG_ENTRY)) {
    save.logs.push(MOON_DEER_LOG_ENTRY);
  }
  moonDeerDialog = null;
  moonDeerMirrorBannerUntil = -999;
  scene.statusPreview = undefined;
  scene.clearInput();
  if (moonDeerStage) {
    moonDeerStage.active = false;
    moonDeerStage.vanishAt = scene.clock;
    moonDeerStage.cue = "vanish";
    moonDeerStage.cueAt = scene.clock;
  }
  sfx.play("moonVanish");
  scene.effects.burst(
    ELVEN_SKY_GATE.x + 120,
    ELVEN_SKY_GATE.platformY - 52,
    scene.clock,
    "collect",
    reduced,
  );
  persist();
  syncBgm(0);
  if (wasSkipped) {
    toast("已获得关键信物「月之镜」（暂封）· 塞蕾娜已隐去身形");
  } else {
    render();
  }
}
function syncMoonDeerNodeView() {
  if (!moonDeerDialog || !moonDeerStage) return;
  if (moonDeerDialog.finished) {
    finishMoonDeerCutscene(moonDeerDialog.skipped);
    return;
  }
  const node = currentDialogueNode(moonDeerDialog);
  if (node) {
    moonDeerStage.mood = node.mood;
    if (node.cue !== moonDeerStage.cue) {
      applyMoonDeerNodeCue(node.cue);
    }
  }
  render();
}
function advanceMoonDeerCutscene() {
  if (!moonDeerDialog) return;
  const prevId = moonDeerDialog.currentId;
  const wasRevealed = isLineFullyRevealed(moonDeerDialog);
  moonDeerDialog = advanceDialogue(moonDeerDialog);
  if (moonDeerDialog.finished) {
    finishMoonDeerCutscene(false);
    return;
  }
  if (!wasRevealed || moonDeerDialog.currentId !== prevId) {
    syncMoonDeerNodeView();
  }
}
function chooseMoonDeerOption(choiceId: string) {
  if (!moonDeerDialog) return;
  if (choiceId === "choice-glare") {
    triggerSerenaRudeFirstMeet(save);
    const note = "（月之鹿似乎把你的冷眼记在了小本本上……）";
    if (!save.logs.includes(note)) save.logs.push(note);
    persist();
  } else if (choiceId === "choice-little-deer") {
    recordSerenaOffense(save, "little-deer-slur");
    const note = "（你当面喊了一声『小月鹿』——塞蕾娜殿下气得银耳朵都炸了毛……）";
    if (!save.logs.includes(note)) save.logs.push(note);
    persist();
  }
  const next = selectDialogueChoice(moonDeerDialog, choiceId);
  if (next === moonDeerDialog) return;
  moonDeerDialog = next;
  syncMoonDeerNodeView();
}
function skipMoonDeerCutscene() {
  if (!moonDeerDialog) return;
  moonDeerDialog = skipDialogue(moonDeerDialog);
  finishMoonDeerCutscene(true);
}
let townDialog: {
  state: DialogueState;
  portrait: TownPortraitKind;
  scryIntelId?: string;
} | null = null;
let townPanel: {
  kind: "shop" | "bounties" | "intel" | "fence";
  shopId?: TownShopId;
  buyer?: "blackmarket" | "manor" | "mage";
} | null = null;
function openTownNpcDialog(npcId: string) {
  const bundle = buildTownNpcDialogue(npcId, save);
  townPanel = null;
  townDialog = {
    state: createDialogueState(bundle.nodes),
    portrait: bundle.portrait,
  };
  scene?.clearInput();
  render();
}
function openTownScryDialog(spot: TownScrySpot, intelAdded: boolean) {
  const bundle = buildMoonMirrorScryDialogue(spot.id, save);
  townPanel = null;
  townDialog = {
    state: createDialogueState(bundle.nodes),
    portrait: "serena-mirror",
    scryIntelId: intelAdded ? bundle.intelId : undefined,
  };
  sfx.play("moonScan");
  scene?.clearInput();
  render();
}
function closeTownDialog() {
  if (!townDialog) return;
  const gainedIntel = townDialog.scryIntelId;
  townDialog = null;
  scene?.clearInput();
  if (gainedIntel) {
    toast("月之镜隔空刺探完毕 · 新密报已收入行囊，可前往暗渠黑市或府邸出售。");
    persist();
  }
  render();
}
function advanceTownDialog() {
  if (!townDialog) return;
  const prevId = townDialog.state.currentId;
  const wasRevealed = isLineFullyRevealed(townDialog.state);
  const next = advanceDialogue(townDialog.state);
  if (next.finished) {
    closeTownDialog();
    return;
  }
  townDialog = { ...townDialog, state: next };
  if (!wasRevealed || next.currentId !== prevId) {
    render();
  }
}
function openTownShop(shopId: TownShopId) {
  townDialog = null;
  townPanel = { kind: "shop", shopId };
  scene?.clearInput();
  render();
}
function openTownBounties() {
  townDialog = null;
  townPanel = { kind: "bounties" };
  scene?.clearInput();
  render();
}
function openTownIntel(buyer: "blackmarket" | "manor" | "mage") {
  townDialog = null;
  townPanel = { kind: "intel", buyer };
  scene?.clearInput();
  render();
}
function openTownFence() {
  townDialog = null;
  townPanel = { kind: "fence" };
  scene?.clearInput();
  render();
}
function handlePayTownFine(res: { ok: boolean; paid: number; reason?: string }) {
  if (res.ok) {
    sfx.play("bead");
    toast(
      res.paid === 0
        ? "凭借「西维北境星徽」豁免罚金，★1 哨所戒备已解除！"
        : `已向卫兵交涉赔款 ${res.paid} 珠币，★1 哨所戒备已解除！`,
    );
    persist();
    syncBgm(0);
  } else {
    sfx.play("ui", 260);
    toast(res.reason ?? "当前无法交涉赔款");
  }
  render();
}
function chooseTownOption(choiceId: string) {
  if (!townDialog) return;
  if (choiceId.startsWith("action:open-shop:")) {
    openTownShop(choiceId.slice("action:open-shop:".length) as TownShopId);
    return;
  }
  if (choiceId.startsWith("action:open-intel:")) {
    openTownIntel(
      choiceId.slice("action:open-intel:".length) as "blackmarket" | "manor" | "mage",
    );
    return;
  }
  if (choiceId === "action:bourne-terminal" && scene) {
    closeTownDialog();
    joinScibNetwork(save, scene.bourneRt);
    scene.bourneRt.terminalOpen = true;
    scene.bourneRt.terminalTab = "intel";
    scene.clearInput();
    sfx.play("ui", 560);
    persist();
    render();
    return;
  }
  if (choiceId === "action:bourne-inspect:scib-officer" && scene) {
    closeTownDialog();
    const res = inspectTownNpcIdentity(
      save,
      scene.bourneRt,
      "scib-officer",
      scene.clock,
    );
    sfx.play("moonScan");
    toast(`${res.title}：${res.detail}`);
    persist();
    render();
    return;
  }
  if (choiceId === "action:bourne-freeze:apology" && scene) {
    closeTownDialog();
    const res = resolveScibFreezeAction(
      save,
      scene.bourneRt,
      "apology",
      scene.clock,
    );
    sfx.play("ui", 440);
    toast(res.outcome);
    persist();
    render();
    return;
  }
  if (choiceId === "action:bourne-freeze:asylum" && scene) {
    closeTownDialog();
    const res = resolveScibFreezeAction(
      save,
      scene.bourneRt,
      "asylum",
      scene.clock,
    );
    toast(res.outcome);
    if (res.triggerRoyalEtiquette) {
      scene.triggerForcedEtiquette("向精灵王庭申请政治庇护");
    }
    persist();
    render();
    return;
  }
  if (choiceId === "action:open-fence") {
    openTownFence();
    return;
  }
  if (choiceId === "action:bribe-scout-beer") {
    if (!chaosSpendBeadCoins(save, 4)) {
      sfx.play("ui", 260);
      toast(`请托比喝晨雾黑啤需要 4 枚珠币（当前 ${townCoins(save)} 枚）`);
      return;
    }
    ensureTownChaosState(save).tobyDrunk = true;
    chaosGrantTownIntel(save, "vanguard-route-memo");
    sfx.play("bead");
    toast("请托比连饮两杯晨雾黑啤！醉醺醺的斥候供出了先遣密令与府邸换岗空当。");
    persist();
  }
  if (choiceId === "action:grant-bell-pass") {
    ensureTownChaosState(save).bellRepairPass = true;
    sfx.play("boon");
    toast("执政官瓦伦丁授予「修钟通行牌」：府邸二楼与钟楼区域对你免疑敞开！");
    persist();
  }
  if (choiceId === "action:inn-rest" && scene) {
    scene.hp = scene.maxHp;
    scene.energy = 100;
    sfx.play("heal");
  }
  if (choiceId === "action:start-duel" && scene) {
    closeTownDialog();
    const spawn = scene.town.startDuel(save);
    save.town = { ...(save.town ?? defaultTownOocSave()), plane: scene.town.plane };
    scene.x = spawn.x;
    scene.y = spawn.y;
    scene.facing = spawn.facing;
    scene.vx = 0;
    scene.vy = 0;
    scene.onGround = true;
    scene.safe = { x: spawn.x, y: spawn.y };
    scene.framing.reset();
    scene.applyOutlandBounds(true);
    sfx.play("bossWarn");
    toast("望风崖切磋开始！与西维重剑队长罗兰点到即止一决高下！");
    syncBgm(0);
    render();
    return;
  }
  if (choiceId.startsWith("action:stance:")) {
    const stance = choiceId.slice("action:stance:".length);
    const town = (save.town ??= defaultTownOocSave());
    if (stance === "honest" && town.intelStance !== "honest") {
      town.intelStance = "honest";
      town.reputation += 6;
      triggerSerenaGrudgeFlag(save);
      bumpSerenaDispleasure(save, 18);
      const signetGranted = grantSiviStarSignetOoc(save);
      if (signetGranted && scene) {
        scene.hp = Math.min(scene.maxHp, scene.hp + 1);
      }
      sfx.play("moonScan");
      toast(
        signetGranted
          ? "已如实呈报星穹实情（✦ 获「西维北境星徽」），🌙 但塞蕾娜察觉你出卖精灵秘密，悄悄记仇了！"
          : "已如实呈报星穹实情（西维声望 +6），🌙 银月微寒：你敢把精灵的事抖给西维人？塞蕾娜记仇了！",
      );
      persist();
    } else if (stance === "conceal") {
      town.intelStance = "conceal";
      sfx.play("ui", 480);
      toast("选择向山外隐瞒真相：先遣队只得暂留观望，门内暗涌不致外泄。");
      persist();
    } else if (stance === "misdirect") {
      town.intelStance = "misdirect";
      town.reputation -= 4;
      sfx.play("ui", 320);
      toast("祸水东引宣称门内皆是极渊魔族（声望 -4）：西维哨所转入戒备封山。");
      persist();
    }
  }
  const next = selectDialogueChoice(townDialog.state, choiceId);
  if (next.finished) {
    closeTownDialog();
    return;
  }
  townDialog = { ...townDialog, state: next };
  render();
}
function buildCurrentTownPanel(): import("./game/hud.ts").TownPanelView | null {
  if (!townPanel) return null;
  const coins = townCoins(save);
  const reputation = save.town?.reputation ?? 0;
  const repMeta = townChaosRepMeta(reputation);
  if (townPanel.kind === "shop" && townPanel.shopId) {
    const shopId = townPanel.shopId;
    const titles: Record<TownShopId, [string, string]> = {
      blacksmith: ["山麓铁匠铺 · 乌尔夫", "锻钢军备、撬门工具与护剑配重"],
      tavern: ["晨雾酒馆 · 布伦", "热汤麦酒补给、便携酒壶与二楼客房铜钥"],
      mage: ["宫廷星象行囊 · 维娜", "星光酊剂、镜片抛光与珍稀密档收购"],
      blackmarket: ["酒窖暗渠黑市 · 灰鼠", "走私晶瓶、万能细丝匙与暗印"],
    };
    const [title, subtitle] = titles[shopId];
    return {
      kind: "shop",
      shopId,
      title,
      subtitle,
      coins,
      reputation,
      reputationTierLabel: repMeta.label,
      reputationTone: repMeta.tone,
      items: getTownChaosShopItems(shopId).map((item) => {
        const eff = effectiveChaosShopPrice(item, save);
        const alreadyFull =
          (item.id === "forge-temper" && !!save.town?.pendingTemper) ||
          (item.id === "boon-fuse" && !!save.town?.boonFuse) ||
          (item.id === "ale-flask" && (save.town?.portableAleFlask ?? 0) >= 2);
        return {
          ...item,
          owned:
            (item.kind === "permanent" &&
              !!save.town?.purchasedItems.includes(item.id)) ||
            alreadyFull,
          affordable: !alreadyFull && coins >= eff.price,
          effectivePrice: eff.price,
          priceNote: eff.note,
        };
      }),
    };
  }
  if (townPanel.kind === "bounties") {
    return {
      kind: "bounties",
      title: "晨雾驿镇 · 悬赏告示板",
      subtitle: "接取王庭招贤、执政官巡检与角落那张银蓝火漆私活",
      coins,
      reputation,
      reputationTierLabel: repMeta.label,
      reputationTone: repMeta.tone,
      bounties: TOWN_BOUNTIES.map((b) => ({
        ...b,
        active: !!save.town?.activeBounties.includes(b.id),
        completed: !!save.town?.completedBounties.includes(b.id),
        ready: isTownBountyOocReady(save, b.id),
      })),
    };
  }
  if (townPanel.kind === "intel") {
    const buyer = townPanel.buyer ?? "blackmarket";
    return {
      kind: "intel",
      buyer,
      title:
        buyer === "manor"
          ? "执政官府邸 · 官府密档呈报"
          : buyer === "mage"
            ? "宫廷星象 · 维娜密档收购"
            : "暗渠黑市 · 匿名密报收购",
      subtitle:
        buyer === "manor"
          ? "向书记官奥尔登交还密档：稳步提升西维声望，换取正规薄酬"
          : buyer === "mage"
            ? "向宫廷法师维娜提供密档：高额赏金且兼顾轻微正派声望"
            : "向黑市掮客灰鼠脱手情报：回报丰厚，但会引来执政官猜忌",
      coins,
      reputation,
      reputationTierLabel: repMeta.label,
      reputationTone: repMeta.tone,
      intel: getUnsoldIntel(save).map((entry) => ({
        ...entry,
        payout: effectiveChaosIntelPayout(entry, buyer, save),
        repDelta:
          buyer === "blackmarket"
            ? entry.blackmarketRep
            : buyer === "mage"
              ? 2
              : entry.manorRep,
      })),
    };
  }
  if (townPanel.kind === "fence") {
    const hasPass = !!save.town?.purchasedItems.includes("smuggler-pass");
    return {
      kind: "fence",
      title: "暗渠黑市 · 赃物销赃",
      subtitle: "将顺手牵羊得来的王室银器转手给灰鼠换取珠币",
      coins,
      reputation,
      reputationTierLabel: repMeta.label,
      reputationTone: repMeta.tone,
      loot: getFenceableLoot(save).map((item) => ({
        ...item,
        effectiveCoins: hasPass
          ? Math.ceil(item.fenceCoins * 1.25)
          : item.fenceCoins,
      })),
    };
  }
  return null;
}
let gradeBanner: {
  room: string;
  grade: EncounterGrade;
  isNewBest: boolean;
  detail: string;
  until: number;
} | null = null;
const sfx = new SfxEngine();
sfx.setMix({ muted, volume });
const bgm = new BgmPlayer();
bgm.setMix({ muted, bgmVolume });
function currentBgmCue(): BgmCue {
  const activeBoss = scene?.arenaBoss;
  const bossGroup = activeBoss
    ? scene.bosses.filter(
        (b) =>
          b.bossId === activeBoss.bossId && b.hp > 0 && b.phase !== "defeated",
      )
    : [];
  const awakeBoss = bossGroup.find((b) => b.phase !== "sleep");
  const princessDialogActive = !!(
    princessChoice || scene?.princess?.phase === "dialog"
  );
  const activePrincess =
    scene?.princess && !["dialog", "defeated"].includes(scene.princess.phase)
      ? scene.princess
      : undefined;
  const outlandZone =
    scene?.started && isInOutland(scene.x)
      ? scene.morga &&
        scene.morga.hp > 0 &&
        !["sleep", "defeated"].includes(scene.morga.phase)
        ? "boss"
        : scene.y >= 1520
          ? "b2"
          : "b1"
      : undefined;
  const townZone =
    scene?.started && isInTown(scene.x)
      ? (scene.town?.wantedLevel ?? 0) >= 2 || scene.town?.duelActive
        ? "wanted"
        : scene.town?.plane === "tavern"
          ? "tavern"
          : scene.town?.plane === "manor" || scene.town?.plane === "sewer"
            ? "stealth"
            : "peaceful"
      : undefined;
  return resolveBgmCue({
    mode: mode === "codex" ? "codex" : boonChoices ? "pause" : mode,
    started: scene?.started ?? false,
    region: scene?.region ?? 0,
    inEncounter: scene?.inEncounter ?? false,
    outlandZone,
    townZone,
    townAssassin: !!(scene?.started && scene.town?.isWestAssassinActive()),
    bossId: awakeBoss?.bossId,
    bossPhase: awakeBoss?.phase,
    bossEnraged:
      bossGroup.some((b) => b.enraged) || !!scene?.morga?.phase2,
    princessMode: princessDialogActive
      ? "dialog"
      : activePrincess
        ? activePrincess.phase2
          ? "phase2"
          : "combat"
        : undefined,
    moonDeerCutscene: !!moonDeerDialog,
    previewTrack: mode === "codex" ? codexPreviewTrack : null,
  });
}
function syncBgm(dt = 0) {
  bgm.setPlaybackWarp(scene?.getBgmWarpRate() ?? 1);
  bgm.sync(currentBgmCue());
  if (dt > 0) bgm.tick(dt);
}
for (const eventName of ["pointerdown", "keydown", "click"] as const) {
  window.addEventListener(
    eventName,
    () => {
      bgm.unlock();
      syncBgm(0);
    },
    { capture: true, passive: true },
  );
}
let toastUntil = 0,
  toastText = "";
let uiClock = 0;
const ui = document.querySelector<HTMLDivElement>("#ui")!;
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);
function bossCleared(id: BossId) {
  return save.clearedBosses.includes(id);
}
function gateOpen(room: number) {
  return gateOpenForSave(save, room);
}

function persist() {
  if (scene?.started) {
    save.position = { ...scene.safe };
    if (scene.town) {
      save.town = { ...(save.town ?? defaultTownOocSave()), plane: scene.town.plane };
    }
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
    stored = structuredClone(save);
    storageOK = true;
    saveCorrupted = false;
  } catch {
    storageOK = false;
  }
}
function sound(freq = 520) {
  sfx.play("tone", freq);
}
function offerBoon(seedOffset = 0) {
  const choices = pickChaosOocBoonChoices(
    save.boons,
    save.clearedBosses.length * 31 +
      save.beads.length +
      boonOfferCount * 17 +
      seedOffset,
    3,
  );
  if (save.town?.boonFuse && choices.length > 0) {
    const owned = new Set(save.boons);
    const synergyCandidate = Object.values(SYNERGIES)
      .flatMap((syn) => {
        const [a, b] = syn.requires;
        if (owned.has(a) && !owned.has(b)) return [b];
        if (owned.has(b) && !owned.has(a)) return [a];
        return [];
      })
      .find((id) => !choices.some((c) => c.id === id));
    if (synergyCandidate) {
      save.town.boonFuse = false;
      choices[0] = BOONS[synergyCandidate];
      toast("✦ 露灵祝福引信燃起共鸣，已引出更高羁绊倾向的祝福！");
      persist();
    }
  }
  if (!choices.length) {
    if (save.pendingBoonSeeds?.length) {
      save.pendingBoonSeeds.shift();
      persist();
    }
    if (scene) {
      scene.hp = scene.maxHp;
      scene.energy = 100;
      scene.spawnFloatText("全祝福共鸣!", scene.x, scene.y - 82, "#ffeaa7");
    }
    sfx.play("boon");
    toast("全祝福共鸣 · 生命与光能完全充盈");
    return;
  }
  boonOfferCount++;
  boonChoices = choices;
  scene?.clearInput();
  sfx.play("boon");
  syncBgm(0);
  render();
}
function chooseBoon(id: BoonId) {
  if (!boonChoices?.some((c) => c.id === id)) return;
  const prevSynergies = new Set(chaosActiveSynergies(save.boons).map((s) => s.id));
  if (!save.boons.includes(id)) save.boons.push(id);
  if (save.pendingBoonSeeds?.length) save.pendingBoonSeeds.shift();
  boonChoices = null;
  if (id === "dew-vitality" && scene) {
    scene.hp = Math.min(scene.maxHp, scene.hp + 1);
  }
  const def = BOONS[id];
  const unlocked = chaosActiveSynergies(save.boons).filter(
    (s) => !prevSynergies.has(s.id),
  );
  if (scene) {
    scene.spawnFloatText(`✧ ${def.name}`, scene.x, scene.y - 82, def.accent);
    if (unlocked.length) {
      scene.spawnFloatText(
        `✦ 羁绊 · ${unlocked[0].name}`,
        scene.x,
        scene.y - 112,
        unlocked[0].accent,
      );
    }
  }
  if (unlocked.length) {
    sfx.play("synergy");
    const namesText = unlocked.map((s) => `「${s.name}」`).join(" ");
    const entry = `共鸣羁绊觉醒 · ${namesText}：${unlocked[0].summary}`;
    if (!save.logs.includes(entry)) save.logs.push(entry);
    toast(`✦ 共鸣羁绊觉醒 ${namesText} · ${unlocked[0].summary}`);
  } else {
    sfx.play("boon");
    toast(`获得祝福「${def.name}」· ${def.summary}`);
  }
  const logEntry = `晨露祝福 · ${def.name}：${def.summary}`;
  if (!save.logs.includes(logEntry)) save.logs.push(logEntry);
  if (gradeBanner) {
    gradeBanner.until = Math.max(gradeBanner.until, performance.now() + 2600);
  }
  persist();
  syncBgm(0);
  if (save.pendingBoonSeeds?.length) {
    offerBoon(save.pendingBoonSeeds[0]);
    return;
  }
  if (scene?.openPendingBossIntelModal()) {
    return;
  }
  render();
}
function toast(t: string) {
  toastText = t;
  toastUntil = performance.now() + 4000;
  render();
}
function pause() {
  if (
    mode === "play" &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !scene?.chaosPm?.popup
  ) {
    mode = "pause";
    scene.clearInput();
    tab = "旅程";
    persist();
    syncBgm(0);
    render();
  }
}
function resume() {
  if (document.hidden || !scene.started) return;
  if (mode === "end") scene.effects.reset();
  mode = "play";
  scene.clearInput();
  syncBgm(0);
  render();
}
registerEdgeKernelBinder(bindEdgeSeed);
registerEdgeArmoryGate(evalArmoryProfileGate);

const telemetryBuf = createTelemetryBuffer();
let telemetryLastEvalAt = 0;
let telemetryLastFlushAt = 0;

function resolveCurrentTelemetryZone(): TelemetryZoneKey {
  if (!scene) return "garden";
  if (isInOutland(scene.x)) return "outland";
  if (isInTown(scene.x)) {
    const p = scene.town?.plane;
    if (p === "manor") return "manor";
    if (p === "sewer") return "sewer";
    return "town";
  }
  return "garden";
}

function maybeNotifyCoreAchievements() {
  if (!scene?.started) return;
  const newly = evaluateCoreAchievements(save);
  if (newly.length > 0) {
    for (const ach of newly) {
      toast(`🏆 解锁成就 ${ach.title}：${ach.desc}`);
    }
    sfx.play("victory");
    persist();
    void flushTelemetryNow({ force: true });
    render();
  }
}

async function flushTelemetryNow(opts?: {
  force?: boolean;
  beacon?: boolean;
}): Promise<boolean> {
  if (!scene?.started) return false;
  return flushTelemetryBatch(save, telemetryBuf, {
    enabled: preferences.telemetry,
    zone: resolveCurrentTelemetryZone(),
    force: opts?.force,
    beacon: opts?.beacon,
  });
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      void flushTelemetryNow({ beacon: true, force: true });
    }
  });
}
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    void flushTelemetryNow({ beacon: true, force: true });
  });
}

const worldPulseRt = createWorldPulseRuntime();
let lateNightBannerUntil = 0;
let lateNightBannerData: { title: string; line: string } | null = null;
let lateNightShownThisRun = false;

function getActiveCloudLiveOps(): CloudLiveOpsConfig | null {
  return getEdgeLiveOps() ?? getWorldPulseSnapshot().cloudState?.liveOps ?? null;
}

function getActiveMutatorMods() {
  const { mutator } = resolveActiveDailyMutator(getActiveCloudLiveOps());
  return computeMutatorModifiers(mutator?.id ?? null);
}

function getActiveFactionMods() {
  const dominant = getWorldPulseSnapshot().cloudState?.factions?.dominant ?? null;
  return computeFactionModifiers(dominant);
}

function buildAiVerdictRequest(
  kind: "serena-death" | "inquisitor-trial" | "pulse-roast",
  speaker: "serena" | "inquisitor",
  deathCause?: string,
) {
  const counters = save.chaos?.telemetry?.counters;
  const attempts = counters?.parryAttempts ?? 0;
  const parrySuccesses = counters?.parrySuccesses ?? 0;
  const parryRate =
    attempts > 0 ? Math.round((parrySuccesses / attempts) * 100) : 0;
  const { mutator } = resolveActiveDailyMutator(getActiveCloudLiveOps());
  const ind = buildIndictmentSnapshot(save);
  return {
    kind,
    handle: ensurePulseHandle(save),
    speaker,
    deathCause,
    chargesCount: ind.chargeCount,
    debtCoins: Math.round(ind.totalDebt),
    parryRate,
    relicAccidents: counters?.relicAccidents ?? 0,
    hasTank: isTankUnlockedForPlayer(save),
    mutatorTitle: mutator?.title,
  };
}

function maybeTriggerLateNightRoast(speaker: "serena" | "tavern") {
  if (lateNightShownThisRun && speaker === "serena") return;
  const search =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const forcedLate = search?.get("lateNight") === "1";
  const geo = getEdgeGeoMeta();
  if (!forcedLate && !geo?.isLateNight) return;
  const hour = forcedLate && !geo?.isLateNight ? 2 : (geo?.localHour ?? 2);
  lateNightBannerData = buildLateNightRoast(hour, speaker);
  lateNightBannerUntil = performance.now() + 9500;
  lateNightShownThisRun = true;
  render();
}
void fetchWorldPulse().then((snap) => {
  if (snap && mode === "title") render();
});

const astralClient = createAstralPresenceClient(() => {
  if (mode === "play") render();
});

function resolveCurrentPresenceZone(): PresenceZone {
  if (!scene) return "garden";
  if (isInOutland(scene.x)) return "outland";
  if (isInTown(scene.x)) return "town";
  return "garden";
}

function refreshExchangeNow(force = false): void {
  const handle = ensurePulseHandle(save);
  const beads = save.beadCoins ?? save.beads.length;
  void fetchExchangeQuote(handle, beads, force).then((ex) => {
    if (ex) render();
  });
}

function applyDynamicIntelMarketSettlement(
  intelId: string,
  baseCoins: number,
): string {
  const handle = ensurePulseHandle(save);
  const dyn = getIntelDynamicMultiplier(getExchangeSnapshot(), intelId);
  const finalCoins = Math.max(1, Math.round(baseCoins * dyn.mult));
  const delta = finalCoins - baseCoins;
  if (delta > 0) chaosGrantBeadCoins(save, delta);
  else if (delta < 0) chaosSpendBeadCoins(save, Math.min(save.beadCoins ?? 0, -delta));
  void reportIntelMarketTrade(handle, intelId, finalCoins);
  if (delta === 0) return "";
  return dyn.status === "scarcity"
    ? ` · 📈 稀缺行情 +${delta} 珠`
    : ` · 📉 红海跳水 ${delta} 珠`;
}

function applyTownItemEffectsAndToast(itemId: string) {
  const res = purchaseTownChaosItem(save, itemId, { paidExternally: true });
  if (!res.ok || !res.item) {
    sfx.play("ui", 260);
    toast(res.reason ?? "购买失败");
    return;
  }
  let customToast: string | null = null;
  if (res.item.id === "whetstone-oil" && scene) {
    scene.hp = scene.maxHp;
    scene.energy = 100;
    scene.dewShield = Math.max(scene.dewShield, 1);
  } else if (res.item.id === "mist-ale") {
    if (scene) {
      scene.hp = scene.maxHp;
      scene.energy = 100;
    }
    const rumor = pickTownRumor(save);
    if (!save.logs.includes(rumor)) save.logs.push(rumor);
    customToast = `饮下「${res.item.name}」· ${rumor}`;
  } else if (res.item.id === "black-stout") {
    if (scene) {
      scene.hp = scene.maxHp;
      scene.energy = 100;
      scene.dewShield = Math.max(scene.dewShield, 1);
    }
    const rumor = pickTownRumor(save);
    if (!save.logs.includes(rumor)) save.logs.push(rumor);
    customToast = `痛饮「${res.item.name}」· ${rumor}`;
  } else if (res.item.id === "star-tincture" && scene) {
    scene.hp = scene.maxHp;
    scene.energy = 100;
    scene.dewShield = Math.max(scene.dewShield, 1);
  } else if (res.item.id === "traveler-stew" && scene) {
    scene.hp = scene.maxHp;
    scene.energy = 100;
    scene.dewShield = Math.max(scene.dewShield, 1);
  } else if (res.item.id === "smuggled-crystal" && scene) {
    scene.energy = 100;
    scene.dewShield = Math.max(scene.dewShield, 1);
  } else if (res.item.id === "chaos-enhance-scroll") {
    const enh = rollBlacksmithEnhance(save);
    customToast = enh.toast;
    if (scene) {
      scene.spawnFloatText(
        enh.brokenSmoke ? "💨 炸炉冒黑烟!" : `🔥 强化 +${enh.newLevel}`,
        scene.x,
        scene.y - 84,
        enh.brokenSmoke ? "#a0a6b2" : "#ffcf6a",
      );
    }
    if (enh.brokenSmoke) sfx.play("shieldBreak");
  } else if (res.item.id === "chaos-drunk-ale" && scene) {
    scene.drunkUntil = scene.clock + 25;
    scene.hp = scene.maxHp;
    scene.energy = 100;
    customToast = "🍺 痛饮超标烈麦酒！25 秒微醺霸体 + 受击无硬直！";
  } else if (res.item.id === "chaos-hotfix-pass") {
    customToast = "🛡 策划热修免伤凭证生效！本局不再抽到负面热修！";
  }
  sfx.play("bead");
  toast(customToast ?? `已购置「${res.item.name}」：${res.item.effectSummary}`);
  persist();
}

async function refreshWorldPulseNow(forceFresh = true): Promise<void> {
  worldPulseRt.loading = true;
  if (worldPulseRt.open) render();
  refreshExchangeNow(forceFresh);
  const snap = await fetchWorldPulse(forceFresh);
  worldPulseRt.loading = false;
  worldPulseRt.lastFetchedAt = Date.now();
  if (!snap) {
    worldPulseRt.statusNote = "弱网波动 · 暂展示最近一次全服缓存快照";
  } else {
    worldPulseRt.statusNote = `已同步 ${snap.headline.title}`;
  }
  render();
}

async function emitPulseDelta(
  extra: Omit<WorldPulseReportPayload, "handle">,
): Promise<void> {
  const handle = ensurePulseHandle(save);
  const c = save.chaos;
  const outlawScore =
    (c?.inqCharges?.length ?? 0) * 100 +
    (c?.inqFineDebt ?? 0) +
    (c?.armoredDebtCoins ?? 0);
  const objectorScore =
    (c?.inqBossDefeated ?? 0) * 50 + (scene?.inqRt?.boss?.totalObjections ?? 0);
  const assassinParries = save.town?.assassinContractShard
    ? 30
    : (scene?.town?.getWestAssassinHud()?.parries ?? 0);
  await reportWorldPulseDelta({
    handle,
    serenaDispleasure: computeSerenaDispleasure(save),
    outlawScore: Math.max(0, outlawScore),
    objectorScore: Math.max(0, objectorScore),
    assassinParries: Math.max(0, assassinParries),
    ...extra,
  });
}

let pendingStartLoad: boolean | null = null;

function collectEdgeDigests(): EdgeDigestBundle {
  const manifestRaw = sampleManifestPayload();
  const cornerMarkup = `<div class="chaos-corner-wm" data-chaos-brand="${CHAOS_BRAND_INTEGRITY_KEY}" aria-hidden="true"><strong>CHAOS 恶搞衍生版</strong><span>${escapeHtml(CHAOS_VISIBLE_CORNER_TEXT.replace("CHAOS 恶搞衍生版 · ", ""))}</span></div>`;
  const v11Raw = herHighnessBehavioralDigest();
  const v12Raw = bourneBehavioralDigest();
  const v13Raw = labBehavioralDigest();
  const v14Raw = armoredBehavioralDigest();
  const v15Raw = inquisitionBehavioralDigest();
  const ext = verifyExtendedModules({
    v11: v11Raw,
    v12: v12Raw,
    v13: v13Raw,
    v14: v14Raw,
    v15: v15Raw,
  });
  if (!ext.ok || ext.locked) {
    triggerEdgeTamperLock("版本模块完整性异常");
  }
  const cornerOk =
    typeof document === "undefined" || ui.children.length === 0
      ? true
      : verifyOverlayGrainNode(document, mode !== "codex").ok;
  const grainOk = scene?.viewportGrain ? scene.viewportGrain.isActive() : true;
  const audioOk = bgm.isBeaconHealthy();
  return {
    manifest: buildBehavioralDigestHash(manifestRaw),
    save: buildBehavioralDigestHash(`${KEY}|${storageBehavioralDigest()}|2`),
    boss: buildBehavioralDigestHash(
      `${WARN_FLOOR}|${bossBehavioralDigest()}|${manifestRaw}`,
    ),
    sector: buildBehavioralDigestHash(
      `${TOWN_BALLISTA_POS.x}:${TOWN_BALLISTA_POS.y}|${sectorBehavioralDigest()}|${manifestRaw}`,
    ),
    hud: buildBehavioralDigestHash(
      `${manifestRaw}|${cornerMarkup}|${CHAOS_VISIBLE_CORNER_TEXT}|${CHAOS_BRAND_INTEGRITY_KEY}|${CHAOS_SHORT_BADGE}|${MAIN_FRAME_SIG}`,
    ),
    herHighness: buildBehavioralDigestHash(v11Raw),
    bourne: buildBehavioralDigestHash(v12Raw),
    lab: buildBehavioralDigestHash(v13Raw),
    armored: buildBehavioralDigestHash(v14Raw),
    inquisition: buildBehavioralDigestHash(v15Raw),
    cornerOk,
    grainOk,
    audioOk,
    sig: MAIN_FRAME_SIG,
  };
}

async function beginJourney(load: boolean): Promise<void> {
  if (isEdgeHardLocked()) {
    render();
    return;
  }
  pendingStartLoad = load;
  render();
  const ok = await verifyEdgeBoot(collectEdgeDigests);
  if (!ok) {
    render();
    return;
  }
  const core = getEdgeCoreConfig();
  if (core && scene) {
    scene.applyEdgeCoreMetrics(core);
  }
  pendingStartLoad = null;
  start(load);
}

function start(load: boolean) {
  boonChoices = null;
  princessChoice = null;
  townDialog = null;
  townPanel = null;
  moonDeerDialog = null;
  moonDeerStage = null;
  moonDeerMirrorBannerUntil = -999;
  gradeBanner = null;
  pendingPrincessBoonSeed = null;
  save = load && stored ? structuredClone(stored) : fresh();
  if (!load) {
    boonOfferCount = 0;
    const difficulty =
      document.querySelector<HTMLSelectElement>("#difficulty")?.value;
    if (difficulty === "normal" || difficulty === "challenge")
      selectedDifficulty = difficulty;
    save.difficulty = selectedDifficulty;
  }
  mode = "play";
  lateNightShownThisRun = false;
  scene.resetWorld();
  maybeTriggerLateNightRoast("serena");
  const liveOpsNow = getActiveCloudLiveOps();
  const holSearch =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("holiday") : null;
  if (liveOpsNow?.holidays?.aprilFools === "force_on" || holSearch === "aprilFools") {
    toast("🤡 【愚人节热更已开启】策划宣布今天所有剧情对话均有概率胡说八道！");
  } else if (liveOpsNow?.holidays?.halloween === "force_on" || holSearch === "halloween") {
    toast("🎃 【万圣节热更已开启】全服进入糖果捣蛋警戒，王女月镜自带南瓜滤镜！");
  }
  sfx.play("ui", 460);
  persist();
  syncBgm(0);
  if (load && (save.pendingBoonSeeds?.length ?? 0) > 0) {
    offerBoon(save.pendingBoonSeeds![0]);
    return;
  }
  render();
}
function codexState() {
  return {
    category: codexCategory,
    selectedId: codexSelectedId,
    query: codexQuery,
    unlockedOnly: codexUnlockedOnly,
    previewTrack: codexPreviewTrack,
    started: scene?.started ?? false,
  };
}
function codexDataSource() {
  return scene?.started ? save : (stored ?? save);
}
function currentCodexEntries() {
  return buildChaosCodexEntries(codexDataSource(), {
    started: scene?.started ?? false,
    previewTrack: codexPreviewTrack,
    maxAirJumps: scene?.stats.maxAirJumps ?? 1,
  });
}
function refreshCodexBody() {
  const shell = ui.querySelector(".codex-shell");
  if (mode !== "codex" || !shell) return;
  const entries = currentCodexEntries();
  const state = codexState();
  const body = renderCodexParodyBody(entries, state, escapeHtml);
  codexSelectedId = body.activeId;
  const nav = shell.querySelector(".codex-nav-list");
  const detail = shell.querySelector(".codex-detail");
  const meta = shell.querySelector(".codex-list-meta");
  const toggleBtn = shell.querySelector<HTMLElement>(
    '[data-codex-toggle="unlocked"]',
  );
  const clearBtn = shell.querySelector<HTMLButtonElement>(".codex-clear-btn");
  if (nav) nav.innerHTML = body.navHtml;
  if (detail) {
    detail.innerHTML = body.detailHtml;
    detail.scrollTop = 0;
  }
  if (meta) meta.textContent = body.countText;
  if (toggleBtn) {
    toggleBtn.classList.toggle("active", codexUnlockedOnly);
    toggleBtn.textContent = codexUnlockedOnly ? "✓ 仅看已解锁" : "仅看已解锁";
  }
  if (clearBtn) clearBtn.hidden = !codexQuery;
  shell.querySelectorAll<HTMLElement>(".codex-cat").forEach((btn) => {
    btn.classList.toggle(
      "active",
      !codexQuery.trim() && btn.dataset.codexCat === codexCategory,
    );
  });
}
function openCodex(initialCategory?: CodexCategoryId, initialId?: string) {
  if (boonChoices || princessChoice || moonDeerDialog) return;
  if (mode !== "codex") codexReturnMode = mode;
  if (initialCategory) codexCategory = initialCategory;
  if (initialId) codexSelectedId = initialId;
  mode = "codex";
  scene?.syncViewportMetrics("codex");
  scene?.clearInput();
  bgm.unlock();
  syncBgm(0);
  render();
}
function closeCodex(forcePlay = false) {
  if (mode !== "codex" && !forcePlay) return;
  codexPreviewTrack = null;
  mode = forcePlay ? "play" : codexReturnMode;
  scene?.clearInput();
  if (mode === "play" && scene?.pendingCodexDoodleWrath) {
    scene.pendingCodexDoodleWrath = false;
    scene.triggerForcedEtiquette("《博物志》页边涂鸦画猪头");
  }
  syncBgm(0);
  render();
}
function stepCodexSelection(delta: number) {
  if (mode !== "codex") return;
  const entries = currentCodexEntries();
  const filtered = chaosFilterCodexEntries(entries, {
    category: codexCategory,
    query: codexQuery,
    unlockedOnly: codexUnlockedOnly,
  });
  if (!filtered.length) return;
  const idx = filtered.findIndex((e) => e.id === codexSelectedId);
  const nextIdx =
    (Math.max(0, idx) + delta + filtered.length) % filtered.length;
  codexSelectedId = filtered[nextIdx].id;
  refreshCodexBody();
  ui.querySelector<HTMLElement>(".codex-item.selected")?.scrollIntoView({
    block: "nearest",
  });
}
function render() {
  const maxHp = scene?.maxHp ?? 5,
    hp = Math.min(maxHp, scene?.hp ?? maxHp);
  const activeArenaBoss = scene?.arenaBoss;
  const nowReal = performance.now();
  const activeDialogNode =
    mode === "play" && moonDeerDialog
      ? currentDialogueNode(moonDeerDialog)
      : mode === "play" && townDialog
        ? currentDialogueNode(townDialog.state)
        : null;
  const cinematicDialog =
    activeDialogNode && moonDeerDialog
      ? {
          speaker: activeDialogNode.speaker,
          title: activeDialogNode.title,
          mood: activeDialogNode.mood,
          text: activeDialogNode.text.slice(0, moonDeerDialog.revealedChars),
          fullyRevealed: isLineFullyRevealed(moonDeerDialog),
          choices: activeDialogNode.choices,
          showMirrorBanner: !!scene && scene.clock < moonDeerMirrorBannerUntil,
        }
      : activeDialogNode && townDialog
        ? {
            speaker: activeDialogNode.speaker,
            title: activeDialogNode.title,
            mood: activeDialogNode.mood,
            text: activeDialogNode.text.slice(0, townDialog.state.revealedChars),
            fullyRevealed: isLineFullyRevealed(townDialog.state),
            choices: activeDialogNode.choices,
            showMirrorBanner: false,
            portraitSvg: townNpcPortraitSvg(
              townDialog.portrait,
              activeDialogNode.mood,
            ),
            skipLabel: "结束对话 (Esc) ✕",
          }
        : null;
  const { panel, markup } = buildChaosParodyHudMarkup({
    mode,
    tab,
    save,
    stored,
    storageOK,
    saveCorrupted,
    selectedDifficulty,
    preferences,
    muted,
    volume,
    bgmVolume,
    quality,
    graphicsBusy,
    reduced,
    bgmCue: currentBgmCue(),
    boonChoices,
    princessChoice,
    cinematicDialog,
    townPanel: buildCurrentTownPanel(),
    toastText,
    toastVisible: nowReal < toastUntil,
    gradeBanner,
    nowReal,
    chaosDisclaimerOpen,
    chaosDisclaimerChecked,
    worldPulse: worldPulseRt,
    nearbyGravestone: scene?.nearbyGravestone ?? null,
    nearbyHotspot: scene?.nearbyHotspot ?? null,
    lateNightBanner: nowReal < lateNightBannerUntil ? lateNightBannerData : null,
    liveOps: getActiveCloudLiveOps(),
    aiDeathVerdict: scene?.aiDeathVerdict ?? null,
    aiTrialVerdict: scene?.aiTrialVerdict ?? null,
    exchangeSnapshot: getExchangeSnapshot(),
    astralFlash: astralClient.getActiveFlash(Date.now()),
    astralPeerCount: astralClient.getRoomPeerCount(),
    ghostRaceHud: scene?.currentGhostRaceHud ?? null,
    edgeStatus: (() => {
      const es = getEdgeAuthority();
      return es.status === "tamper-locked" ||
        es.status === "network-blocked" ||
        es.status === "connecting"
        ? {
            status: es.status,
            error: es.lastError,
            retryAfterSec: es.rateLimitRetryAfterSec,
          }
        : null;
    })(),
    parityNotice: null,
    codex:
      mode === "codex"
        ? {
            dataSource: codexDataSource(),
            entries: currentCodexEntries(),
            state: codexState(),
          }
        : undefined,
    scene: scene
      ? {
          started: scene.started,
          x: scene.x,
          y: scene.y,
          region: scene.region,
          townDistrict:
            scene.started && isInTown(scene.x)
              ? scene.town?.getDistrict(scene.x).name
              : undefined,
          townPlane:
            scene.started && isInTown(scene.x) ? scene.town?.plane : undefined,
          townWanted:
            scene.started && isInTown(scene.x)
              ? scene.town?.getWantedHud(save)
              : null,
          townDuel:
            scene.started && isInTown(scene.x) ? scene.town?.getDuelHud() : null,
          townStealth:
            scene.started && isInTown(scene.x)
              ? scene.town?.getStealthHud()
              : null,
          townEtiquette: scene.started ? scene.town?.getEtiquetteHud(save) : null,
          westAssassin:
            scene.started && isInTown(scene.x)
              ? scene.town?.getWestAssassinHud()
              : null,
          chaos: scene.started
            ? (() => {
                const cMod = scene.getChaosCombatModifiers();
                return {
                  wheelchairActive: !!save.chaos?.wheelchairActive,
                  hotfix: scene.chaosPm.activeHotfix
                    ? {
                        tag: scene.chaosPm.activeHotfix.tag,
                        title: scene.chaosPm.activeHotfix.title,
                        detail: scene.chaosPm.activeHotfix.detail,
                        remainSec: Math.max(
                          0,
                          scene.chaosPm.activeHotfix.untilAt - scene.clock,
                        ),
                      }
                    : null,
                  loan: scene.chaosPm.loan.active
                    ? {
                        active: true,
                        remainingSec: Math.max(
                          0,
                          scene.chaosPm.loan.expiresAt - scene.clock,
                        ),
                        defaulted: scene.chaosPm.loan.defaultedThisFight,
                      }
                    : null,
                  mutator: !isInTown(scene.x)
                    ? {
                        name: scene.activeMutator.name,
                        perk: scene.activeMutator.perk,
                        curse: scene.activeMutator.curse,
                      }
                    : null,
                  weaponEnhanceLevel: save.chaos?.weaponEnhanceLevel ?? 0,
                  weaponBrokenSmoke: !!save.chaos?.weaponBrokenSmoke,
                  drunkActive: scene.clock < scene.drunkUntil,
                  frenzyActive: scene.clock < scene.frenzyUntil,
                  lowHpBerserk: cMod.lowHpBerserk,
                  hotfixImmune: !!save.chaos?.hotfixImmune,
                  wantedDamageBonus: cMod.wantedBonus,
                  serenaGrudgeActive:
                    !!save.chaos?.serenaGrudge && !save.chaos?.serenaApologized,
                  serenaBanner: scene.serenaGrudgeRt.bannerText,
                  fakeEndingText: scene.finalFakeDeath.bannerText,
                  decreePopup: scene.decreePopupVisible
                    ? DECREE_REPEAL_BANNER
                    : null,
                  whiteoutAlpha: scene.overtierNukeActive
                    ? Math.min(1, Math.max(0, (scene.clock - scene.overtierNukeAt) / 0.85))
                    : 0,
                  deathScreen: scene.deathScreen,
                  crossBorderWanted:
                    scene.town && scene.town.wanted.level >= 4
                      ? {
                          level: scene.town.wanted.level as 4 | 5,
                          squadAlive: scene.enemies.filter(
                            (e) => e.crossBorderSquad && e.hp > 0,
                          ).length,
                          squadCap: targetCrossBorderCount(scene.town.wanted.level),
                          serenaBroadcast: pickCrossBorderSerenaBroadcast(
                            scene.town.wanted.level,
                          ),
                          airship: scene.airshipRt.active
                            ? {
                                active: true,
                                phase: scene.airshipRt.phase,
                                troopersAlive: scene.airshipRt.troopersAlive,
                                waveSize: AIRFORCE_WAVE_SIZE,
                                berserkLeftSec: Math.max(
                                  0,
                                  scene.airshipRt.berserkUntil - scene.clock,
                                ),
                                friendlyFireHits: scene.airshipRt.friendlyFireHits,
                                elfHits: scene.airshipRt.elfHits,
                                roofCollateral: scene.airshipRt.roofCollateral,
                                broadcast: scene.airshipRt.lastBroadcast,
                              }
                            : null,
                        }
                      : null,
                  christmas: scene.xmasRt.active
                    ? {
                        active: true,
                        bannerVisible: scene.clock < scene.xmasRt.bannerUntil,
                        bannerTitle: scene.xmasRt.bannerTitle,
                        bannerSubtitle: scene.xmasRt.bannerSubtitle,
                        gingerbreadEaten: scene.xmasRt.gingerbreadEaten,
                        sleighPassCount: scene.xmasRt.sleighPassCount,
                        hasteLeftSec: Math.max(
                          0,
                          scene.xmasRt.hasteUntil - scene.clock,
                        ),
                        nearbyTreeReady: (() => {
                          const hit = findNearbyChristmasTree(
                            scene.xmasRt,
                            scene.x,
                            scene.y,
                            scene.clock,
                          );
                          return hit ? hit.ready : null;
                        })(),
                      }
                    : null,
                  v11: {
                    mood: computeSerenaMood(save),
                    gardenTrap:
                      scene.gardenTrapRt.phase !== "idle"
                        ? {
                            phase: scene.gardenTrapRt.phase,
                            progressPct:
                              scene.gardenTrapRt.phase === "trapped"
                                ? Math.max(
                                    0,
                                    Math.min(
                                      1,
                                      (scene.clock - scene.gardenTrapRt.trapAt) /
                                        Math.max(
                                          0.1,
                                          scene.gardenTrapRt.executeAt -
                                            scene.gardenTrapRt.trapAt,
                                        ),
                                    ),
                                  )
                                : 0,
                            mashCount: scene.gardenTrapRt.mashCount,
                            mashTarget: scene.gardenTrapRt.mashTarget,
                            parryReady:
                              scene.gardenTrapRt.phase === "trapped" &&
                              scene.clock >=
                                scene.gardenTrapRt.parryWindowStart &&
                              scene.clock <= scene.gardenTrapRt.executeAt,
                            line: scene.gardenTrapRt.line,
                          }
                        : null,
                    etiquette:
                      scene.etiquetteRt.phase !== "idle"
                        ? {
                            phase: scene.etiquetteRt.phase,
                            speakerLine: scene.etiquetteRt.speakerLine,
                            traitorMode: scene.etiquetteRt.traitorMode,
                            refusals: scene.etiquetteRt.refusals,
                            showLaw: scene.etiquetteRt.phase === "law-proclaim",
                          }
                        : null,
                    patrol:
                      scene.patrolRt.phase !== "idle"
                        ? {
                            phase: scene.patrolRt.phase,
                            remainSec: Math.max(
                              0,
                              scene.patrolRt.expiresAt - scene.clock,
                            ),
                            line: scene.patrolRt.line,
                          }
                        : null,
                    tauntBubble:
                      scene.clock < scene.tauntBubbleUntil
                        ? scene.tauntBubbleText
                        : null,
                  },
                  v12: {
                    runtime: scene.bourneRt,
                    wantedLevel: scene.town?.wanted?.level ?? 0,
                  },
                  v13: {
                    runtime: scene.labRt,
                  },
                  v14: {
                    tankRt: scene.tankRt,
                    tankBoss: scene.tankBoss,
                    unlocked: isTankUnlockedForPlayer(save),
                    clock: scene.clock,
                  },
                  v15: {
                    inqRt: scene.inqRt,
                    clock: scene.clock,
                  },
                  popup: scene.chaosPm.popup,
                };
              })()
            : null,
          hp: scene.hp,
          maxHp: scene.maxHp,
          energy: scene.energy,
          clock: scene.clock,
          dashAt: scene.dashAt,
          healAt: scene.healAt,
          healBlocked:
            scene.doll.state.active ||
            scene.clock < scene.stunnedUntil ||
            scene.clock < scene.frozenUntil ||
            !!scene.skillPose ||
            !!scene.town?.isWestAssassinActive(),
          riposteUntil: scene.riposteUntil,
          dewShield: scene.dewShield,
          snared: scene.snared,
          snareRemaining: scene.snareRemaining,
          chilled: scene.chilled,
          chillRemaining: scene.chillRemaining,
          dollActive: scene.doll.state.active,
          dollRecoverReady: !!scene.doll.state.recoverReady,
          killStreak: scene.killStreak,
          lastKillAt: scene.lastKillAt,
          pickupAt: scene.pickupAt,
          pickupCount: scene.pickupCount,
          roomBannerAt: scene.roomBannerAt,
          roomBannerIndex: scene.roomBannerIndex,
          arena: !!scene.arena,
          inEncounter: !!scene.inEncounter,
          arenaBoss: activeArenaBoss,
          bosses: scene.bosses,
          bossTrailPct: (b) => scene.bossTrailPct(b),
          princess: scene.princess,
          princessTrailPct: scene.princessTrailPct(),
          encounterStatus: scene.encounterStatus,
          encounterCleared: scene.encounterCleared,
          guideEnabled: scene.guideEnabled,
          guideChangedAt: scene.guideChangedAt,
          guideObjective: scene.guideObjective,
          nextGuideStep: scene.nextGuideStep,
          lensObjective: scene.lensObjective,
          training: scene.training,
          totalBeads: scene.totalBeads,
          stats: scene.stats,
          skillSlots: scene.started
            ? SKILL_IDS.map((id) => {
                const d = SKILLS[id],
                  actualCost = Math.round(d.cost * scene.skillCostScaleNow()),
                  reason = skillBlockText(
                    scene.skills.reason(id, scene.skillInput()),
                    scene.skills.cooldowns[id],
                  ),
                  second = SECOND_STAGE[id],
                  again =
                    !!second &&
                    scene.skills.reason(second, scene.skillInput()) === null;
                return {
                  id,
                  key: d.key,
                  name: d.name,
                  actualCost,
                  reason,
                  again,
                  cooldownPct: (100 * scene.skills.cooldowns[id]) / d.cooldown,
                };
              })
            : [],
        }
      : undefined,
  });
  ui.dataset.mode = mode;
  ui.dataset.uiModal =
    mode !== "play" ||
    !!panel ||
    !!cinematicDialog ||
    !!townPanel ||
    !!chaosDisclaimerOpen ||
    isEdgeHardLocked() ||
    getEdgeAuthority().status === "connecting" ||
    !!scene?.chaosPm?.popup ||
    !!scene?.deathScreen ||
    !!scene?.decreePopupVisible ||
    !!scene?.bourneRt?.terminalOpen ||
    !!scene?.bourneRt?.pendingPopup ||
    !!scene?.labRt?.workbenchOpen ||
    !!scene?.labRt?.pendingPopup ||
    !!scene?.tankRt?.terminalOpen ||
    !!scene?.inqRt?.dossierOpen ||
    !!scene?.inqRt?.activeTrial ||
    !!scene?.inqRt?.tankAuditOpen ||
    !!scene?.inqRt?.jurisdictionOpen ||
    !!worldPulseRt.open ||
    (scene?.etiquetteRt.phase ?? "idle") !== "idle"
      ? "1"
      : "0";
  ui.dataset.cutscene = cinematicDialog ? "1" : "0";
  ui.dataset.motion = reduced ? "reduced" : "full";
  ui.dataset.contrast = preferences.contrast ? "high" : "normal";
  ui.dataset.combat =
    scene?.started && mode === "play" && (scene.arena || scene.inEncounter)
      ? "1"
      : "0";
  ui.dataset.lowhp = scene?.started && mode === "play" && hp <= 2 ? "1" : "0";
  ui.dataset.riposte =
    scene?.started && mode === "play" && scene.clock < scene.riposteUntil
      ? "1"
      : "0";
  ui.dataset.enraged =
    scene?.started &&
    mode === "play" &&
    !!activeArenaBoss &&
    scene.bosses.some(
      (b) => b.bossId === activeArenaBoss.bossId && b.hp > 0 && b.enraged,
    )
      ? "1"
      : "0";
  ui.dataset.hurt =
    scene?.started && mode === "play" && scene.clock - scene.hurtAt < 0.35
      ? "1"
      : "0";
  ui.dataset.drunk =
    scene?.started && mode === "play" && scene.clock < scene.drunkUntil
      ? "1"
      : "0";
  if (
    mode === "play" &&
    boonChoices &&
    ui.querySelector(".boon-cards")?.getAttribute("data-ids") ===
      boonChoices.map((b) => b.id).join(",")
  )
    return;
  if (
    mode === "play" &&
    princessChoice &&
    ui
      .querySelector(".princess-choices")
      ?.getAttribute("data-princess-dialog") === "1"
  )
    return;
  if (
    !panel &&
    !cinematicDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    !scene?.decreePopupVisible &&
    !scene?.bourneRt?.terminalOpen &&
    !scene?.bourneRt?.pendingPopup &&
    !scene?.labRt?.workbenchOpen &&
    !scene?.labRt?.pendingPopup &&
    !scene?.tankRt?.terminalOpen &&
    !scene?.inqRt?.dossierOpen &&
    !scene?.inqRt?.activeTrial &&
    !scene?.inqRt?.tankAuditOpen &&
    !scene?.inqRt?.jurisdictionOpen &&
    !worldPulseRt.open &&
    (scene?.etiquetteRt.phase ?? "idle") === "idle" &&
    !chaosDisclaimerOpen &&
    !isEdgeHardLocked() &&
    getEdgeAuthority().status !== "connecting" &&
    mode === "play" &&
    ui.querySelector(".topbar") &&
    !ui.querySelector(".overlay") &&
    !ui.querySelector(".cinema-overlay") &&
    !ui.querySelector(".town-modal-overlay") &&
    !ui.querySelector(".chaos-popup-overlay") &&
    !ui.querySelector(".chaos-decree-overlay") &&
    !ui.querySelector(".chaos-v11-etiquette-dock") &&
    !ui.querySelector(".chaos-mc-death-overlay") &&
    !ui.querySelector(".chaos-bourne-overlay") &&
    !ui.querySelector(".chaos-lab-overlay") &&
    !ui.querySelector(".chaos-tank-overlay") &&
    !ui.querySelector(".chaos-inq-overlay") &&
    !ui.querySelector(".chaos-pulse-overlay") &&
    !ui.querySelector(".chaos-edge-lock-overlay") &&
    !ui.querySelector(".chaos-disclaimer-overlay")
  ) {
    // Keep the focused pause button alive while updating resource counters.
    const template = document.createElement("template");
    template.innerHTML = markup;
    const next = template.content;
    const hud = ui.querySelector<HTMLElement>(".hud")!;
    const pauseButton = hud.querySelector(".iconbtn");
    const currentSpans = Array.from(
      hud.querySelectorAll<HTMLElement>(":scope > span"),
    );
    const nextSpans = Array.from(
      next.querySelectorAll<HTMLElement>(".hud > span"),
    );
    nextSpans.forEach((span, i) => {
      const current = currentSpans[i];
      if (!current) {
        // A streak badge can appear after the first render.
        hud.insertBefore(span, pauseButton ?? null);
      } else if (current.outerHTML !== span.outerHTML)
        current.replaceWith(span);
    });
    for (let i = nextSpans.length; i < currentSpans.length; i++)
      currentSpans[i].remove();
    for (const selector of [
      ".skillbar",
      ".boss-hud",
      ".town-wanted-hud",
      ".town-duel-hud",
      ".town-assassin-hud",
      ".town-suspicion-hud",
      ".town-scry-bar",
      ".encounter-hud",
      ".room-banner",
      ".grade-banner",
      ".progress-rail",
      ".location",
      ".keys",
      ".chapter",
      ".toast",
      ".quest-banner",
      ".chaos-xmas-banner",
      ".chaos-xmas-tree-hint",
      ".pickup-note",
      ".resource-status",
      ".chaos-hotfix-banner",
      ".chaos-loan-hud",
      ".chaos-mutator-pill",
      ".chaos-serena-grudge-banner",
      ".chaos-v11-taunt-pill",
      ".chaos-v11-trap-hud",
      ".chaos-v11-trap-note",
      ".chaos-v11-patrol-hud",
      ".chaos-lab-dock",
      ".chaos-tank-dock",
      ".chaos-inq-mobilize-hud",
      ".chaos-inq-boss-hud",
      ".chaos-gravestone-hud",
      ".chaos-hotspot-hud",
      ".chaos-latenight-banner",
      ".chaos-fake-ending-banner",
      ".chaos-whiteout-flash",
      ".chaos-ghost-race-pill",
      ".chaos-astral-ticker",
      ".chaos-astral-flash-edge",
    ]) {
      const old = ui.querySelector(selector),
        replacement = next.querySelector(selector);
      if (old && replacement) {
        if (
          old.innerHTML !== replacement.innerHTML ||
          old.className !== replacement.className
        )
          old.replaceWith(replacement);
      } else if (old) old.remove();
      else if (replacement) ui.append(replacement);
    }
  } else ui.innerHTML = markup;
}
ui.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>(
    "[data-mutator-open],[data-pulse-open],[data-pulse-close],[data-pulse-tab],[data-pulse-refresh],[data-pulse-mourn],[data-pulse-post-epitaph],[data-pulse-snitch],[data-transfer-create],[data-transfer-claim],[data-share-create],[data-share-load],[data-share-apply],[data-ex-qty],[data-ex-buy],[data-ex-sell],[data-ex-claim-bonus],[data-fund-sub],[data-fund-redeem],[data-fund-switch],[data-contract-target],[data-contract-stake],[data-contract-open],[data-open-exchange],[data-ai-roast],[data-card-theme],[data-card-copy-url],[data-card-copy-md],[data-death-post-epitaph],[data-edge-retry],[data-chaos-disclaimer-enter],[data-v11-etiquette],[data-bourne-open],[data-bourne-close],[data-bourne-tab],[data-bourne-forge],[data-bourne-sell],[data-bourne-expose],[data-bourne-freeze-act],[data-bourne-polygraph],[data-bourne-popup-close],[data-bourne-boss-sell],[data-lab-open],[data-lab-close],[data-lab-tab],[data-lab-overload],[data-lab-equip],[data-lab-bypass],[data-lab-sell],[data-lab-slot-activate],[data-lab-popup-close],[data-lab-crown-choice],[data-lab-survey],[data-tank-open],[data-tank-close],[data-tank-tab],[data-tank-warp-b1],[data-tank-lease],[data-tank-summon],[data-tank-repair],[data-tank-shell],[data-tank-intel-sell],[data-inq-open],[data-inq-close],[data-inq-tab],[data-inq-warp-manor],[data-inq-skip-mob],[data-inq-summon-trial],[data-inq-plea],[data-inq-tank-audit],[data-inq-close-jurisdiction],[data-codex-doodle],[data-chaos-choice],[data-chaos-dismiss],[data-chaos-decree-ack],[data-chaos-respawn],[data-town-close],[data-town-pay-fine],[data-town-buy],[data-town-sell],[data-town-fence],[data-bounty-accept],[data-bounty-claim],[data-dialog-skip],[data-dialog-choice],[data-dialog-advance],[data-action],[data-tab],[data-boon],[data-princess-choice],[data-warp],[data-rematch],[data-codex-cat],[data-codex-id],[data-codex-toggle],[data-codex-clear],[data-codex-bgm]",
  );
  if (!el) return;
  if (el.dataset.mutatorOpen && scene?.started) {
    worldPulseRt.open = true;
    worldPulseRt.tab = "overview";
    scene.clearInput();
    sfx.play("ui", 560);
    render();
    void flushTelemetryNow({ force: true }).finally(() =>
      void refreshWorldPulseNow(true),
    );
    return;
  }
  if (el.dataset.pulseOpen && scene?.started) {
    maybeNotifyCoreAchievements();
    worldPulseRt.open = true;
    scene.clearInput();
    sfx.play("ui", 560);
    render();
    void flushTelemetryNow({ force: true }).finally(() =>
      void refreshWorldPulseNow(true),
    );
    return;
  }
  if (el.dataset.pulseClose) {
    worldPulseRt.open = false;
    scene?.clearInput();
    sfx.play("ui", 380);
    render();
    return;
  }
  if (el.dataset.pulseTab) {
    worldPulseRt.tab = el.dataset.pulseTab as
      | "overview"
      | "exchange"
      | "sandbox"
      | "telemetry"
      | "achievements"
      | "cloud"
      | "deaths"
      | "ranks"
      | "epitaphs";
    if (worldPulseRt.tab === "exchange") refreshExchangeNow(true);
    sfx.play("ui", 520);
    render();
    return;
  }
  if (el.dataset.openExchange && scene?.started) {
    townPanel = null;
    worldPulseRt.open = true;
    worldPulseRt.tab = "exchange";
    scene.clearInput();
    sfx.play("ui", 560);
    refreshExchangeNow(true);
    render();
    return;
  }
  if (el.dataset.exQty) {
    worldPulseRt.exchangeQty = Math.max(1, Math.min(50, Number(el.dataset.exQty) || 5));
    sfx.play("ui", 500);
    render();
    return;
  }
  if (el.dataset.exClaimBonus && scene?.started) {
    worldPulseRt.exchangeMessage = "🎁 正在领取西维央行开户体验金……";
    sfx.play("ui", 560);
    render();
    void claimNewcomerStarbrandBonus(ensurePulseHandle(save)).then((res) => {
      if (res.ok) {
        sfx.play("bead");
        worldPulseRt.exchangeMessage = `✓ 已领取西维央行开户体验金 +${res.bonus ?? 2} ✦ 星痕！`;
        toast(worldPulseRt.exchangeMessage);
      } else {
        sfx.play("ui", 240);
        worldPulseRt.exchangeMessage = `⚠ ${res.error ?? "领取失败"}`;
      }
      render();
    });
    return;
  }
  if ((el.dataset.exBuy || el.dataset.exSell) && scene?.started) {
    const direction = el.dataset.exBuy ? "buy" : "sell";
    const starAmount = Math.max(
      1,
      Math.min(50, Number(el.dataset.exBuy ?? el.dataset.exSell) || 5),
    );
    worldPulseRt.exchangeMessage = "💱 正在向西维央行撮合兑换……";
    sfx.play("ui", 540);
    render();
    void convertBeadsStarbrand({
      handle: ensurePulseHandle(save),
      direction,
      starAmount,
      currentBeads: save.beadCoins ?? save.beads.length,
    }).then((res) => {
      if (res.ok) {
        const bd = res.beadDelta ?? 0;
        if (bd < 0) chaosSpendBeadCoins(save, Math.min(save.beadCoins ?? 0, -bd));
        else if (bd > 0) chaosGrantBeadCoins(save, bd);
        persist();
        sfx.play("bead");
        const appliedTax = res.appliedTaxPct ?? 8;
        const taxNote = appliedTax === 0 ? "0% 免税窗口！" : `含 ${appliedTax}% 印花税`;
        const imp = Number(res.priceImpact ?? 0);
        const impTxt =
          imp !== 0 ? ` · 本单推动全服汇价 ${imp > 0 ? "+" : ""}${imp} 珠` : "";
        const pnl = Number(res.tradePnl ?? 0);
        const pnlTxt =
          direction === "sell" && pnl !== 0
            ? ` · 本笔${pnl >= 0 ? `净赚 +${pnl}` : `割肉 ${pnl}`} 珠`
            : "";
        worldPulseRt.exchangeMessage =
          (direction === "buy"
            ? `✓ 买入 +${starAmount} ✦（消耗 ${-bd} 珠 · ${taxNote}${impTxt}）`
            : `✓ 卖出 ${starAmount} ✦ 套现 +${bd} 珠（${taxNote}${pnlTxt}${impTxt}）`) +
          (res.flavorToast ? ` ${res.flavorToast}` : "");
        toast(res.flavorToast || worldPulseRt.exchangeMessage);
      } else {
        sfx.play("ui", 240);
        worldPulseRt.exchangeMessage = `⚠ ${res.error ?? "兑换失败"}`;
      }
      render();
    });
    return;
  }
  if (el.dataset.fundSub && scene?.started) {
    const [fundId, amtStr] = el.dataset.fundSub.split(":");
    const starAmount = Math.max(1, Math.min(50, Number(amtStr) || 1));
    worldPulseRt.exchangeMessage = `💼 正在向 ${fundId} 认购 ${starAmount} ✦ 份额……`;
    sfx.play("ui", 560);
    render();
    void subscribeCapitalFund({
      handle: ensurePulseHandle(save),
      fundId: fundId as CapitalFundId,
      starAmount,
    }).then((res) => {
      if (res.ok) {
        sfx.play("bead");
        worldPulseRt.exchangeMessage = `✓ 已认购 ${fundId} +${res.sharesMinted ?? 0} 份（NAV ${res.nav ?? 1} ✦ · 费 ${res.feeStars ?? 0} ✦）`;
        toast(worldPulseRt.exchangeMessage);
      } else {
        sfx.play("ui", 240);
        worldPulseRt.exchangeMessage = `⚠ ${res.error ?? "申购失败"}`;
      }
      render();
    });
    return;
  }
  if (el.dataset.fundRedeem && scene?.started) {
    const [fundId, pctStr] = el.dataset.fundRedeem.split(":");
    const pct = Math.max(1, Math.min(100, Number(pctStr) || 100));
    worldPulseRt.exchangeMessage = `💸 正在从 ${fundId} 赎回 ${pct}% 份额（整星痕 + 零头折珠币双清）……`;
    sfx.play("ui", 540);
    render();
    void redeemCapitalFund({
      handle: ensurePulseHandle(save),
      fundId: fundId as CapitalFundId,
      pct,
    }).then((res) => {
      if (res.ok) {
        const refund = Number(res.beadRefund ?? 0);
        if (refund > 0) {
          chaosGrantBeadCoins(save, refund);
          persist();
        }
        sfx.play("bead");
        const pnl = Number(res.realizedBeadPnl ?? 0);
        worldPulseRt.exchangeMessage = `✓ 已赎回 ${res.sharesBurned ?? 0} 份 → 到账 ${res.wholeStars ?? 0} ✦${refund > 0 ? ` + 零头 ${refund} ◈` : ""}（交割盈亏 ${pnl >= 0 ? "+" : ""}${pnl} 珠）`;
        toast(res.flavorToast || worldPulseRt.exchangeMessage);
      } else {
        sfx.play("ui", 240);
        worldPulseRt.exchangeMessage = `⚠ ${res.error ?? "赎回失败"}`;
      }
      render();
    });
    return;
  }
  if (el.dataset.fundSwitch && scene?.started) {
    const [fromFundId, toFundId, pctStr] = el.dataset.fundSwitch.split(":");
    const pct = Math.max(1, Math.min(100, Number(pctStr) || 100));
    worldPulseRt.exchangeMessage = `🔁 正在免换珠币调仓 ${fromFundId} → ${toFundId}……`;
    sfx.play("ui", 580);
    render();
    void switchCapitalFund({
      handle: ensurePulseHandle(save),
      fromFundId: fromFundId as CapitalFundId,
      toFundId: toFundId as CapitalFundId,
      pct,
    }).then((res) => {
      if (res.ok) {
        sfx.play("bead");
        worldPulseRt.exchangeMessage = `✓ 一键调仓成功：${res.switchedStars ?? 0} ✦ 转入 ${toFundId} (+${res.sharesMinted ?? 0} 份 · 仅 0.3% 费)`;
        toast(worldPulseRt.exchangeMessage);
      } else {
        sfx.play("ui", 240);
        worldPulseRt.exchangeMessage = `⚠ ${res.error ?? "调仓失败"}`;
      }
      render();
    });
    return;
  }
  if (el.dataset.contractTarget) {
    worldPulseRt.contractTarget = el.dataset.contractTarget;
    sfx.play("ui", 500);
    render();
    return;
  }
  if (el.dataset.contractStake) {
    worldPulseRt.contractStake = Math.max(2, Math.min(10, Number(el.dataset.contractStake) || 2));
    sfx.play("ui", 500);
    render();
    return;
  }
  if (el.dataset.contractOpen && scene?.started) {
    const target = (worldPulseRt.contractTarget ?? "serena-can-opener") as CalamityContractTarget;
    const stake = Math.max(2, Math.min(10, Number(worldPulseRt.contractStake ?? 2) || 2));
    worldPulseRt.exchangeMessage = "📜 正在向 D1 签发单局灾难对赌合约……";
    sfx.play("ui", 540);
    render();
    void openCalamityContract({
      handle: ensurePulseHandle(save),
      target,
      stake,
    }).then((res) => {
      if (res.ok && res.contract) {
        sfx.play("victory");
        worldPulseRt.exchangeMessage = `✓ 已签发 3 分钟灾难对赌（${stake} ✦ → 命中赔付 ${res.contract.potentialPayout} ✦）！快去作死！`;
        toast(worldPulseRt.exchangeMessage);
      } else {
        sfx.play("ui", 240);
        worldPulseRt.exchangeMessage = `⚠ ${res.error ?? "签约失败"}`;
      }
      render();
    });
    return;
  }
  if (el.dataset.pulseSnitch && scene?.started) {
    const targetHandle = el.dataset.pulseSnitch;
    const myHandle = ensurePulseHandle(save);
    sfx.play("ui", 520);
    void spendStarbrand({
      handle: myHandle,
      amount: 3,
      reason: "snitch",
      itemId: targetHandle,
    }).then((sp) => {
      if (!sp.ok) {
        toast(sp.error ?? "🗡 需要 3 ✦ 星痕才能举报！请按 P 前往《星痕交易所》兑换");
        render();
        return;
      }
      sfx.play("bead");
      void snitchTopOutlaw(targetHandle, myHandle).then((res) => {
        if (res.ok) {
          toast(
            res.duplicate
              ? `🎯 已核销 3 ✦ 星痕 · 本局已举报 ${targetHandle}（热度 ×${res.count}）`
              : `🎯 已花 3 ✦ 星痕匿名举报 ${targetHandle}！榜首下次进镇必遭空降问候！`,
          );
        } else {
          toast(`⚠ 举报未送达：${res.error ?? "网络波动"}`);
        }
        render();
      });
    });
    return;
  }
  if (el.dataset.transferCreate && scene?.started) {
    worldPulseRt.cloudMessage = "☁ 正在向 Cloudflare D1 生成 8 位云引继码……";
    sfx.play("ui", 540);
    render();
    void createCloudTransferCode(JSON.stringify(save), ensurePulseHandle(save)).then((res) => {
      if (res.ok && res.code) {
        worldPulseRt.transferCodeOut = res.code;
        worldPulseRt.transferExpiresAt = res.expiresAt ?? null;
        worldPulseRt.cloudMessage = `✓ 云引继码已生成：${res.code}（7 天内有效，请妥善抄录）`;
        sfx.play("victory");
      } else {
        worldPulseRt.cloudMessage = `⚠ 生成失败：${res.error ?? "请稍后再试"}`;
      }
      render();
    });
    return;
  }
  if (el.dataset.transferClaim && scene?.started) {
    const code = (worldPulseRt.transferInput ?? "").trim();
    if (!code) {
      worldPulseRt.cloudMessage = "请输入 8 位云引继码（如 ABCD-EF23）";
      render();
      return;
    }
    worldPulseRt.cloudMessage = "⏬ 正在从云端拉取完整存档……";
    render();
    void claimCloudTransferCode(code).then((res) => {
      if (!res.ok || !res.saveJson) {
        worldPulseRt.cloudMessage = `⚠ 拉取失败：${res.error ?? "未找到"}`;
        render();
        return;
      }
      const imported = parseChaosParodySave(res.saveJson);
      if (!imported) {
        worldPulseRt.cloudMessage = "⚠ 云存档校验失败，无法解析";
        render();
        return;
      }
      save = imported;
      stored = save;
      persist();
      scene.resetWorld();
      worldPulseRt.cloudMessage = `✓ 云存档迁移完成！已恢复 ${res.handle ?? ensurePulseHandle(save)} 的全部进度与成就！`;
      sfx.play("victory");
      render();
    });
    return;
  }
  if (el.dataset.shareCreate && scene?.started) {
    const { mutator } = resolveActiveDailyMutator(getActiveCloudLiveOps());
    worldPulseRt.cloudMessage = "🔗 正在打包高光战报与宝具配装……";
    render();
    void createRunShareCode({
      handle: ensurePulseHandle(save),
      mutatorId: mutator?.id ?? null,
      relics: [...getEquippedRelics(save)],
      boons: [...save.boons],
      maxComboChains: save.chaos?.telemetry?.maxComboMacroChains ?? 0,
      maxKillStreak: save.chaos?.telemetry?.maxKillStreak ?? 0,
      achievementsCount: getAllUnlockedAchievementIds(save).length,
      clearedBosses: save.clearedBosses.length,
    }).then((res) => {
      if (res.ok && res.code) {
        worldPulseRt.shareCodeOut = res.code;
        worldPulseRt.cloudMessage = `✓ 战报分享码已生成：${res.code}（好友可输入一键复刻挑战）`;
        sfx.play("boon");
      } else {
        worldPulseRt.cloudMessage = `⚠ 生成失败：${res.error ?? "请稍后再试"}`;
      }
      render();
    });
    return;
  }
  if (el.dataset.shareLoad && scene?.started) {
    const code = (worldPulseRt.shareInput ?? "").trim();
    worldPulseRt.cloudMessage = "🔍 正在检索战报分享码……";
    render();
    void fetchRunShareCode(code).then((res) => {
      if (res.ok && res.share) {
        worldPulseRt.loadedShare = res.share;
        worldPulseRt.cloudMessage = `✓ 已载入 ${res.share.handle} 的混沌战报卡片！`;
      } else {
        worldPulseRt.loadedShare = null;
        worldPulseRt.cloudMessage = `⚠ ${res.error ?? "未找到战报"}`;
      }
      render();
    });
    return;
  }
  if (el.dataset.shareApply && scene?.started && worldPulseRt.loadedShare) {
    const sh = worldPulseRt.loadedShare;
    const ch = ensureChaosSave(save);
    if (sh.relics.length > 0) {
      ch.labUnlockedRelics = Array.from(
        new Set([...(ch.labUnlockedRelics ?? []), ...sh.relics]),
      );
      const curEq = getEquippedRelics(save);
      ch.labEquippedRelics = [sh.relics[0]!, sh.relics[1] ?? curEq[1]];
    }
    for (const bid of sh.boons.slice(0, 4)) {
      if (!save.boons.includes(bid)) save.boons.push(bid);
    }
    persist();
    sfx.play("victory");
    toast(`⚡ 已复刻 ${sh.handle} 的宝具与祝福配装！快按 X / Q 实测同款混沌配置！`);
    worldPulseRt.cloudMessage = `⚡ 已将 ${sh.handle} 的配装写入当前旅程！`;
    render();
    return;
  }
  if (el.dataset.aiRoast && scene?.started) {
    const speaker = el.dataset.aiRoast === "inquisitor" ? "inquisitor" : "serena";
    worldPulseRt.aiRoastLoading = true;
    sfx.play("ui", 540);
    render();
    void requestAiVerdict(
      buildAiVerdictRequest(
        "pulse-roast",
        speaker,
        scene.deathScreen?.cause ?? scene.lastDamageCause?.cause,
      ),
    ).then((res) => {
      worldPulseRt.aiRoastLoading = false;
      if (res) {
        worldPulseRt.aiRoastText = res.text;
        worldPulseRt.aiRoastSource = res.source;
      } else {
        worldPulseRt.aiRoastText =
          speaker === "inquisitor"
            ? "⚖ 本庭已将你的卷宗封存归档：连云端 AI 法官都拒绝对你的履历多看一眼。"
            : "「噗嗤，连月镜云端回放都不愿浪费算力吐槽你了，小东西。」";
        worldPulseRt.aiRoastSource = "fallback";
      }
      render();
    });
    return;
  }
  if (el.dataset.cardTheme) {
    worldPulseRt.cardTheme = worldPulseRt.cardTheme === "cyber" ? "wanted" : "cyber";
    sfx.play("ui", 520);
    render();
    return;
  }
  if (el.dataset.cardCopyUrl) {
    const code = worldPulseRt.shareCodeOut || worldPulseRt.loadedShare?.code || "WGJMLD";
    const url = buildCardSvgUrl(code, worldPulseRt.cardTheme ?? "wanted");
    void navigator.clipboard?.writeText(url);
    worldPulseRt.cloudMessage = `📋 已复制动态 SVG 外链：${url}`;
    sfx.play("boon");
    toast("📋 已复制动态通缉海报外链 URL！");
    render();
    return;
  }
  if (el.dataset.cardCopyMd) {
    const code = worldPulseRt.shareCodeOut || worldPulseRt.loadedShare?.code || "WGJMLD";
    const md = buildCardMarkdown(
      code,
      worldPulseRt.cardTheme ?? "wanted",
      ensurePulseHandle(save),
    );
    void navigator.clipboard?.writeText(md);
    worldPulseRt.cloudMessage = "📋 已复制 GitHub README Markdown 嵌入代码！";
    sfx.play("boon");
    toast("📋 已复制 GitHub Markdown 外链代码！");
    render();
    return;
  }
  if (el.dataset.pulseRefresh) {
    sfx.play("ui", 580);
    void refreshWorldPulseNow(true);
    return;
  }
  if (el.dataset.pulseMourn) {
    const id = Number(el.dataset.pulseMourn) || 0;
    if (id > 0 && !worldPulseRt.mournedIds[id]) {
      worldPulseRt.mournedIds[id] = true;
      sfx.play("boon");
      render();
      void mournMistEpitaph(id).then(() => render());
    }
    return;
  }
  if (el.dataset.pulsePostEpitaph && scene?.started) {
    const handle = ensurePulseHandle(save);
    const zone = resolveCurrentEpitaphZone(
      scene.x,
      isInTown(scene.x),
      isInOutland(scene.x),
      scene.town?.plane ?? "exterior",
    );
    sfx.play("boon");
    toast("🪦 正在刻石留名至雾中墓碑……");
    void postMistEpitaph({
      handle,
      zone,
      x: Math.round(scene.x),
      templateId: worldPulseRt.composerTemplateId,
      subjectId: worldPulseRt.composerSubjectId,
      actionId: worldPulseRt.composerActionId,
    }).then((res) => {
      if (res.ok) {
        toast(
          `🪦 已向全服发布预设遗言：「${formatPresetEpitaph(worldPulseRt.composerTemplateId, worldPulseRt.composerSubjectId, worldPulseRt.composerActionId)}」`,
        );
      } else {
        toast("⚠ 发布冷却中或弱网波动，稍后再试");
      }
      persist();
      render();
    });
    return;
  }
  if (el.dataset.deathPostEpitaph && scene?.deathScreen && !worldPulseRt.deathEpitaphPosted) {
    const def = pickDefaultEpitaphForDeath(scene.deathScreen.cause);
    const handle = ensurePulseHandle(save);
    const zone = resolveCurrentEpitaphZone(
      scene.x,
      isInTown(scene.x),
      isInOutland(scene.x),
      scene.town?.plane ?? "exterior",
    );
    worldPulseRt.deathEpitaphPosted = true;
    sfx.play("boon");
    render();
    void postMistEpitaph({
      handle,
      zone,
      x: Math.round(scene.x),
      templateId: def.templateId,
      subjectId: def.subjectId,
      actionId: def.actionId,
    }).then((res) => {
      if (res.ok) toast("🪦 你的死前遗言已同步到全服雾中墓碑！");
      persist();
      render();
    });
    return;
  }
  if (el.dataset.edgeRetry) {
    if (getEdgeAuthority().status !== "network-blocked") return;
    void retryEdgeCalibration(collectEdgeDigests).then((ok) => {
      if (ok) {
        const core = getEdgeCoreConfig();
        if (core && scene) scene.applyEdgeCoreMetrics(core);
        if (!scene?.started && pendingStartLoad !== null) {
          const loadFlag = pendingStartLoad;
          pendingStartLoad = null;
          start(loadFlag);
          return;
        }
        toast("📡 校准服务已恢复连接，继续旅程！");
      }
      render();
    });
    return;
  }
  if (el.dataset.labOpen && scene) {
    scene.toggleLabWorkbench(true);
    return;
  }
  if (el.dataset.labClose && scene) {
    scene.toggleLabWorkbench(false);
    return;
  }
  if (el.dataset.labTab && scene) {
    scene.labRt.workbenchTab = el.dataset.labTab as
      | "relics"
      | "institutes"
      | "data";
    sfx.play("ui", 520);
    render();
    return;
  }
  if (el.dataset.labOverload && scene) {
    if (!isArmorySlotEligible("relics")) {
      sfx.play("ui", 260);
      toast(getArmoryQualificationNotice("relics"));
      return;
    }
    const ch = ensureChaosSave(save);
    ch.labOverload = !ch.labOverload;
    sfx.play(ch.labOverload ? "bossWarn" : "ui", 460);
    toast(
      ch.labOverload
        ? "🔥 已解除科研安全限制 · 超载运行开启！（威力 +35%，事故率同步飙升）"
        : "已恢复基础科研安全插销（虽然原本也并不安全）。",
    );
    persist();
    render();
    return;
  }
  if (el.dataset.labEquip && scene) {
    const [slotStr, relicId] = el.dataset.labEquip.split(":");
    const slot = slotStr === "1" ? 1 : 0;
    const eqRes = equipRelicInSlot(
      save,
      slot,
      relicId as InferiorRelicId,
      false,
    );
    if (eqRes.ok) {
      sfx.play("boon");
      toast(`已将劣等宝具装入 ${slot === 0 ? "主槽 (X)" : "副槽 (Z)"}`);
      persist();
    } else {
      sfx.play("ui", 240);
      toast(eqRes.reason ?? "暂不可装配");
    }
    render();
    return;
  }
  if (el.dataset.labBypass && scene) {
    const relicId = el.dataset.labBypass as InferiorRelicId;
    const ch = ensureChaosSave(save);
    const eqRes = equipRelicInSlot(save, ch.labActiveSlot === 1 ? 1 : 0, relicId, true);
    if (eqRes.ok) {
      sfx.play("bossWarn");
      toast("🚨 已无视科研安全审查强行领用高危样品！实验不稳定度 +25%！");
      persist();
    }
    render();
    return;
  }
  if (el.dataset.labSell && scene) {
    const [dataId, buyer] = el.dataset.labSell.split(":") as [
      string,
      "institute" | "scib" | "court" | "both",
    ];
    const sRes = sellLabIntelData(
      save,
      scene.labRt,
      scene.bourneRt,
      dataId,
      buyer,
      scene.clock,
    );
    if (sRes.ok) {
      sfx.play("bead");
      const mNote = applyDynamicIntelMarketSettlement(dataId, sRes.coinsEarned);
      toast(`🧪 ${sRes.notice}${mNote}`);
      persist();
    } else {
      sfx.play("ui", 240);
      toast(sRes.reason ?? "暂无可提交数据");
    }
    render();
    return;
  }
  if (el.dataset.labSlotActivate && scene) {
    const slot = el.dataset.labSlotActivate === "1" ? 1 : 0;
    const ch = ensureChaosSave(save);
    if (ch.labActiveSlot === slot) {
      scene.triggerActiveRelic();
    } else {
      ch.labActiveSlot = slot;
      sfx.play("ui", 500);
      render();
    }
    return;
  }
  if (el.dataset.labPopupClose && scene) {
    scene.labRt.pendingPopup = null;
    scene.clearInput();
    sfx.play("ui", 440);
    render();
    return;
  }
  if (el.dataset.labCrownChoice && scene) {
    const act = el.dataset.labCrownChoice as
      | "order-retreat"
      | "demand-salute"
      | "lost-brother"
      | "lab-cooperate";
    const cRes = resolveRoyalCrownChoice(save, scene.labRt, act);
    toast(cRes.line);
    if (cRes.triggerRoyalEtiquette) {
      scene.triggerForcedEtiquette("头戴黑市《临时王权冠冕》僭越挑衅");
    } else if (cRes.executeCause) {
      sfx.play("bossRoar");
      scene.executeHeroDefeat(null, cRes.executeCause);
      return;
    }
    persist();
    render();
    return;
  }
  if (el.dataset.labSurvey && scene?.deathScreen) {
    const rating = Number(el.dataset.labSurvey) || 5;
    const sRes = submitLabSatisfactionSurvey(save, rating);
    void emitPulseDelta({ labRating: rating });
    scene.deathScreen.surveySubmitted = true;
    scene.deathScreen.surveyRating = rating;
    scene.deathScreen.surveyReply = sRes.reply;
    sfx.play("ui", 540);
    toast("📋 科研满意度调查已提交！现在可点击「重生」继续当实验体了。");
    persist();
    render();
    return;
  }
  if (el.dataset.tankOpen && scene) {
    scene.toggleTankTerminal(true);
    return;
  }
  if (el.dataset.tankClose && scene) {
    scene.toggleTankTerminal(false);
    return;
  }
  if (el.dataset.tankTab && scene) {
    scene.tankRt.terminalTab = el.dataset.tankTab as
      | "garage"
      | "specs"
      | "intel";
    sfx.play("ui", 520);
    render();
    return;
  }
  if (el.dataset.tankWarpB1 && scene) {
    scene.warpToOutlandTestTrack();
    return;
  }
  if (el.dataset.tankLease && scene) {
    if (!isArmorySlotEligible("tank")) {
      sfx.play("ui", 260);
      toast(getArmoryQualificationNotice("tank"));
      return;
    }
    const lRes = leasePrototypeTank(save);
    sfx.play("boon");
    toast(lRes.line);
    persist();
    render();
    return;
  }
  if (el.dataset.tankSummon && scene) {
    scene.toggleTankTerminal(false);
    scene.toggleTankMount();
    return;
  }
  if (el.dataset.tankRepair && scene) {
    if (!isArmorySlotEligible("tank")) {
      sfx.play("ui", 260);
      toast(getArmoryQualificationNotice("tank"));
      return;
    }
    void spendStarbrand({
      handle: ensurePulseHandle(save),
      amount: 2,
      reason: "tank-repair",
      itemId: "mbt-repair",
    }).then((sp) => {
      if (!sp.ok || !scene) {
        sfx.play("ui", 240);
        toast(sp.error ?? "✦ 需要 2 星痕才能抢修坦克（请按 P 前往《星痕交易所》兑换）");
        render();
        return;
      }
      const rRes = repairAndResupplyTank(save, scene.tankRt.modules, scene.clock, 12, {
        paidExternally: true,
        starCost: 2,
      });
      sfx.play(rRes.ok ? "boon" : "ui", rRes.ok ? 640 : 240);
      toast(rRes.line);
      persist();
      render();
    });
    return;
  }
  if (el.dataset.tankShell && scene) {
    scene.toggleTankShellKind();
    return;
  }
  if (el.dataset.tankIntelSell && scene) {
    const [intelId, buyer] = el.dataset.tankIntelSell.split(":") as [
      string,
      "scib" | "court" | "both",
    ];
    const sRes = sellArmoredIntel(save, intelId, buyer, scene.bourneRt);
    sfx.play(sRes.ok ? "bead" : "ui", sRes.ok ? 680 : 240);
    const mNote = sRes.ok ? applyDynamicIntelMarketSettlement(intelId, sRes.payout) : "";
    toast(`${sRes.line}${mNote}`);
    if (sRes.ok) persist();
    render();
    return;
  }
  if (el.dataset.inqOpen && scene) {
    scene.toggleInqDossier(true);
    return;
  }
  if (el.dataset.inqClose && scene) {
    scene.toggleInqDossier(false);
    return;
  }
  if (el.dataset.inqTab && scene) {
    scene.inqRt.dossierTab = el.dataset.inqTab as
      | "indictment"
      | "forces"
      | "achievements";
    sfx.play("ui", 520);
    render();
    return;
  }
  if (el.dataset.inqWarpManor && scene) {
    scene.warpToManorValentin();
    return;
  }
  if (el.dataset.inqSkipMob && scene) {
    if (!isArmorySlotEligible("terminal")) {
      sfx.play("ui", 260);
      toast(getArmoryQualificationNotice("terminal"));
      return;
    }
    if (!getEdgeInquisitionConfig()) {
      void scene.ensureEdgeArmoryReady("inquisition").then((ok) => {
        if (ok && scene) {
          skipMobilizationNow(scene.inqRt);
          scene.inqRt.dossierOpen = false;
          sfx.play("bossRoar");
          toast("🎺 提前跳过动员！西维皇家重骑兵团全队立刻破门！！");
        }
        render();
      });
      return;
    }
    skipMobilizationNow(scene.inqRt);
    scene.inqRt.dossierOpen = false;
    sfx.play("bossRoar");
    toast("🎺 提前跳过动员！西维皇家重骑兵团全队立刻破门！！");
    render();
    return;
  }
  if (el.dataset.inqSummonTrial && scene) {
    if (!isArmorySlotEligible("inquisition")) {
      sfx.play("ui", 260);
      toast(getArmoryQualificationNotice("inquisition"));
      return;
    }
    if (!getEdgeInquisitionConfig()) {
      void scene.ensureEdgeArmoryReady("inquisition").then((ok) => {
        if (ok && scene) {
          openInquisitorTrialOrAudit(save, scene.inqRt, scene.tankRt.mounted);
          scene.triggerAiVerdictForTrial();
          sfx.play("bossWarn", 520);
          scene.clearInput();
          persist();
        }
        render();
      });
      return;
    }
    openInquisitorTrialOrAudit(save, scene.inqRt, scene.tankRt.mounted);
    scene.triggerAiVerdictForTrial();
    sfx.play("bossWarn", 520);
    scene.clearInput();
    persist();
    render();
    return;
  }
  if (el.dataset.inqTankAudit && scene) {
    const ch = el.dataset.inqTankAudit as "surrender-tank" | "refuse-tank";
    const aRes = resolveTankAuditChoice(
      save,
      scene.inqRt,
      ch,
      scene.x,
      scene.y,
      scene.clock,
    );
    if (aRes.dismountTank) scene.tankRt.mounted = false;
    sfx.play(aRes.startBoss ? "bossRoar" : "ui", 480);
    toast(aRes.line);
    scene.clearInput();
    persist();
    render();
    return;
  }
  if (el.dataset.inqPlea && scene) {
    const plea = el.dataset.inqPlea as TrialPleaId;
    const pRes = resolveTrialPlea(
      save,
      scene.inqRt,
      plea,
      scene.x,
      scene.y,
      scene.clock,
    );
    sfx.play(
      pRes.outcome.startsWith("boss") ? "bossRoar" : pRes.outcome === "jurisdiction-dispute" ? "moonBind" : "ui",
      500,
    );
    toast(pRes.line);
    if (!scene.inqRt.activeTrial) {
      scene.aiTrialVerdict = null;
    }
    scene.clearInput();
    persist();
    render();
    return;
  }
  if (el.dataset.inqCloseJurisdiction && scene) {
    scene.inqRt.jurisdictionOpen = false;
    scene.clearInput();
    sfx.play("ui", 540);
    render();
    return;
  }
  if (el.dataset.bourneOpen && scene) {
    scene.toggleBourneTerminal(true);
    return;
  }
  if (el.dataset.bourneClose && scene) {
    scene.toggleBourneTerminal(false);
    return;
  }
  if (el.dataset.bourneTab && scene) {
    scene.bourneRt.terminalTab = el.dataset.bourneTab as
      | "intel"
      | "diplomacy"
      | "town"
      | "achievements";
    sfx.play("ui", 520);
    render();
    return;
  }
  if (el.dataset.bourneForge && scene) {
    const id = el.dataset.bourneForge;
    scene.bourneRt.forgeToggleById[id] = !scene.bourneRt.forgeToggleById[id];
    sfx.play("ui", 460);
    render();
    return;
  }
  if (el.dataset.bourneSell && scene) {
    const [cid, buyer] = el.dataset.bourneSell.split(":") as [
      string,
      IntelBuyerTarget,
    ];
    const outcome = sellBourneIntel(save, scene.bourneRt, cid, buyer, {
      forge: scene.bourneRt.forgeToggleById[cid] === true,
      nowSec: scene.clock,
      wantedLevel: scene.town?.wanted?.level ?? 0,
    });
    if (!outcome.ok) {
      sfx.play("ui", 240);
      toast(outcome.reason ?? "当前无法交易该情报");
    } else {
      sfx.play("bead");
      const intelBonusPct = getActiveFactionMods().royalIntelBonusPct;
      const extraIntelCoins =
        intelBonusPct > 0 && outcome.earnedCoins > 0
          ? Math.max(1, Math.round((outcome.earnedCoins * intelBonusPct) / 100))
          : 0;
      if (extraIntelCoins > 0) {
        chaosGrantBeadCoins(save, extraIntelCoins);
      }
      recordTelemetryAction(save, telemetryBuf, "intelSold", 1);
      if (scene.bourneRt.forgeToggleById[cid] === true) {
        recordTelemetryAction(save, telemetryBuf, "fakeIntelSold", 1);
      }
      const mNote = applyDynamicIntelMarketSettlement(cid, outcome.earnedCoins);
      toast(
        `🕵 ${scene.bourneRt.lastSystemNotice}${mNote}${extraIntelCoins > 0 ? ` · 🌙 精灵局势加价 +${extraIntelCoins} 珠币` : ""}${outcome.unlocked.length ? ` · 🏆 解锁 ${outcome.unlocked[0]!.title}` : ""}`,
      );
      if (outcome.unlocked.length > 0) {
        void flushTelemetryNow({ force: true });
      }
      persist();
    }
    render();
    return;
  }
  if (el.dataset.bourneExpose && scene) {
    const res = inspectTownNpcIdentity(
      save,
      scene.bourneRt,
      el.dataset.bourneExpose,
      scene.clock,
    );
    sfx.play("moonScan");
    toast(
      `${res.title}${res.coinsAwarded > 0 ? ` (+${res.coinsAwarded} 珠币)` : ""}`,
    );
    persist();
    render();
    return;
  }
  if (el.dataset.bourneFreezeAct && scene) {
    const act = el.dataset.bourneFreezeAct as
      | "apology"
      | "report-agent"
      | "asylum";
    const res = resolveScibFreezeAction(save, scene.bourneRt, act, scene.clock);
    toast(res.outcome);
    if (res.triggerRoyalEtiquette) {
      scene.triggerForcedEtiquette("向精灵王庭申请政治庇护");
    }
    persist();
    render();
    return;
  }
  if (el.dataset.bournePolygraph && scene) {
    const [qStr, optId] = el.dataset.bournePolygraph.split(":");
    const res = answerPolygraphQuestion(
      save,
      scene.bourneRt,
      Number(qStr) || 0,
      optId,
      scene.clock,
    );
    sfx.play(res.suspicionDelta < 0 ? "boon" : "bossWarn");
    toast(res.reaction);
    scene.clearInput();
    persist();
    render();
    return;
  }
  if (el.dataset.bournePopupClose && scene) {
    scene.bourneRt.pendingPopup = null;
    scene.clearInput();
    sfx.play("ui", 460);
    render();
    return;
  }
  if (el.dataset.bourneBossSell && scene) {
    const [cid, route] = el.dataset.bourneBossSell.split(":");
    scene.bourneRt.pendingPopup = null;
    if (route === "codex") {
      sfx.play("ui", 500);
      toast("已清清白白归档至《晨露博物志》，未惊动任何情报机构。");
    } else {
      const outcome = sellBourneIntel(
        save,
        scene.bourneRt,
        cid,
        route as IntelBuyerTarget,
        {
          nowSec: scene.clock,
          wantedLevel: scene.town?.wanted?.level ?? 0,
        },
      );
      if (outcome.ok) {
        sfx.play("bead");
        recordTelemetryAction(save, telemetryBuf, "intelSold", 1);
        const mNote = applyDynamicIntelMarketSettlement(cid, outcome.earnedCoins);
        toast(
          `🕵 战后情报分销成功！+${outcome.earnedCoins} 珠币${mNote} · ${outcome.serenaLine}`,
        );
        persist();
      } else {
        sfx.play("ui", 260);
        toast(outcome.reason ?? "情报提交受阻");
      }
    }
    scene.clearInput();
    render();
    return;
  }
  if (el.dataset.v11Etiquette && scene) {
    const act = el.dataset.v11Etiquette as
      | "kiss-hand"
      | "refuse"
      | "accept-law"
      | "tear-law";
    scene.handleRoyalEtiquetteChoice(act);
    return;
  }
  if (el.dataset.chaosDisclaimerEnter) {
    if (!chaosDisclaimerChecked) return;
    chaosDisclaimerOpen = false;
    scene?.clearInput();
    sfx.play("ui", 520);
    render();
    return;
  }
  if (el.dataset.chaosDecreeAck && scene) {
    scene.decreePopupVisible = false;
    scene.clearInput();
    sfx.play("ui", 460);
    render();
    return;
  }
  if (el.dataset.chaosRespawn && scene) {
    scene.finalizeMcDeathRespawn();
    return;
  }
  if (el.dataset.chaosChoice) {
    handleChaosPopupAction(el.dataset.chaosChoice);
    return;
  }
  if (el.dataset.chaosDismiss) {
    handleChaosPopupAction("dismiss");
    return;
  }
  if (el.dataset.townPayFine && scene) {
    handlePayTownFine(scene.town.payFine(save, scene.x, scene.y));
    return;
  }
  if (el.dataset.townClose) {
    sfx.play("ui", 360);
    townPanel = null;
    scene?.clearInput();
    render();
    return;
  }
  if (el.dataset.townBuy) {
    const buyItemId = el.dataset.townBuy;
    if (
      scene?.bourneRt?.activeEvent?.def.blocksAleSale &&
      (buyItemId === "mist-ale" ||
        buyItemId === "black-stout" ||
        buyItemId === "ale-flask")
    ) {
      sfx.play("ui", 220);
      toast("🍺 酒馆老板布伦正在罢工：「我只是想卖点黑啤！未来 30 秒别找我买酒！」");
      return;
    }
    const shopDef = TOWN_SHOP_ITEMS.find((entry) => entry.id === buyItemId);
    if (!shopDef) {
      sfx.play("ui", 260);
      toast("商品不存在");
      return;
    }
    const eff = effectiveChaosShopPrice(shopDef, save);
    const starCost = eff.price === 0 ? 0 : beadPriceToStarbrand(eff.price);
    if (starCost === 0) {
      applyTownItemEffectsAndToast(buyItemId);
      render();
      return;
    }
    const handle = ensurePulseHandle(save);
    const snap = getExchangeSnapshot();
    const curStar = snap?.wallet?.balance ?? 0;
    const deficit = Math.max(0, starCost - curStar);
    const buyTax = (snap?.buyTaxPct ?? snap?.taxPct ?? 8) / 100;
    const needBeads = deficit > 0 ? computeBuyBeadsCost(deficit, snap?.rate ?? 10, buyTax) : 0;
    const coins = save.beadCoins ?? save.beads.length;
    if (deficit > 0 && coins >= needBeads) {
      toast(`💱 正在按实时汇价补兑 ${deficit} ✦ (-${needBeads} 珠) 并直接购置…`);
      void convertBeadsStarbrand({
        handle,
        direction: "buy",
        starAmount: deficit,
        currentBeads: coins,
      }).then((conv) => {
        if (!conv.ok) {
          sfx.play("ui", 240);
          toast(conv.error ?? "自动补兑星痕失败");
          render();
          return;
        }
        const bd = conv.beadDelta ?? 0;
        if (bd < 0) chaosSpendBeadCoins(save, Math.min(save.beadCoins ?? 0, -bd));
        persist();
        void spendStarbrand({
          handle,
          amount: starCost,
          reason: "town-shop",
          itemId: buyItemId,
        }).then((sp) => {
          if (!sp.ok) {
            sfx.play("ui", 240);
            toast(sp.error ?? `✦ 星痕不足（需 ${starCost} ✦）`);
            render();
            return;
          }
          applyTownItemEffectsAndToast(buyItemId);
          render();
        });
      });
      return;
    }
    void spendStarbrand({
      handle,
      amount: starCost,
      reason: "town-shop",
      itemId: buyItemId,
    }).then((sp) => {
      if (!sp.ok) {
        sfx.play("ui", 240);
        toast(
          sp.error ??
            `✦ 星痕不足（需 ${starCost} ✦，请点上方「💱 兑星痕」或按 P 前往《星痕交易所》兑换）`,
        );
        render();
        return;
      }
      applyTownItemEffectsAndToast(buyItemId);
      render();
    });
    return;
  }
  if (el.dataset.bountyAccept) {
    if (acceptTownChaosBounty(save, el.dataset.bountyAccept)) {
      sfx.play("ui", 560);
      toast("已揭下悬赏委托。");
      persist();
    }
    render();
    return;
  }
  if (el.dataset.bountyClaim) {
    const res = claimTownChaosBounty(save, el.dataset.bountyClaim);
    if (res.ok && res.bounty) {
      const bBonusPct =
        getActiveWorldHeadlineBonus().bountyBonusPct +
        getActiveFactionMods().bountyBonusPct;
      const bonusCoins =
        bBonusPct > 0 ? Math.max(1, Math.round((res.rewardCoins * bBonusPct) / 100)) : 0;
      if (bonusCoins > 0) chaosGrantBeadCoins(save, bonusCoins);
      const totalReward = res.rewardCoins + bonusCoins;
      sfx.play("boon");
      if (res.signetGranted && scene) {
        scene.hp = Math.min(scene.maxHp, scene.hp + 1);
      }
      toast(
        res.signetGranted
          ? `完成「${res.bounty.title}」(+${totalReward} 珠币) · ✦ 获颁「西维北境星徽」：最大生命 +1！`
          : `完成「${res.bounty.title}」：获赏 ${totalReward} 珠币${bonusCoins > 0 ? `（含全服局势 +${bonusCoins}）` : ""}！`,
      );
      persist();
    } else {
      toast(res.reason ?? "暂未满足领取条件");
    }
    render();
    return;
  }
  if (el.dataset.townFence) {
    const res = fenceTownStolenLootParody(save, el.dataset.townFence);
    if (res.ok && res.loot) {
      sfx.play("bead");
      toast(
        `已在暗渠黑市销赃「${res.loot.title}」：+${res.payout} 珠币（西维声望 ${res.repDelta}）`,
      );
      persist();
    } else {
      sfx.play("ui", 260);
      toast(res.reason ?? "销赃失败");
    }
    render();
    return;
  }
  if (el.dataset.townSell && townPanel?.kind === "intel") {
    const buyer = townPanel.buyer ?? "blackmarket";
    const res = sellTownChaosIntel(save, el.dataset.townSell, buyer);
    if (res.ok && res.intel) {
      const elfLeak =
        (buyer === "manor" || buyer === "mage") &&
        (res.intel.id === "sivi-dragon-edict" ||
          res.intel.id === "moon-mirror-carriage-whisper");
      if (elfLeak) {
        triggerSerenaGrudgeFlag(save);
        sfx.play("moonScan");
      } else {
        sfx.play("bead");
      }
      if (res.signetGranted && scene) {
        scene.hp = Math.min(scene.maxHp, scene.hp + 1);
      }
      const buyerLabel =
        buyer === "manor"
          ? "执政官府邸"
          : buyer === "mage"
            ? "宫廷法师维娜"
            : "暗渠黑市";
      toast(
        elfLeak
          ? `已向${buyerLabel}出卖「${res.intel.title}」(+${res.payout} 珠币) · 🌙 塞蕾娜恼羞成怒：居然出卖精灵情报！给你记上一笔！`
          : res.signetGranted
            ? `已向${buyerLabel}交割${res.intel.title}(+${res.payout} 珠币) · ✦ 获颁「西维北境星徽」：最大生命 +1！`
            : `已向${buyerLabel}交割${res.intel.title}：+${res.payout} 珠币！`,
      );
      persist();
    }
    render();
    return;
  }
  if (el.dataset.dialogSkip) {
    sfx.play("ui", 360);
    if (moonDeerDialog) skipMoonDeerCutscene();
    else closeTownDialog();
    return;
  }
  if (el.dataset.dialogChoice) {
    sfx.play("ui", 480);
    if (moonDeerDialog) chooseMoonDeerOption(el.dataset.dialogChoice);
    else chooseTownOption(el.dataset.dialogChoice);
    return;
  }
  if (el.dataset.dialogAdvance) {
    if (moonDeerDialog) advanceMoonDeerCutscene();
    else advanceTownDialog();
    return;
  }
  sfx.play("ui", 400);
  if (el.dataset.codexCat) {
    codexCategory = el.dataset.codexCat as CodexCategoryId;
    codexQuery = "";
    const searchEl = ui.querySelector<HTMLInputElement>("#codex-search");
    if (searchEl) searchEl.value = "";
    const firstInCat = chaosFilterCodexEntries(currentCodexEntries(), {
      category: codexCategory,
      unlockedOnly: codexUnlockedOnly,
    })[0];
    if (firstInCat) codexSelectedId = firstInCat.id;
    refreshCodexBody();
    return;
  }
  if (el.dataset.codexId) {
    const entries = currentCodexEntries();
    const target = entries.find((item) => item.id === el.dataset.codexId);
    if (target) {
      codexCategory = target.category;
      codexSelectedId = target.id;
      const visibleInCategory = chaosFilterCodexEntries(entries, {
        category: target.category,
        query: codexQuery,
        unlockedOnly: codexUnlockedOnly,
      }).some((item) => item.id === target.id);
      if (!visibleInCategory) {
        if (codexQuery) {
          codexQuery = "";
          const searchEl = ui.querySelector<HTMLInputElement>("#codex-search");
          if (searchEl) searchEl.value = "";
        }
        if (
          codexUnlockedOnly &&
          !chaosFilterCodexEntries(entries, {
            category: target.category,
            query: codexQuery,
            unlockedOnly: true,
          }).some((item) => item.id === target.id)
        ) {
          codexUnlockedOnly = false;
        }
      }
    }
    refreshCodexBody();
    return;
  }
  if (el.dataset.codexToggle === "unlocked") {
    codexUnlockedOnly = !codexUnlockedOnly;
    refreshCodexBody();
    return;
  }
  if (el.dataset.codexClear) {
    codexQuery = "";
    const searchEl = ui.querySelector<HTMLInputElement>("#codex-search");
    if (searchEl) {
      searchEl.value = "";
      searchEl.focus();
    }
    refreshCodexBody();
    return;
  }
  if (el.dataset.codexDoodle === "serena") {
    const off = recordSerenaOffense(save, "codex-doodle");
    if (scene) scene.pendingCodexDoodleWrath = true;
    sfx.play("moonScan");
    toast(off.line);
    persist();
    refreshCodexBody();
    return;
  }
  if (el.dataset.codexBgm) {
    const trackId = el.dataset.codexBgm as BgmTrackId;
    codexPreviewTrack = codexPreviewTrack === trackId ? null : trackId;
    bgm.unlock();
    syncBgm(0);
    refreshCodexBody();
    return;
  }
  if (el.dataset.boon) {
    chooseBoon(el.dataset.boon as BoonId);
    return;
  }
  if (el.dataset.princessChoice) {
    choosePrincessOption(
      el.dataset.princessChoice === "provoke" ? "provoke" : "apologize",
    );
    return;
  }
  if (el.dataset.rematch) {
    if (scene.inEncounter) {
      toast("遭遇战封锁中，清场后即可重战守关者。");
      return;
    }
    if (el.dataset.rematch === "elf-princess") {
      scene.rematchPrincess();
    } else {
      scene.rematchBoss(el.dataset.rematch as BossId);
    }
    if (mode === "codex") closeCodex(true);
    else resume();
    return;
  }
  if (el.dataset.warp) {
    const idx = Number(el.dataset.warp);
    if (!Number.isInteger(idx) || idx < 0 || idx >= rooms.length) return;
    if (scene.arena || scene.inEncounter) {
      toast("战斗封锁中，暂不可快速传送。");
      return;
    }
    if (idx > 0 && !gateOpenForSave(save, idx - 1)) {
      toast("该花园尚未解锁，请先击败前置守关者。");
      return;
    }
    scene.warpToRoom(idx);
    if (mode === "codex") closeCodex(true);
    else resume();
    return;
  }
  if (el.dataset.tab) {
    tab = el.dataset.tab;
    render();
    return;
  }
  switch (el.dataset.action) {
    case "chaos-disclaimer":
      chaosDisclaimerOpen = true;
      chaosDisclaimerChecked = false;
      sfx.play("ui", 460);
      render();
      break;
    case "codex":
      openCodex();
      break;
    case "close-codex":
      closeCodex();
      break;
    case "training":
      scene.training = !scene.training;
      scene.trainingHits.clear();
      render();
      break;
    case "new":
      if (!stored || confirm("开启新旅程会覆盖已有进度，确定吗？"))
        void beginJourney(false);
      break;
    case "continue":
      void beginJourney(true);
      break;
    case "resume":
      resume();
      break;
    case "checkpoint":
      scene.returnToCheckpoint();
      resume();
      break;
    case "pause":
      pause();
      break;
    case "help":
      mode = "pause";
      tab = "操作";
      syncBgm(0);
      render();
      break;
    case "restart":
      if (confirm("重新开始并清空旅程进度？")) void beginJourney(false);
      break;
    case "title":
      boonChoices = null;
      princessChoice = null;
      townDialog = null;
      townPanel = null;
      moonDeerDialog = null;
      moonDeerStage = null;
      moonDeerMirrorBannerUntil = -999;
      gradeBanner = null;
      pendingPrincessBoonSeed = null;
      if (scene?.started) scene.statusPreview = undefined;
      if (scene.started) persist();
      scene.started = false;
      selectedDifficulty = stored?.difficulty ?? selectedDifficulty;
      scene.clearInput();
      scene.effects.reset();
      scene.label.setVisible(false);
      mode = "title";
      syncBgm(0);
      render();
      break;
  }
});
ui.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement;
  if (t.id === "chaos-disclaimer-ack") {
    chaosDisclaimerChecked = t.checked;
    const enterBtn = ui.querySelector<HTMLButtonElement>(
      "[data-chaos-disclaimer-enter]",
    );
    if (enterBtn) enterBtn.disabled = !chaosDisclaimerChecked;
    return;
  }
  if (t.dataset.transferInput) {
    worldPulseRt.transferInput = t.value.toUpperCase();
    return;
  }
  if (t.dataset.shareInput) {
    worldPulseRt.shareInput = t.value.toUpperCase();
    return;
  }
  if (t.id === "codex-search") {
    codexQuery = t.value;
    refreshCodexBody();
    return;
  }
  if (t.id === "mute") muted = t.checked;
  if (t.id === "volume") volume = Number(t.value);
  if (t.id === "bgm-volume") bgmVolume = Number(t.value);
  if (t.id === "motion") reduced = t.checked;
  if (t.id === "shake") preferences.shake = t.checked;
  if (t.id === "telemetry") preferences.telemetry = t.checked;
  if (t.id === "astral-presence") {
    preferences.astralPresence = t.checked;
    astralClient.syncZone(
      resolveCurrentPresenceZone(),
      ensurePulseHandle(save),
      preferences.astralPresence !== false,
    );
  }
  if (t.id === "contrast") {
    preferences.contrast = t.checked;
    ui.dataset.contrast = t.checked ? "high" : "normal";
  }
  if (t.id === "guidance") scene.guideEnabled = t.checked;
  if (t.id === "mute" || t.id === "volume") {
    sfx.setMix({ muted, volume });
  }
  if (t.id === "mute" || t.id === "bgm-volume") {
    bgm.setMix({ muted, bgmVolume });
    syncBgm(0);
  }
  storePreferences();
});
ui.addEventListener("change", (e) => {
  const target = e.target as HTMLSelectElement;
  if (target.id === "difficulty" && !scene?.arena && !scene?.inEncounter) {
    selectedDifficulty = target.value === "challenge" ? "challenge" : "normal";
    if (mode === "pause" && scene?.started) {
      save.difficulty = selectedDifficulty;
      scene.spawnBosses();
      scene.rescaleElitesForDifficulty();
      persist();
    }
    render();
  }
  if (target.id === "quality") void applyGraphics(target.value as Quality);
  if (target.id === "ghost-mode") {
    const nextMode =
      target.value === "self" || target.value === "off" ? target.value : "top";
    preferences.ghostMode = nextMode;
    storePreferences();
    scene?.syncGhostMode();
    render();
  }
  if (target.dataset.pulseTpl) {
    worldPulseRt.composerTemplateId = Number(target.value) || 0;
    render();
  }
  if (target.dataset.pulseSubj) {
    worldPulseRt.composerSubjectId = Number(target.value) || 0;
    render();
  }
  if (target.dataset.pulseAct) {
    worldPulseRt.composerActionId = Number(target.value) || 0;
    render();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.code === "Escape") e.preventDefault();
  if (e.repeat) return;
  if (chaosDisclaimerOpen) return;
  const typing =
    (document.activeElement as HTMLElement | null)?.tagName === "INPUT";
  if (mode === "play" && scene?.deathScreen?.active) {
    if (e.code === "Space" || e.code === "Enter") {
      e.preventDefault();
      scene.finalizeMcDeathRespawn();
    }
    return;
  }
  if (mode === "play" && scene?.decreePopupVisible) {
    if (
      e.code === "Space" ||
      e.code === "Enter" ||
      e.code === "KeyF" ||
      e.code === "Escape"
    ) {
      e.preventDefault();
      scene.decreePopupVisible = false;
      scene.clearInput();
      sfx.play("ui", 460);
      render();
    }
    return;
  }
  if (mode === "play" && scene && scene.etiquetteRt.phase !== "idle") {
    const ph = scene.etiquetteRt.phase;
    if (ph === "kneel-choice") {
      if (e.code === "KeyH" || e.code === "Digit1") {
        e.preventDefault();
        scene.handleRoyalEtiquetteChoice("kiss-hand");
      } else if (e.code === "KeyG" || e.code === "Digit2") {
        e.preventDefault();
        scene.handleRoyalEtiquetteChoice("refuse");
      }
    } else if (ph === "law-proclaim") {
      if (
        e.code === "KeyF" ||
        e.code === "Space" ||
        e.code === "Enter" ||
        e.code === "Digit1"
      ) {
        e.preventDefault();
        scene.handleRoyalEtiquetteChoice("accept-law");
      } else if (e.code === "Digit2" || e.code === "KeyG") {
        e.preventDefault();
        scene.handleRoyalEtiquetteChoice("tear-law");
      }
    }
    return;
  }
  if (mode === "play" && scene?.chaosPm?.popup) {
    const popup = scene.chaosPm.popup;
    if (e.code === "Escape" && popup.dismissible) {
      handleChaosPopupAction("dismiss");
      return;
    }
    if (e.code === "Digit1" && popup.options[0]) {
      handleChaosPopupAction(popup.options[0].id);
      return;
    }
    if (e.code === "Digit2" && popup.options[1]) {
      handleChaosPopupAction(popup.options[1].id);
      return;
    }
    return;
  }
  if (mode === "play" && boonChoices) {
    const idx =
      e.code === "Digit1"
        ? 0
        : e.code === "Digit2"
          ? 1
          : e.code === "Digit3"
            ? 2
            : -1;
    if (idx >= 0 && boonChoices[idx]) {
      chooseBoon(boonChoices[idx].id);
      return;
    }
  }
  if (mode === "play" && princessChoice) {
    if (e.code === "Digit1") {
      choosePrincessOption("apologize");
      return;
    }
    if (e.code === "Digit2") {
      choosePrincessOption("provoke");
      return;
    }
  }
  if (mode === "play" && moonDeerDialog) {
    const activeNode = currentDialogueNode(moonDeerDialog);
    if (e.code === "Escape") {
      e.preventDefault();
      skipMoonDeerCutscene();
      return;
    }
    if (
      activeNode?.choices?.length &&
      isLineFullyRevealed(moonDeerDialog) &&
      (e.code === "Digit1" || e.code === "Digit2")
    ) {
      e.preventDefault();
      const chosen = activeNode.choices[e.code === "Digit1" ? 0 : 1];
      if (chosen) {
        sfx.play("ui", 480);
        chooseMoonDeerOption(chosen.id);
      }
      return;
    }
    if (e.code === "Space" || e.code === "Enter" || e.code === "KeyF") {
      e.preventDefault();
      advanceMoonDeerCutscene();
      return;
    }
    return;
  }
  if (mode === "play" && townDialog) {
    const activeNode = currentDialogueNode(townDialog.state);
    if (e.code === "Escape") {
      e.preventDefault();
      closeTownDialog();
      return;
    }
    if (
      activeNode?.choices?.length &&
      isLineFullyRevealed(townDialog.state) &&
      (e.code === "Digit1" || e.code === "Digit2" || e.code === "Digit3")
    ) {
      e.preventDefault();
      const idx = e.code === "Digit1" ? 0 : e.code === "Digit2" ? 1 : 2;
      const chosen = activeNode.choices[idx];
      if (chosen) {
        sfx.play("ui", 480);
        chooseTownOption(chosen.id);
      }
      return;
    }
    if (e.code === "Space" || e.code === "Enter" || e.code === "KeyF") {
      e.preventDefault();
      advanceTownDialog();
      return;
    }
    return;
  }
  if (mode === "play" && townPanel) {
    if (e.code === "Escape") {
      e.preventDefault();
      townPanel = null;
      scene?.clearInput();
      render();
      return;
    }
    return;
  }
  if (
    mode === "play" &&
    scene?.started &&
    (scene.bourneRt.terminalOpen || scene.bourneRt.pendingPopup)
  ) {
    if (
      e.code === "Escape" &&
      scene.bourneRt.pendingPopup &&
      scene.bourneRt.pendingPopup.kind !== "polygraph"
    ) {
      e.preventDefault();
      scene.bourneRt.pendingPopup = null;
      scene.clearInput();
      render();
      return;
    }
    if (
      (e.code === "Escape" || e.code === "KeyI") &&
      scene.bourneRt.terminalOpen &&
      !scene.bourneRt.pendingPopup
    ) {
      e.preventDefault();
      scene.toggleBourneTerminal(false);
      return;
    }
    if (e.code === "KeyI") return;
  }
  if (
    e.code === "KeyI" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    scene?.started
  ) {
    e.preventDefault();
    scene.toggleBourneTerminal();
    return;
  }
  if (
    mode === "play" &&
    scene?.started &&
    (scene.labRt.workbenchOpen || scene.labRt.pendingPopup)
  ) {
    if (
      e.code === "Escape" &&
      scene.labRt.pendingPopup &&
      scene.labRt.pendingPopup.kind !== "crown-usurpation"
    ) {
      e.preventDefault();
      scene.labRt.pendingPopup = null;
      scene.clearInput();
      render();
      return;
    }
    if (
      (e.code === "Escape" || e.code === "KeyU") &&
      scene.labRt.workbenchOpen &&
      !scene.labRt.pendingPopup
    ) {
      e.preventDefault();
      scene.toggleLabWorkbench(false);
      return;
    }
    if (e.code === "KeyU") return;
  }
  if (
    e.code === "KeyU" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    scene?.started
  ) {
    e.preventDefault();
    scene.toggleLabWorkbench();
    return;
  }
  if (
    mode === "play" &&
    scene?.started &&
    (scene.inqRt.dossierOpen || scene.inqRt.jurisdictionOpen)
  ) {
    if (e.code === "Escape" || (e.code === "KeyO" && scene.inqRt.dossierOpen)) {
      e.preventDefault();
      scene.inqRt.jurisdictionOpen = false;
      scene.toggleInqDossier(false);
      return;
    }
    if (e.code === "KeyO") return;
  }
  if (mode === "play" && scene?.started && worldPulseRt.open) {
    if (e.code === "Escape" || e.code === "KeyP") {
      e.preventDefault();
      worldPulseRt.open = false;
      scene.clearInput();
      sfx.play("ui", 380);
      render();
      return;
    }
    return;
  }
  if (
    e.code === "KeyP" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    scene?.started
  ) {
    e.preventDefault();
    maybeNotifyCoreAchievements();
    worldPulseRt.open = true;
    scene.clearInput();
    sfx.play("ui", 560);
    render();
    void flushTelemetryNow({ force: true }).finally(() =>
      void refreshWorldPulseNow(true),
    );
    return;
  }
  if (
    e.code === "KeyO" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    scene?.started
  ) {
    e.preventDefault();
    scene.toggleInqDossier();
    return;
  }
  if (
    mode === "play" &&
    scene?.started &&
    scene.tankRt.terminalOpen
  ) {
    if (e.code === "Escape" || e.code === "KeyL") {
      e.preventDefault();
      scene.toggleTankTerminal(false);
      return;
    }
    if (e.code === "KeyL") return;
  }
  if (
    e.code === "KeyL" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    scene?.started
  ) {
    e.preventDefault();
    scene.toggleTankTerminal();
    return;
  }
  if (
    e.code === "KeyK" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    !scene?.bourneRt?.terminalOpen &&
    !scene?.bourneRt?.pendingPopup &&
    !scene?.labRt?.workbenchOpen &&
    !scene?.labRt?.pendingPopup &&
    !scene?.tankRt?.terminalOpen &&
    scene?.started
  ) {
    e.preventDefault();
    scene.toggleTankMount();
    return;
  }
  if (
    e.code === "KeyJ" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    !scene?.tankRt?.terminalOpen &&
    scene?.tankRt?.mounted &&
    scene?.started
  ) {
    e.preventDefault();
    scene.toggleTankShellKind();
    return;
  }
  if (
    e.code === "KeyZ" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    !scene?.labRt?.workbenchOpen &&
    !scene?.labRt?.pendingPopup &&
    !scene?.bourneRt?.terminalOpen &&
    !scene?.bourneRt?.pendingPopup &&
    !scene?.tankRt?.terminalOpen &&
    scene?.started
  ) {
    e.preventDefault();
    const nextSlot = swapActiveRelicSlot(save);
    sfx.play("ui", 510);
    toast(`切换宝具槽位 → ${nextSlot === 0 ? "主槽" : "副槽"}`);
    persist();
    render();
    return;
  }
  if (
    e.code === "KeyX" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup &&
    !scene?.deathScreen &&
    !scene?.labRt?.workbenchOpen &&
    !scene?.labRt?.pendingPopup &&
    !scene?.bourneRt?.terminalOpen &&
    !scene?.bourneRt?.pendingPopup &&
    scene?.started
  ) {
    e.preventDefault();
    scene.triggerActiveRelic();
    return;
  }
  if (
    e.code === "KeyB" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel
  ) {
    if (mode === "codex") closeCodex();
    else openCodex();
    return;
  }
  if (mode === "codex") {
    if (e.code === "Escape") {
      closeCodex();
      return;
    }
    if (!typing && (e.code === "ArrowUp" || e.code === "ArrowDown")) {
      e.preventDefault();
      stepCodexSelection(e.code === "ArrowDown" ? 1 : -1);
      return;
    }
  }
  if (
    e.code === "KeyY" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    scene.arena
  )
    scene.retryGuardian();
  if (
    e.code === "KeyG" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    scene?.started
  ) {
    e.preventDefault();
    scene.triggerPlayerTaunt();
    return;
  }
  if (
    e.code === "KeyH" &&
    mode === "play" &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog
  ) {
    if (
      scene?.started &&
      (scene.patrolRt.phase === "demand-salute" || save.chaos?.serenaLawEnacted)
    ) {
      e.preventDefault();
      scene.triggerPlayerSalute();
    } else if (scene) {
      scene.guideEnabled = !scene.guideEnabled;
      storePreferences();
      render();
    }
  }
  const canTogglePauseWithTab =
    e.code === "Tab" &&
    (mode === "play" || mode === "pause") &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !typing &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !townDialog &&
    !townPanel &&
    !scene?.chaosPm?.popup;
  if (
    (canTogglePauseWithTab || e.code === "Escape") &&
    !boonChoices &&
    !princessChoice &&
    !moonDeerDialog &&
    !scene?.chaosPm?.popup
  ) {
    if (e.code === "Tab") e.preventDefault();
    if (mode === "play") pause();
    else if (mode === "pause" && scene.started) resume();
    else if (mode === "pause") {
      townDialog = null;
      townPanel = null;
      princessChoice = null;
      scene.clearInput();
      scene.effects.reset();
      scene.label.setVisible(false);
      mode = "title";
      syncBgm(0);
      render();
    }
  }
});
document.addEventListener("visibilitychange", () => {
  bgm.setHidden(document.hidden);
  if (document.hidden) pause();
  syncBgm(0);
});
window.addEventListener("blur", pause);
window.addEventListener("beforeunload", () => {
  if (scene?.started) persist();
});

class Journey extends Phaser.Scene {
  readonly skills = new SkillRuntime(MOVES);
  /** The move started most recently, for the sword combo. */
  private lastMove: MoveId | undefined;
  private lastMoveAt = -999;
  /** When a hit last landed; the camera and the light lean into it. */
  strikeAt = -999;
  /** When and from where the hero last blinked. */
  blinkAt = -999;
  private blinkFrom = { x: 0, y: 0 };
  private slamFor = -1;
  /** Real seconds of slow motion left. */
  private slowLeft = 0;
  private punchAt = -999;
  private punchPower = 0;
  airJumps = 1;
  airJumpAt = -999;
  dashLungeAt = -999;
  healAt = -999;
  riposteUntil = -999;
  private riposteSwingAt = -999;
  private riposteSwingId?: string;
  speedBoostUntil = -999;
  dewShield = 0;
  private postDashUntil = -999;
  private wasDashing = false;
  private springAt = new Map<string, number>();
  private lastRoom = -1;
  roomBannerAt = -999;
  roomBannerIndex = 0;
  private bossTrail = new Map<string, number>();
  private projectiles: EnemyProjectile[] = [];
  private groundWaves: GroundWave[] = [];
  private venomPools: VenomPool[] = [];
  private thunderBolts: ThunderBolt[] = [];
  snaredUntil = -999;
  private snareBreakUntil = -999;
  snareStruggleAt = -999;
  snareBreakAt = -999;
  chilledUntil = -999;
  deflectedUntil = -999;
  deflectedAt = -999;
  stunnedUntil = -999;
  stunImmuneUntil = -999;
  frozenUntil = -999;
  freezeImmuneUntil = -999;
  freezeStruggleAt = -999;
  freezeBreakAt = -999;
  freezeStruggleCount = 0;
  statusPreview?: HeroPose["statusPreview"];
  get cloakDye(): HeroPose["cloakDye"] {
    return save.town?.cloakDye ?? "default";
  }
  get bladeDye(): HeroPose["bladeDye"] {
    return save.town?.bladeDye ?? "default";
  }
  get townSheathed(): boolean {
    return isInTown(this.x) && !this.town?.etiquette.swordDrawn;
  }
  get disarmed(): boolean {
    return this.etiquetteRt.disarmed;
  }
  get dwarfScaleX(): number {
    return this.etiquetteRt.dwarfScaleX;
  }
  get dwarfScaleY(): number {
    return this.etiquetteRt.dwarfScaleY;
  }
  private lotusMines: LotusMine[] = [];
  private knightSnares: KnightSnare[] = [];
  private elfHazards: ElfHazard[] = [];
  witchHazards: WitchHazard[] = [];
  frostPillars: FrostPillar[] = [];
  chimeBells: ChimeBell[] = [];
  chimeUpdrafts: ChimeUpdraft[] = [];
  chimePulses: ChimePulse[] = [];
  prismMirrors: PrismMirror[] = [];
  prismBeams: PrismBeamEffect[] = [];
  abyssPrisms: AbyssPrism[] = [];
  morga: MorgaBoss | null = null;
  private morgaArt?: MorgaArt;
  private moonDeerG?: Phaser.GameObjects.Graphics;
  private moonDeerAir?: Phaser.GameObjects.Graphics;
  private wasInOutland = false;
  private lastCameraRegion = "";
  private assassinHurtAt = -999;
  private assassinShadowStrikeUntil = -999;
  town!: TownChaosController;
  chaosPm: ChaosPmRuntime = createChaosPmRuntime();
  activeMutator: ChaosMutatorDef = rollRoomMutator(0, 1);
  mutatorCoinTimer = 0;
  chaosMutatorSeed = 1;
  drunkUntil = -999;
  frenzyUntil = -999;
  royalCavalry: RoyalCavalryUnit[] = [];
  cavalryArt?: CavalryArt;
  cavalrySerial = 0;
  townSwordDrawnSec = 0;
  townCavalrySpawnAt = -999;
  finalFakeDeath: FinalFakeDeathState = createFinalFakeDeathState();
  serenaGrudgeRt: SerenaGrudgeRuntime = createSerenaGrudgeRuntime();
  secretService: SecretServiceRuntime = createSecretServiceRuntime();
  gardenTrapRt: GardenTrapRuntime = createGardenTrapRuntime();
  etiquetteRt: RoyalEtiquetteRuntime = createRoyalEtiquetteRuntime();
  patrolRt: RoyalPatrolRuntime = createRoyalPatrolRuntime();
  bourneRt: BourneRuntime = createBourneRuntime();
  private bourneArt?: BourneArtRenderer;
  labRt: LabRuntime = createLabRuntime();
  private labArt?: LabArtRenderer;
  tankBoss: TankBossRuntime = createTankBossRuntime();
  tankRt: PlayerTankRuntime = createPlayerTankRuntime();
  tankShells: TankShellProjectile[] = [];
  tankFx: TankVisualFx[] = [];
  private tankSerial = 0;
  private tankGravityUntil = -999;
  private tankBgG?: Phaser.GameObjects.Graphics;
  private tankG?: Phaser.GameObjects.Graphics;
  private tankAirG?: Phaser.GameObjects.Graphics;
  inqRt: InquisitionRuntime = createInquisitionRuntime();
  private inqG?: Phaser.GameObjects.Graphics;
  private inqAirG?: Phaser.GameObjects.Graphics;
  private mistG?: Phaser.GameObjects.Graphics;
  private ghostG?: Phaser.GameObjects.Graphics;
  private astralG?: Phaser.GameObjects.Graphics;
  ghostRec = createGhostRecorder();
  prevGhostArena: GhostArenaId | null = null;
  rivalGhost: GhostReplayRecord | null = null;
  currentGhostRaceHud: {
    arenaLabel: string;
    rivalHandle: string;
    deltaSec: number;
    icon: string;
    modeLabel: string;
  } | null = null;
  aiDeathVerdict: { text: string; source: string } | null = null;
  aiTrialVerdict: { text: string; source: string } | null = null;
  private ghostFetchSeq = 0;
  nearbyGravestone: ActiveGravestoneHint | null = null;
  private prevNearbyGravestoneId: number | null = null;
  nearbyHotspot: ActiveHotspotHint | null = null;
  private prevNearbyHotspotKey: string | null = null;
  private pulseRefreshNextMs = 0;
  private pendingBossIntel: { commodityId: string; bossName: string } | null =
    null;
  private herHighnessG?: Phaser.GameObjects.Graphics;
  private herHighnessAir?: Phaser.GameObjects.Graphics;
  tauntBubbleText = "";
  tauntBubbleUntil = -999;
  private lastTauntAt = -999;
  pendingCodexDoodleWrath = false;
  private lastPhysicalGateOffenseAt = -999;
  private wasInTownForSecretService = false;
  overtierNukeAt = -999;
  overtierNukeActive = false;
  deathScreen: ChaosDeathScreenState | null = null;
  decreePopupVisible = false;
  playElapsedSec = 0;
  crossBorderReinforceAt = -999;
  decreePatrolNextAt = 28;
  crossBorderSerial = 0;
  airshipRt: AirshipRuntime = createAirshipRuntime();
  airshipTrooperSerial = 0;
  airshipZoom = 1;
  airshipG?: Phaser.GameObjects.Graphics;
  airshipGlowG?: Phaser.GameObjects.Graphics;
  xmasRt: ChristmasEggRuntime = createChristmasRuntime();
  xmasBgG?: Phaser.GameObjects.Graphics;
  xmasFgG?: Phaser.GameObjects.Graphics;
  xmasGlowG?: Phaser.GameObjects.Graphics;
  viewportGrain?: ViewportGrainHandle;
  private frameMetrics: ViewportFrameState = {
    gravityBase: 1350,
    jumpLaunchBase: -540,
    wallJumpBase: -510,
    jumpScale: 1,
    parryWindowSec: PARRY_WINDOW,
    attackTempo: 1,
    selfRecoilVx: 0,
    bossWarnMult: 1,
    shopPriceBasis: 100,
    wantedFineBase: 4,
    wantedBump: 0,
    summonPulse: 0,
    bgmWarpRate: 1,
  };
  private frameSyncNextMs = 0;
  private frame6sSynced = false;
  private frameWasInTown = false;
  private frameWasInOutland = false;
  private frameLastPlane: TownPlane = "exterior";
  private pendingFrameActions = 0;
  lastDamageCause: { cause: DeathCauseKind; killer?: string } = {
    cause: "generic",
  };
  applyEdgeCoreMetrics(core: {
    gravityBase: number;
    jumpLaunchBase: number;
    wallJumpBase: number;
    parryWindowSec: number;
  }): void {
    this.frameMetrics = {
      ...this.frameMetrics,
      gravityBase: core.gravityBase,
      jumpLaunchBase: core.jumpLaunchBase,
      wallJumpBase: core.wallJumpBase,
      parryWindowSec: core.parryWindowSec,
    };
  }
  async ensureEdgeArmoryReady(
    domain: "tank" | "relics" | "inquisition",
  ): Promise<boolean> {
    if (!getEdgeAuthority().sessionToken) {
      const booted = await verifyEdgeBoot(collectEdgeDigests);
      if (!booted) {
        render();
        return false;
      }
    }
    const ok = await verifyEdgeArmory(domain, collectEdgeDigests);
    if (!ok) {
      render();
      return false;
    }
    if (getEdgeAuthority().status === "grace") {
      toast("📡 弱网波动 · 已采用单次校准宽限");
    }
    return true;
  }
  async runEdgeTransitCheck(zone: "town" | "outland" | "manor"): Promise<void> {
    if (!getEdgeAuthority().sessionToken) {
      const booted = await verifyEdgeBoot(collectEdgeDigests);
      if (!booted) {
        render();
        return;
      }
    }
    const ok = await verifyEdgeTransit(zone, collectEdgeDigests);
    if (!ok) {
      render();
      return;
    }
    if (this.tankRt.mounted && !isArmorySlotEligible("tank")) {
      this.tankRt.mounted = false;
      this.tankRt.townEntranceReacted = false;
      toast(getArmoryQualificationNotice("tank"));
      render();
    }
    if (getEdgeAuthority().status === "grace") {
      toast("📡 弱网波动 · 过境已启用单次校准宽限");
    }
  }
  async runEdgeSealCheck(bossId: string): Promise<void> {
    const ok = await verifyEdgeSeal(bossId, collectEdgeDigests);
    if (!ok) {
      render();
      return;
    }
    if (getEdgeAuthority().status === "grace") {
      toast("📡 弱网波动 · 封印已启用单次校准宽限");
    }
  }
  getBgmWarpRate(): number {
    return this.frameMetrics.bgmWarpRate;
  }
  syncViewportMetrics(_source: string): void {
    const cornerOk =
      typeof document === "undefined" || ui.children.length === 0
        ? true
        : verifyOverlayGrainNode(document, mode !== "codex").ok;
    if (this.started && !this.freezePreviewAi && !cornerOk) {
      triggerEdgeTamperLock("界面标识校验异常");
      render();
      return;
    }
    const grainOk = this.viewportGrain ? this.viewportGrain.isActive() : true;
    const cal = calibrateViewport({
      manifest: sampleManifestPayload(),
      cornerOk,
      grainOk,
      audioOk: bgm.isBeaconHealthy(),
      sig: MAIN_FRAME_SIG,
    });
    const edgeCore = getEdgeCoreConfig();
    this.frameMetrics = {
      ...this.frameMetrics,
      gravityBase: edgeCore?.gravityBase ?? cal.gravityBase,
      jumpLaunchBase: edgeCore?.jumpLaunchBase ?? cal.jumpLaunchBase,
      wallJumpBase: edgeCore?.wallJumpBase ?? cal.wallJumpBase,
      parryWindowSec: edgeCore?.parryWindowSec ?? cal.parryWindowSec,
    };
  }
  spawnCrossBorderSquad(count: number, now = this.clock) {
    const alive = this.enemies.filter((e) => e.crossBorderSquad && e.hp > 0);
    const missing = count - alive.length;
    if (missing <= 0) return;
    const inTownNow = isInTown(this.x);
    for (let i = 0; i < missing; i++) {
      const idx = alive.length + i;
      const role = ELF_LEGION_ROLES[idx % ELF_LEGION_ROLES.length]!;
      const side = idx % 2 === 0 ? -1 : 1;
      const offset = (340 + (idx % 4) * 55) * side;
      const minBound = inTownNow ? TOWN_MIN_X + 120 : 90;
      const maxBound = inTownNow ? -90 : WORLD_WIDTH - 90;
      const sx = Math.max(minBound, Math.min(maxBound, this.x + offset));
      const fy = isInTown(sx) ? townGroundYAt(sx) : GROUND_Y;
      const unit = createCrossBorderElfEnemy({
        role,
        id: `cb-elf-${++this.crossBorderSerial}`,
        x: sx,
        floorY: fy,
        difficulty: save.difficulty ?? selectedDifficulty,
        now,
        heroX: this.x,
      });
      this.enemies.push(unit);
      this.effects?.burst(sx, unit.y - 24, now, "awaken", reduced);
    }
  }
  private hasActiveSecretServiceAgent(): boolean {
    return (
      this.secretService.phase === "combat" ||
      this.secretService.phase === "unmasking" ||
      this.enemies.some((e) => e.secretServiceAgent && e.hp > 0)
    );
  }
  private inferDeathCause(): DeathCauseKind {
    if (
      this.serenaGrudgeRt.phase === "bind" ||
      this.serenaGrudgeRt.phase === "re-bind"
    ) {
      return "serena-grudge";
    }
    if (this.lastDamageCause.cause !== "generic") {
      return this.lastDamageCause.cause;
    }
    if (this.hasActiveSecretServiceAgent() && isInTown(this.x)) {
      return "secret-service";
    }
    if (this.inqRt.boss.active && this.inqRt.boss.phase !== "defeated") {
      return save.chaos?.inqCharges?.includes("contempt-of-court")
        ? "inq-contempt-of-court"
        : "inq-final-verdict";
    }
    if (this.inqRt.squadron.active) {
      unlockInqAchievement(save, "six-riders-funeral");
      return "inq-royal-cavalry";
    }
    if (this.airshipRt.active && this.airshipRt.phase === "berserk-barrage") {
      return "airforce-mana-barrage";
    }
    if (this.airshipRt.active && this.town?.wanted.level === 4) {
      return "airforce-trooper";
    }
    if (this.town && this.town.wanted.level >= 4) return "elf-crossborder";
    if (isInOutland(this.x) && this.morga && this.morga.hp > 0) return "morga";
    if (this.arenaBoss) return "boss";
    if (isInTown(this.x)) return "town-guard";
    return "generic";
  }
  toggleLabWorkbench(force?: boolean) {
    if (!this.started) return;
    const next = force ?? !this.labRt.workbenchOpen;
    this.labRt.workbenchOpen = next;
    if (next && !getEdgeRelicConfig()) {
      void this.ensureEdgeArmoryReady("relics").then((ok) => {
        if (ok && this.labRt.workbenchOpen) render();
      });
    }
    this.clearInput();
    sfx.play("ui", next ? 560 : 380);
    render();
  }
  triggerActiveRelic() {
    if (!this.started || this.deathScreen || this.etiquetteRt.phase !== "idle") {
      return;
    }
    if (!getEdgeRelicConfig()) {
      void this.ensureEdgeArmoryReady("relics").then((ok) => {
        if (ok) this.triggerActiveRelic();
        else render();
      });
      return;
    }
    if (this.clock < this.inqRt.boss.banRelicsUntil) {
      const left = (this.inqRt.boss.banRelicsUntil - this.clock).toFixed(1);
      sfx.play("bossWarn", 460);
      toast(`⚖ 第二庭生效中：法庭内严禁使用劣等宝具（剩余 ${left}s）！`);
      return;
    }
    const mutMods = getActiveMutatorMods();
    const res = activateInferiorRelic(save, this.labRt, {
      nowSec: this.clock,
      currentEnergy: this.energy,
      consumeEnergy: (cost) => {
        this.energy = Math.max(0, this.energy - cost);
      },
      bourneRt: this.bourneRt,
      mutatorAccidentMult: mutMods.relicAccidentMult,
      mutatorExtraInstability: mutMods.relicBaseInstabilityBonus,
      mutatorPowerBonus: mutMods.relicPowerBonus,
    });
    if (!res.ok) {
      sfx.play("ui", 240);
      toast(res.reason ?? "宝具暂不可激活");
      return;
    }
    this.applyRelicActivationSideEffects(res);
    persist();
    render();
  }
  applyRelicActivationSideEffects(
    res: ReturnType<typeof activateInferiorRelic>,
  ) {
    if (!res.ok) return;
    recordTelemetryRelicUse(
      save,
      telemetryBuf,
      res.relic.id,
      res.outcome,
      !!res.resonance,
    );
    if (res.relic.id === "combo-macro" && res.outcome !== "normal") {
      recordTelemetryAction(save, telemetryBuf, "enemyMacroLeaks", 1);
    }
    maybeNotifyCoreAchievements();
    if (isInTown(this.x)) {
      recordInqCharge(save, "unlicensed-magic-exp");
      if (res.relic.id === "causal-boots") {
        recordInqCharge(save, "public-traffic-hazard");
      }
    }
    if (res.relic.id === "royal-crown") {
      recordInqCharge(save, "royal-usurpation");
    }
    sfx.play(res.outcome === "catastrophe" ? "bossWarn" : "boon");
    this.effects.burst(this.x, this.y - 30, this.clock, "awaken", reduced);
    this.spawnFloatText(
      res.outcome === "normal"
        ? `🧪 ${res.relic.name}`
        : `⚠ ${res.relic.name} 故障！`,
      this.x,
      this.y - 78,
      res.outcome === "normal" ? "#9ce8ff" : "#ff88a8",
    );
    if (res.triggeredDebtLoan) {
      openDewLoanPopup(this.chaosPm);
      this.clearInput();
    }
    if (res.wantedBump && res.wantedBump > 0 && this.town) {
      setTownChaosWantedLevel(
        this.town.wanted,
        Math.min(5, this.town.wanted.level + res.wantedBump) as TownWantedOocLevel,
        this.x,
        this.clock,
        save,
      );
    }
    if (res.triggeredOutOfControl) {
      sfx.play("bossRoar");
      toast("🚨 【警告】魔法科研部门已经失去对实验的控制！18 秒内全自动乱按宝具！");
    } else {
      toast(`${res.headline} · ${res.detail}`);
    }
    const act = this.labRt.pendingAction;
    if (act) {
      this.labRt.pendingAction = null;
      if (act.kind === "annihilation-blast") {
        const dmg = Math.max(4, Math.round(6 * act.mult));
        this.damageEnemiesInRadius(this.x, this.y - 26, 420, dmg, 120, this.clock);
        if (!reduced && preferences.shake) this.cameras.main.shake(380, 0.015);
        if (act.friendlyFire) {
          this.lastDamageCause = { cause: "lab-annihilation-core" };
          this.hp = Math.max(0, this.hp - 2);
          this.spawnFloatText("💥 误伤实验体 -2", this.x, this.y - 102, "#ff5c7a");
          if (this.hp <= 0) {
            this.executeHeroDefeat(null, "lab-annihilation-core");
          }
        }
      } else if (act.kind === "teleport-door") {
        this.tankGravityUntil = Math.max(this.tankGravityUntil, this.clock + 12);
        if (act.dangerDrop) {
          this.x = ELVEN_SKY_GATE.x - 90;
          this.y = ELVEN_SKY_GATE.platformY;
          this.town?.reset("exterior", !!save.town?.gateOpened, save);
          this.applyOutlandBounds(true);
          this.spawnFloatText("🚪 错传至天界穹门前！", this.x, this.y - 74, "#ffa6d0");
        } else {
          const targetX = Phaser.Math.Clamp(this.x + 540, 260, WORLD_WIDTH - 300);
          this.x = targetX;
          this.y = GROUND_Y;
          this.applyOutlandBounds(true);
        }
        this.vx = 0;
        this.vy = 0;
        this.safe = { x: this.x, y: this.y };
        this.framing.reset();
      } else if (act.kind === "time-rebound") {
        this.x = act.targetX;
        this.y = act.targetY;
        this.stunnedUntil = Math.max(this.stunnedUntil, this.clock + 1.2);
        this.spawnFloatText("⏱ 时间回弹！", this.x, this.y - 74, "#ffd980");
      }
    }
  }
  toggleBourneTerminal(force?: boolean) {
    if (!this.started) return;
    const next = force ?? !this.bourneRt.terminalOpen;
    this.bourneRt.terminalOpen = next;
    if (next) {
      joinScibNetwork(save, this.bourneRt);
      this.clearInput();
      sfx.play("ui", 560);
      persist();
    } else {
      this.clearInput();
      sfx.play("ui", 380);
    }
    render();
  }
  queueBossIntelPopup(bossId: string, bossName: string) {
    const cid = resolveIntelCommodityForBoss(bossId);
    this.pendingBossIntel = { commodityId: cid, bossName };
  }
  openPendingBossIntelModal(): boolean {
    if (!this.pendingBossIntel) return false;
    const { commodityId, bossName } = this.pendingBossIntel;
    this.pendingBossIntel = null;
    const def =
      BOURNE_INTEL_CATALOG.find((x) => x.id === commodityId) ??
      BOURNE_INTEL_CATALOG[2]!;
    this.bourneRt.pendingPopup = {
      kind: "boss-intel",
      title: `${bossName} 战后机密：《${def.title}》`,
      subtitle: "CHAOS v1.2 · 守关战绩直连双边情报市场",
      body: `你刚刚拿下了【${bossName}】的一手实战观测档《${def.title}》。接下来如何处置这份机密报告？`,
      commodityId,
      bossName,
    };
    this.clearInput();
    render();
    return true;
  }
  toggleInqDossier(force?: boolean) {
    if (!this.started) return;
    const next = force ?? !this.inqRt.dossierOpen;
    this.inqRt.dossierOpen = next;
    if (next) {
      syncChargesFromSave(save);
      if (!getEdgeInquisitionConfig()) {
        void this.ensureEdgeArmoryReady("inquisition").then((ok) => {
          if (ok && this.inqRt.dossierOpen) render();
        });
      }
    }
    this.clearInput();
    sfx.play("ui", next ? 560 : 380);
    render();
  }
  warpToManorValentin() {
    if (!this.started) return;
    this.inqRt.dossierOpen = false;
    if (this.town) {
      this.town.reset("manor", true, save);
    }
    save.town = { ...(save.town ?? defaultTownOocSave()), gateOpened: true, plane: "manor" };
    this.x = VALENTIN_MANOR_X + 76;
    this.y = TOWN_STREET_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = -1;
    this.onGround = true;
    this.groundIndex = -1;
    this.safe = { x: this.x, y: this.y };
    this.applyOutlandBounds(true);
    this.framing.reset();
    sfx.play("boon");
    toast("⚖ 空降西维执政官府邸一楼！前方即为北境执政官·瓦伦丁——挥剑殴打体验 30 秒紧急动员！");
    void this.runEdgeTransitCheck("manor");
    if (!getEdgeInquisitionConfig()) {
      void this.ensureEdgeArmoryReady("inquisition");
    }
    persist();
    syncBgm(0);
    render();
  }
  private stepInquisitionSystems(now: number, dt: number) {
    // 1. 30s Emergency Mobilization countdown -> full 6-rider squadron deployment
    const mob = stepMobilization(this.inqRt, this.x, this.y, dt, now);
    if (mob.deployedNow && mob.broadcast) {
      sfx.play("bossRoar");
      toast(mob.broadcast);
      if (!reduced && preferences.shake) this.cameras.main.shake(360, 0.014);
      persist();
      render();
    }

    // 2. Royal Heavy Cavalry Squadron (6-rider AI + double-parry domino pileup + Thunder-Frost compat)
    if (this.inqRt.squadron.active) {
      const sqRes = stepRoyalSquadron(
        this.inqRt.squadron,
        this.x,
        this.y,
        save,
        dt,
        now,
      );
      if (sqRes.broadcast) {
        sfx.play("bossWarn", 520);
        toast(sqRes.broadcast);
      }
      for (const h of sqRes.heroHits) {
        const dir = h.rider.facing;
        const hitCtx: HitContext = {
          kind: "flying",
          sourceX: h.rider.x,
          sourceY: h.rider.y - 36,
          direction: dir,
          instance: `inq-sq:${h.rider.id}:${this.inqRt.squadron.waveCount}`,
        };
        if (this.tankRt.mounted) {
          // Enchanted lance bypasses APS & damages tank tracks!
          this.tankRt.modules.trackHp = Math.max(0, this.tankRt.modules.trackHp - 48);
          if (this.tankRt.modules.trackHp <= 0 && now >= this.tankRt.modules.trackBrokenUntil) {
            this.tankRt.modules.trackBrokenUntil = now + 3.0;
            this.tankRt.modules.trackHp = this.tankRt.modules.trackMaxHp;
          }
          this.spawnFloatText(TANK_APS_MAGIC_LANCE_ALARM, this.x, this.y - 108, "#ff688c");
          toast(TANK_APS_MAGIC_LANCE_ALARM);
          this.damage(false, dir, hitCtx, false, h.damage);
        } else {
          const parried = this.damage(false, dir, hitCtx, true, h.damage);
          if (parried) {
            const pRes = parrySquadronRider(this.inqRt.squadron, this.x, save, now);
            if (pRes.callout) {
              sfx.play(pRes.pileupCount > 0 ? "shieldBreak" : "parry");
              this.spawnFloatText(
                pRes.pileupCount > 0 ? "🚨 重大交通事故!!" : "⚔ 骑兵落马!",
                h.rider.x,
                h.rider.y - 96,
                "#ffe07a",
              );
              toast(pRes.callout);
              if (pRes.pileupCount > 0 && !reduced && preferences.shake) {
                this.cameras.main.shake(380, 0.015);
              }
              if (pRes.pileupCount > 0) {
                recordTelemetryAction(save, telemetryBuf, "cavalryPileups", 1);
                void emitPulseDelta({ pileups: 1 });
                astralClient.broadcastDisaster(
                  "cavalry-pileup",
                  ensurePulseHandle(save),
                  resolveCurrentPresenceZone(),
                  "在晨雾驿镇连弹皇家六骑，引发重大交通事故！",
                );
              }
              persist();
            }
          } else {
            if (h.isThunderParalyze) {
              this.stunnedUntil = Math.max(this.stunnedUntil, now + 0.9);
              this.spawnFloatText("⚡ 雷枪麻痹!", this.x, this.y - 84, "#90e8ff");
            }
            if (h.isFrostChill) {
              this.chilledUntil = Math.max(this.chilledUntil, now + 1.8);
            }
          }
        }
      }
      if (sqRes.squadronDefeatedNow) {
        openInquisitorTrialOrAudit(save, this.inqRt, this.tankRt.mounted);
        this.triggerAiVerdictForTrial();
        this.clearInput();
        persist();
        render();
      }
    }

    // 2b. Frost lance ground chill patch
    if (
      !this.tankRt.mounted &&
      this.inqRt.squadron.frostPatches.some(
        (fp) => Math.abs(fp.x - this.x) < 42 && Math.abs(fp.y - this.y) < 38,
      )
    ) {
      this.chilledUntil = Math.max(this.chilledUntil, now + 0.35);
    }

    // 3. Lord Inquisitor 6-Court Boss Duel
    if (this.inqRt.boss.active && this.inqRt.boss.phase !== "defeated") {
      const bEv = stepInquisitorBoss(
        this.inqRt.boss,
        this.x,
        this.y,
        save,
        dt,
        now,
      );
      if (bEv.callout) {
        sfx.play("bossWarn", 480);
        toast(bEv.callout);
      }
      if (bEv.summonPhantoms && !this.inqRt.squadron.active) {
        spawnRoyalSquadron(this.inqRt.squadron, this.x, this.y, now);
        // Trim phantom wave to 2 riders so 5th court summons 2 phantom knights cleanly
        this.inqRt.squadron.riders = this.inqRt.squadron.riders.slice(0, 2);
        this.inqRt.squadron.callout = "⚖ 第五庭生效：召唤 2 名皇家骑兵幻影武装助审！";
      }
      if (bEv.heroDamage) {
        const dir = this.inqRt.boss.facing;
        const parried = this.damage(
          false,
          dir,
          {
            kind: "flying",
            sourceX: this.inqRt.boss.x,
            sourceY: this.inqRt.boss.y - 42,
            direction: dir,
            instance: `inq-boss:${this.inqRt.boss.courtStage}:${Math.floor(now * 10)}`,
          },
          !this.tankRt.mounted && bEv.heroDamage.parryable,
          bEv.heroDamage.amount,
        );
        if (parried) {
          const obj = parryInquisitorAttack(this.inqRt.boss, save, now);
          if (obj.objection) {
            sfx.play(obj.recess ? "victory" : "parry");
            this.spawnFloatText(
              obj.recess ? "⚖ 暂时休庭!!" : "⚖ 异议成立!!",
              this.inqRt.boss.x,
              this.inqRt.boss.y - 118,
              obj.recess ? "#7cffbf" : "#ffe675",
            );
            toast(obj.callout);
            recordTelemetryAction(save, telemetryBuf, "objectionParries", 1);
            void emitPulseDelta({
              objectorScore: this.inqRt.boss.totalObjections + (obj.recess ? 5 : 0),
            });
            if (obj.recess) {
              astralClient.broadcastDisaster(
                "inquisitor-recess",
                ensurePulseHandle(save),
                resolveCurrentPresenceZone(),
                "连弹大审判官 3 次，当庭逼出『暂时休庭』！",
              );
            }
            persist();
            render();
          }
        }
      }
      if (bEv.defeatedNow) {
        sfx.play("victory");
        this.effects.burst(this.inqRt.boss.x, this.inqRt.boss.y - 50, now, "awaken", reduced);
        recordTelemetryBossKill(save, telemetryBuf, "lord-inquisitor");
        this.completeGhostArenaRun("lord-inquisitor", now);
        void this.runEdgeSealCheck("lord-inquisitor");
        void flushTelemetryNow({ force: true });
        persist();
        render();
      }
    }
  }
  toggleTankTerminal(force?: boolean) {
    if (!this.started) return;
    const next = force ?? !this.tankRt.terminalOpen;
    this.tankRt.terminalOpen = next;
    if (next && !getEdgeTankConfig()) {
      void this.ensureEdgeArmoryReady("tank").then((ok) => {
        if (ok && this.tankRt.terminalOpen) render();
      });
    }
    this.clearInput();
    sfx.play("ui", next ? 560 : 380);
    render();
  }
  warpToOutlandTestTrack() {
    if (!this.started) return;
    this.tankRt.terminalOpen = false;
    save.outlandGateUnlocked = true;
    this.town?.reset("exterior", !!save.town?.gateOpened, save);
    this.x = 41520;
    this.y = OUTLAND_TANK_BOSS_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = true;
    this.groundIndex = -1;
    this.safe = { x: this.x, y: this.y };
    this.applyOutlandBounds(true);
    this.framing.reset();
    if (isArmorySlotEligible("tank") && this.tankBoss.phase === "defeated") {
      this.tankBoss = createTankBossRuntime(save.difficulty ?? selectedDifficulty);
    }
    sfx.play("boon");
    toast(
      isArmorySlotEligible("tank")
        ? "🚜 空降极渊外域 B1 装甲试车跑道！前方即 MBT-99M 极渊主战坦克！"
        : "已抵达极渊外域 B1 试验通道。",
    );
    void this.runEdgeTransitCheck("outland");
    if (!getEdgeTankConfig()) {
      void this.ensureEdgeArmoryReady("tank");
    }
    persist();
    syncBgm(0);
    render();
  }
  toggleTankMount() {
    if (!this.started || this.deathScreen || this.etiquetteRt.phase !== "idle") {
      return;
    }
    if (this.tankRt.mounted) {
      this.tankRt.mounted = false;
      this.tankRt.townEntranceReacted = false;
      sfx.play("ui", 360);
      toast("已爬出主战坦克驾驶舱，恢复徒步战斗。");
      render();
      return;
    }
    if (!isArmorySlotEligible("tank")) {
      sfx.play("ui", 260);
      toast(getArmoryQualificationNotice("tank"));
      return;
    }
    if (!isTankUnlockedForPlayer(save)) {
      sfx.play("ui", 260);
      toast("尚未缴获主战坦克！按 L 打开《极渊重工终端》可直传 B1 试车场或签 0 首付试驾！");
      this.tankRt.terminalOpen = true;
      render();
      return;
    }
    if (!getEdgeTankConfig()) {
      void this.ensureEdgeArmoryReady("tank").then((ok) => {
        if (ok && !this.tankRt.mounted) this.toggleTankMount();
      });
      return;
    }
    if (this.clock < this.inqRt.tankImpoundedUntil) {
      const left = (this.inqRt.tankImpoundedUntil - this.clock).toFixed(1);
      sfx.play("ui", 260);
      toast(`🔒 无牌照 MBT-99M 已被西维司法机关查封（剩余 ${left}s）！`);
      return;
    }
    if (this.clock < this.tankRt.modules.turretDetachedUntil) {
      const left = (this.tankRt.modules.turretDetachedUntil - this.clock).toFixed(1);
      sfx.play("ui", 260);
      toast(`⚠ 炮塔刚被塞蕾娜掀飞，极渊工兵正在重新吊装（剩余 ${left}s）！`);
      return;
    }
    this.tankRt.mounted = true;
    this.tankRt.modules.hullHp = Math.max(80, this.tankRt.modules.hullHp);
    recordTelemetryAction(save, telemetryBuf, "tankMounts", 1);
    this.skills.cancel();
    this.effects.burst(this.x, this.y - 28, this.clock, "awaken", reduced);
    sfx.play("gateCreak");
    toast(
      `🚜 已登车驾驶 MBT-99M！当前装填：${TANK_SHELL_SPECS[this.tankRt.modules.shellKind].label}（左键开炮 · J/右键 切弹 · G 嚣张挑衅）`,
    );
    render();
  }
  toggleTankShellKind() {
    if (!this.tankRt.mounted) return;
    const next =
      this.tankRt.modules.shellKind === "HEAT-FS" ? "APFSDS" : "HEAT-FS";
    this.tankRt.modules.shellKind = next;
    sfx.play("ui", next === "APFSDS" ? 780 : 540);
    this.spawnFloatText(
      next === "APFSDS" ? "弹种：125mm APFSDS 钢针" : "弹种：125mm HEAT-FS 破甲",
      this.x,
      this.y - 84,
      next === "APFSDS" ? "#8ff6ff" : "#ffb066",
    );
    render();
  }
  private firePlayerTankShell(now: number) {
    const m = this.tankRt.modules;
    if (now < m.turretDetachedUntil) {
      toast("⚠ 没有炮塔怎么开炮？！塞蕾娜刚才把你炮塔扔树冠上了！");
      return;
    }
    if (now < m.reloadUntil) return;
    m.reloadUntil = now + m.reloadDurationSec;
    m.recoil = 14;

    const cam = this.cameras.main;
    const ptr = this.input.activePointer;
    let ang = this.facing >= 0 ? -0.05 : Math.PI + 0.05;
    if (ptr && cam) {
      const wp = cam.getWorldPoint(ptr.x, ptr.y);
      const dx = wp.x - this.x;
      const dy = wp.y - (this.y - 54);
      if (Math.hypot(dx, dy) > 18) {
        ang = Math.atan2(dy, dx);
        this.facing = dx >= 0 ? 1 : -1;
      }
    }
    m.barrelAngle = ang;

    if (
      this.princess &&
      this.princess.hp > 0 &&
      !["dialog", "defeated"].includes(this.princess.phase) &&
      Math.abs(this.princess.x - this.x) < 1000
    ) {
      toast(ELENOA_ANTITANK_LINE);
      sfx.play("bossRoar");
      launchTurretOrbit(m, this.x, this.y, now, 1, 6.0);
      this.tankRt.mounted = false;
      this.overtierNukeActive = true;
      this.overtierNukeAt = now;
      this.lastDamageCause = { cause: "tank-elenora-antitank" };
      astralClient.broadcastDisaster(
        "elenora-nuke",
        ensurePulseHandle(save),
        resolveCurrentPresenceZone(),
        "在庭院开坦克对轰艾蕾诺亚，直接招来超位白屏洗地！",
      );
      this.clearInput();
      render();
      return;
    }

    const kind = m.shellKind;
    recordTelemetryAction(
      save,
      telemetryBuf,
      kind === "APFSDS" ? "tankApfsdsShots" : "tankHeatShots",
      1,
    );
    const spec = TANK_SHELL_SPECS[kind];
    const muzzleX = this.x + Math.cos(ang) * 86;
    const muzzleY = this.y - 54 + Math.sin(ang) * 86;
    this.tankShells.push({
      id: ++this.tankSerial,
      owner: "player",
      kind,
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(ang) * spec.speed,
      vy: Math.sin(ang) * spec.speed,
      angle: ang,
      bornAt: now,
      expiresAt: now + 1.85,
      hitIds: [],
    });
    this.tankFx.push({
      kind: "explosion",
      x: muzzleX,
      y: muzzleY,
      radius: 26,
      bornAt: now,
      until: now + 0.2,
    });
    sfx.play(kind === "APFSDS" ? "bossSlam" : "explode");
    if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.007);
    render();
  }
  private stepArmoredTankSystems(now: number, dt: number) {
    stepTurretFlyPhysics(this.tankRt.modules, dt, now);
    this.tankRt.modules.recoil = Math.max(0, this.tankRt.modules.recoil - dt * 28);
    this.tankFx = this.tankFx.filter((f) => now < f.until);

    // Track continuous mouse barrel elevation while mounted
    if (this.tankRt.mounted) {
      const ptr = this.input.activePointer;
      const cam = this.cameras.main;
      if (ptr && cam && ptr.x > 0 && ptr.y > 0) {
        const wp = cam.getWorldPoint(ptr.x, ptr.y);
        const dx = wp.x - this.x;
        const dy = wp.y - (this.y - 54);
        if (Math.hypot(dx, dy) > 20) {
          this.tankRt.modules.barrelAngle = Math.atan2(dy, dx);
        }
      }
      // Town invasion crossover broadcast!
      if (isInTown(this.x) && !this.tankRt.townEntranceReacted) {
        this.tankRt.townEntranceReacted = true;
        unlockArmoredAchievement(save, "tank-into-town");
        recordInqCharge(save, "illegal-military-vehicle");
        recordInqCharge(save, "public-traffic-hazard");
        grantArmoredIntel(save, "aps-radar-frequency", 1);
        ensureChaosSave(save).armoredLawArticle4 = true;
        toast(`${SCIB_TANK_ALERT_LINE} · ${SERENA_TANK_TOWN_LINE}`);
        this.spawnFloatText("🚨 50吨主战坦克进镇！", this.x, this.y - 98, "#ffd466");
        this.town &&
          setTownChaosWantedLevel(
            this.town.wanted,
            Math.max(2, this.town.wanted.level) as TownWantedOocLevel,
            this.x,
            now,
            save,
          );
        this.time.delayedCall(1500, () => {
          if (this.started && isInTown(this.x) && this.tankRt.mounted) {
            toast(TAVERN_TANK_LINE);
          }
        });
        persist();
      } else if (!isInTown(this.x)) {
        this.tankRt.townEntranceReacted = false;
      }

      // 50-ton tread crush vs light enemies!
      if (Math.abs(this.vx) >= 165) {
        for (const e of this.enemies) {
          if (e.hp <= 0 || e.dormant || e.hurtAt > now - 0.35) continue;
          if (Math.abs(e.x - this.x) < 72 && Math.abs(e.y - this.y) < 42) {
            const spec = chaosCreatureTuning({ type: e.type });
            if (spec.baseHp <= 8) {
              const dir = this.vx >= 0 ? 1 : -1;
              hurtCreature(e, now, dir, 48, true);
              e.hp = Math.max(0, e.hp - 6);
              this.spawnFloatText("🚜 履带碾压!", e.x, e.y - 46, "#ffd27a");
              sfx.play("hit");
              if (e.hp <= 0) this.onEnemyDefeated(e, now);
            }
          }
        }
      }
    }

    // 1. Outland B1 Tank Boss AI
    const tankEligible = isArmorySlotEligible("tank");
    if (!tankEligible && this.tankRt.mounted) {
      this.tankRt.mounted = false;
      this.tankRt.townEntranceReacted = false;
      toast(getArmoryQualificationNotice("tank"));
      render();
    }
    const inOutlandB1 = tankEligible && isInOutland(this.x) && this.y < 1460;
    const bossEv = stepTankBoss(
      this.tankBoss,
      this.x,
      this.y,
      inOutlandB1 && !this.freezePreviewAi,
      dt,
      now,
    );
    if (bossEv.callout) {
      this.tankBoss.lastCallout = bossEv.callout;
      this.tankBoss.calloutUntil = now + 2.8;
      toast(bossEv.callout);
    }
    if (bossEv.fireShell) {
      const f = bossEv.fireShell;
      const spec = TANK_SHELL_SPECS[f.kind];
      this.tankShells.push({
        id: ++this.tankSerial,
        owner: "boss",
        kind: f.kind,
        x: f.x,
        y: f.y,
        vx: Math.cos(f.angle) * spec.speed,
        vy: Math.sin(f.angle) * spec.speed,
        angle: f.angle,
        bornAt: now,
        expiresAt: now + 2.0,
        hitIds: [],
      });
      this.tankFx.push({
        kind: "explosion",
        x: f.x,
        y: f.y,
        radius: 26,
        bornAt: now,
        until: now + 0.2,
      });
      sfx.play(f.kind === "APFSDS" ? "bossSlam" : "explode");
    }
    if (bossEv.defeatedNow) {
      const cap = captureTankBoss(save);
      recordTelemetryBossKill(save, telemetryBuf, "tank-boss");
      void flushTelemetryNow({ force: true });
      this.tankFx.push({
        kind: "cookoff",
        x: this.tankBoss.x,
        y: this.tankBoss.y - 28,
        radius: 130,
        bornAt: now,
        until: now + 1.1,
      });
      sfx.play("victory");
      toast(cap.line);
      persist();
      render();
    }

    // 2. Active Player Tank APS intercepting standard incoming enemy projectiles
    if (this.tankRt.mounted && this.tankRt.modules.apsAmmo > 0) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i]!;
        if (p.reflected) continue;
        if (Math.hypot(p.x - this.x, p.y - (this.y - 46)) < 115) {
          this.tankRt.modules.apsAmmo -= 1;
          this.tankRt.modules.apsLastInterceptAt = now;
          this.tankFx.push({
            kind: "aps",
            x: p.x,
            y: p.y,
            radius: 42,
            bornAt: now,
            until: now + 0.25,
          });
          this.spawnFloatText(
            `🛡 APS 拦截! (${this.tankRt.modules.apsAmmo}/6)`,
            p.x,
            p.y - 24,
            "#70ffa8",
          );
          sfx.play("parry");
          this.projectiles.splice(i, 1);
          if (this.tankRt.modules.apsAmmo <= 0) break;
        }
      }
    }

    // 3. Step Tank Shells (Player + Boss)
    for (let i = this.tankShells.length - 1; i >= 0; i--) {
      const s = this.tankShells[i]!;
      const prevX = s.x;
      const prevY = s.y;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (now >= s.expiresAt) {
        this.tankShells.splice(i, 1);
        continue;
      }

      if (s.owner === "player") {
        let removeShell = false;

        // 3a. Hit Outland B1 Boss Tank!
        if (
          isArmorySlotEligible("tank") &&
          this.tankBoss.phase !== "defeated" &&
          this.tankBoss.modules.hullHp > 0 &&
          Math.abs(s.x - this.tankBoss.x) < 82 &&
          s.y >= this.tankBoss.y - 84 &&
          s.y <= this.tankBoss.y + 8
        ) {
          const hitSide = s.x >= this.tankBoss.x ? "front" : "rear";
          const hitAng = Math.abs(Math.sin(s.angle)) * 80;
          const mRes = applyHitToTankModules(
            this.tankBoss.modules,
            {
              rawDamage: s.kind === "APFSDS" ? 86 : 58,
              hitSide: this.tankBoss.facing > 0 ? hitSide : hitSide === "front" ? "rear" : "front",
              isProjectile: true,
              isExplosiveOrHeat: s.kind === "HEAT-FS",
              isApfsds: s.kind === "APFSDS",
              isLowTrackHit: s.y >= this.tankBoss.y - 24,
              impactAngleDeg: hitAng,
            },
            this.tankBoss.x,
            this.tankBoss.y,
            now,
          );
          if (mRes.callout) {
            this.spawnFloatText(mRes.callout, this.tankBoss.x, this.tankBoss.y - 104, "#ffe28a");
          }
          if (mRes.apsIntercepted) {
            recordTelemetryAction(save, telemetryBuf, "tankApsIntercepts", 1);
            this.tankFx.push({ kind: "aps", x: s.x, y: s.y, radius: 46, bornAt: now, until: now + 0.28 });
            sfx.play("parry");
            removeShell = true;
          } else if (mRes.outcome === "ricochet") {
            unlockArmoredAchievement(save, "ricochet-ping");
            recordTelemetryAction(save, telemetryBuf, "tankRicochets", 1);
            s.vx *= 0.85;
            s.vy = -520;
            s.angle = -Math.PI * 0.35;
            s.ricocheted = true;
            this.tankFx.push({ kind: "ricochet", x: s.x, y: s.y, radius: 34, bornAt: now, until: now + 0.25 });
            sfx.play("elfShieldClang");
          } else if (mRes.outcome === "era-detonated") {
            grantArmoredIntel(save, "mbt-composite-armor", 1);
            this.tankFx.push({ kind: "era", x: s.x, y: s.y, radius: 64, bornAt: now, until: now + 0.32 });
            sfx.play("explode");
            removeShell = true;
          } else {
            if (mRes.cookoff) {
              unlockArmoredAchievement(save, "turret-orbit");
              ensureChaosSave(save).armoredTurretsCookedOff =
                (ensureChaosSave(save).armoredTurretsCookedOff ?? 0) + 1;
              this.tankFx.push({ kind: "cookoff", x: this.tankBoss.x, y: this.tankBoss.y - 24, radius: 110, bornAt: now, until: now + 0.85 });
            } else {
              this.tankFx.push({ kind: "explosion", x: s.x, y: s.y, radius: s.kind === "HEAT-FS" ? 90 : 32, bornAt: now, until: now + 0.25 });
            }
            sfx.play("heavySlash");
            removeShell = true;
          }
        }

        // 3a-2. Anti-air tank shell hitting hovering Stardew Airship!
        if (
          !removeShell &&
          this.airshipRt.active &&
          Math.abs(s.x - this.airshipRt.x) < 150 &&
          Math.abs(s.y - this.airshipRt.y) < 52
        ) {
          this.tankFx.push({
            kind: "explosion",
            x: s.x,
            y: s.y,
            radius: 96,
            bornAt: now,
            until: now + 0.34,
          });
          sfx.play("explode");
          this.spawnFloatText(
            "🛸 命中浮空艇装甲! 舰长红温!",
            this.airshipRt.x,
            this.airshipRt.y + 38,
            "#ff7888",
          );
          const provoked = provokeAirshipBarrage(
            this.airshipRt,
            now,
            "🔥 浮空艇挨了一发 125mm 坦克炮！舰长暴怒：「敢拿铁王八轰本舰？！全口径主炮洗地 12 秒！！」",
          );
          if (provoked) {
            recordTelemetryAction(save, telemetryBuf, "airshipProvoked", 1);
            sfx.play("bossRoar");
            toast(provoked);
          }
          removeShell = true;
        }

        // 3b. Hit Morga
        if (
          !removeShell &&
          this.morga &&
          this.morga.hp > 0 &&
          !["sleep", "defeated"].includes(this.morga.phase) &&
          Math.abs(s.x - this.morga.x) < 62 &&
          s.y >= this.morga.y - 165 &&
          s.y <= this.morga.y + 8 &&
          !s.hitIds.includes(`morga:${this.morga.id}`)
        ) {
          s.hitIds.push(`morga:${this.morga.id}`);
          const res = resolveShellVsTarget({
            shellKind: s.kind,
            armorClass: "boss",
            impactAngleDeg: Math.abs(Math.sin(s.angle)) * 68,
            powerScale: 0.14,
          });
          if (res.damage > 0) {
            hitMorgaBoss(this.morga, Math.max(2, res.damage), now);
            this.spawnFloatText(res.label ?? `-${res.damage}`, this.morga.x, this.morga.y - 135, "#ffdf9e");
            if (this.morga.hp <= 0) this.onMorgaDefeated(this.morga, now);
          }
          if (s.kind === "HEAT-FS") removeShell = true;
        }

        // 3c. Hit regular enemies & elites (including overpen & ricochet!)
        if (!removeShell) {
          for (const e of this.enemies) {
            if (e.hp <= 0 || e.dormant || s.hitIds.includes(e.id)) continue;
            if (Math.abs(s.x - e.x) < 42 && Math.abs(s.y - (e.y - 28)) < 46) {
              s.hitIds.push(e.id);
              const spec = chaosCreatureTuning({ type: e.type });
              const armorClass: ArmorClass = e.elite
                ? "heavy"
                : spec.baseHp <= 4
                  ? "light"
                  : "medium";
              const res = resolveShellVsTarget({
                shellKind: s.kind,
                armorClass,
                impactAngleDeg:
                  e.elite === "elf-shield" ? 72 : Math.abs(Math.sin(s.angle)) * 55,
                powerScale: 0.18,
              });
              if (res.ricochet) {
                unlockArmoredAchievement(save, "ricochet-ping");
                recordTelemetryAction(save, telemetryBuf, "tankRicochets", 1);
                s.vx *= 0.8;
                s.vy = -480;
                s.angle = -Math.PI * 0.35;
                this.spawnFloatText(res.label!, e.x, e.y - 68, "#fff29e");
                this.tankFx.push({ kind: "ricochet", x: s.x, y: s.y, radius: 28, bornAt: now, until: now + 0.22 });
                sfx.play("elfShieldClang");
                break;
              }
              if (res.overpen) {
                unlockArmoredAchievement(save, "overpen-slime");
                recordTelemetryAction(save, telemetryBuf, "tankOverpens", 1);
                grantArmoredIntel(save, "apfsds-metallurgy", 1);
                this.tankFx.push({
                  kind: "overpen-trail",
                  x: prevX,
                  y: prevY,
                  x2: s.x + Math.cos(s.angle) * 90,
                  y2: s.y + Math.sin(s.angle) * 90,
                  radius: 10,
                  bornAt: now,
                  until: now + 0.22,
                });
              }
              const dealt = Math.max(1, res.damage);
              hurtCreature(e, now, Math.sign(s.vx) || 1, res.overpen ? 14 : 42, !res.overpen);
              e.hp = Math.max(0, e.hp - dealt);
              if (res.label) {
                this.spawnFloatText(
                  `${res.label} -${dealt}`,
                  e.x,
                  e.y - 68,
                  res.overpen ? "#9ef6ff" : "#ffe088",
                );
              }
              if (e.hp <= 0) this.onEnemyDefeated(e, now);
              if (s.kind === "HEAT-FS") {
                this.damageEnemiesInRadius(s.x, s.y, 128, 4, 90, now, e.id);
                this.tankFx.push({ kind: "explosion", x: s.x, y: s.y, radius: 115, bornAt: now, until: now + 0.28 });
                sfx.play("explode");
                removeShell = true;
                break;
              }
            }
          }
        }

        // 3d. Hit Guardians / Royal Cavalry / Town units
        if (!removeShell) {
          for (const b of this.bosses) {
            if (b.hp <= 0 || ["sleep", "intro", "defeated"].includes(b.phase)) continue;
            if (!s.hitIds.includes(`boss:${b.id}`) && Math.hypot(s.x - b.x, s.y - (b.y - 54)) < 54) {
              s.hitIds.push(`boss:${b.id}`);
              if (hitGuardian(b, now, true)) {
                this.spawnFloatText(
                  s.kind === "APFSDS" ? "125mm 钢针贯体!" : "125mm HEAT 破防!",
                  b.x,
                  b.y - 110,
                  "#ffe28a",
                );
                this.finishBoss(b, false);
              }
              if (s.kind === "HEAT-FS") removeShell = true;
            }
          }
        }
        if (!removeShell && isInTown(s.x) && this.town) {
          const tStrike = this.town.applyHeroAttackHit(
            { left: s.x - 42, right: s.x + 42, top: s.y - 42, bottom: s.y + 42 },
            s.kind === "APFSDS" ? 9 : 6,
            Math.sign(s.vx) >= 0 ? 1 : -1,
            save,
            true,
          );
          if (tStrike.hits > 0) {
            this.applyTownCombatEvents(tStrike.events);
            this.tankFx.push({
              kind: "explosion",
              x: s.x,
              y: s.y,
              radius: s.kind === "HEAT-FS" ? 110 : 34,
              bornAt: now,
              until: now + 0.28,
            });
            if (s.kind === "HEAT-FS") removeShell = true;
          }
        }
        for (const cav of this.royalCavalry) {
          if (cav.phase === "defeated" || cav.phase === "retreat") continue;
          if (!s.hitIds.includes(`cav:${cav.id}`) && Math.hypot(s.x - cav.x, s.y - (cav.y - 30)) < 48) {
            s.hitIds.push(`cav:${cav.id}`);
            const cRes = hitRoyalCavalry(cav, s.kind === "APFSDS" ? 8 : 5, now);
            this.spawnFloatText(`💥 -${cRes.dealt}`, cav.x, cav.y - 84, "#ffe49e");
            if (cRes.defeated) {
              chaosGrantBeadCoins(save, 5);
              persist();
            }
            if (s.kind === "HEAT-FS") removeShell = true;
          }
        }
        // Hit Valentin inside Archon Manor with tank cannon -> instant mobilization!
        if (
          !removeShell &&
          isInTown(this.x) &&
          this.town?.plane === "manor" &&
          Math.abs(s.x - VALENTIN_MANOR_X) < 62 &&
          !s.hitIds.includes("manor-valentin")
        ) {
          s.hitIds.push("manor-valentin");
          const vRes = hitValentinInManor(save, this.inqRt, now);
      recordTelemetryAction(save, telemetryBuf, "valentinHits", 1);
      const valMult = getActiveMutatorMods().valentinCoinMult;
      if (valMult > 1) {
        chaosGrantBeadCoins(save, valMult);
        this.spawnFloatText(`💰 撒币日 +${valMult}珠`, VALENTIN_MANOR_X, TOWN_STREET_Y - 106, "#ffe880");
      }
          if (!getEdgeInquisitionConfig()) {
            void this.ensureEdgeArmoryReady("inquisition");
          }
          this.spawnFloatText("✍ 执政官记罪状!", VALENTIN_MANOR_X, TOWN_STREET_Y - 82, "#ffd980");
          toast(vRes.line);
          persist();
          if (s.kind === "HEAT-FS") removeShell = true;
        }
        // Hit Royal Squadron 6 riders with tank cannon
        if (!removeShell && this.inqRt.squadron.active) {
          for (const sr of this.inqRt.squadron.riders) {
            if (sr.phase === "defeated" || s.hitIds.includes(sr.id)) continue;
            if (Math.hypot(s.x - sr.x, s.y - (sr.y - 32)) < 54) {
              s.hitIds.push(sr.id);
              const hRes = hitSquadronRider(sr, s.kind === "APFSDS" ? 8 : 5);
              this.spawnFloatText(`💥 -${hRes.dealt}`, sr.x, sr.y - 82, "#ffe28a");
              if (s.kind === "HEAT-FS") removeShell = true;
            }
          }
        }
        // Hit Lord Inquisitor Boss with tank cannon
        if (
          !removeShell &&
          this.inqRt.boss.active &&
          this.inqRt.boss.phase !== "defeated" &&
          !s.hitIds.includes("inq-boss") &&
          Math.hypot(s.x - this.inqRt.boss.x, s.y - (this.inqRt.boss.y - 52)) < 58
        ) {
          s.hitIds.push("inq-boss");
          const iRes = hitInquisitorBoss(this.inqRt.boss, s.kind === "APFSDS" ? 26 : 18);
          this.spawnFloatText(`⚖ -${iRes.dealt}`, this.inqRt.boss.x, this.inqRt.boss.y - 108, "#ffd470");
          if (s.kind === "HEAT-FS") removeShell = true;
        }
        if (removeShell) {
          this.tankShells.splice(i, 1);
          continue;
        }
      } else {
        // Boss Shell hitting Player (mounted or on foot!)
        const targetY = this.tankRt.mounted ? this.y - 42 : this.y - 30;
        const hitW = this.tankRt.mounted ? 76 : 24;
        const hitH = this.tankRt.mounted ? 44 : 30;
        if (Math.abs(s.x - this.x) < hitW && Math.abs(s.y - targetY) < hitH) {
          const dir = Math.sign(s.vx) || (this.x < s.x ? -1 : 1);
          if (!this.tankRt.mounted) {
            const spec = TANK_SHELL_SPECS[s.kind];
            const parried = this.damage(
              false,
              dir,
              {
                kind: "flying",
                sourceX: s.x,
                sourceY: s.y,
                direction: dir,
                instance: `tank-boss-shell:${s.id}:${s.kind}`,
              },
              spec.canBeParried,
              s.kind === "APFSDS" ? 2 : 1,
            );
            if (parried && spec.canBeParried) {
              s.owner = "player";
              s.parriedByPlayer = true;
              s.vx = -s.vx * 1.35;
              s.vy = -s.vy * 1.15;
              s.angle = Math.atan2(s.vy, s.vx);
              s.expiresAt = now + 2.0;
              this.spawnFloatText("⚡ 徒手弹反 HEAT 破甲弹!!", this.x, this.y - 82, "#8effd8");
              sfx.play("parry");
              continue;
            }
          } else {
            this.damage(
              false,
              dir,
              {
                kind: "flying",
                sourceX: s.x,
                sourceY: s.y,
                direction: dir,
                instance: `tank-boss-shell:${s.id}:${s.kind}`,
              },
              false,
              s.kind === "APFSDS" ? 2 : 1,
            );
          }
          this.tankFx.push({
            kind: "explosion",
            x: s.x,
            y: s.y,
            radius: s.kind === "HEAT-FS" ? 95 : 28,
            bornAt: now,
            until: now + 0.25,
          });
          this.tankShells.splice(i, 1);
        }
      }
    }
  }
  triggerForcedEtiquette(reason: string, customSpeakerLine?: string) {
    if (this.etiquetteRt.phase !== "idle") return;
    startRoyalEtiquette(
      this.etiquetteRt,
      save,
      this.x,
      this.y,
      this.clock,
      reason,
      customSpeakerLine,
    );
    this.vx = 0;
    this.vy = 0;
    this.clearInput();
    sfx.play("moonBind");
    this.effects.burst(this.x, this.y - 30, this.clock, "awaken", reduced);
    persist();
    render();
  }
  handleRoyalEtiquetteChoice(
    action: "kiss-hand" | "refuse" | "accept-law" | "tear-law",
  ) {
    if (this.etiquetteRt.phase === "idle") return;
    const res = chooseRoyalEtiquetteAction(
      this.etiquetteRt,
      save,
      action,
      this.clock,
    );
    if (action === "kiss-hand") {
      sfx.play("moonScan");
      this.spawnFloatText(
        this.etiquetteRt.traitorMode ? "拎颈摸头 ♪" : "乖，小东西 · 摸摸头 ♪",
        this.x,
        this.y - 68,
        "#a6e0ff",
      );
    } else if (action === "refuse") {
      sfx.play("bossWarn", 420);
      if (res.verdict === "continue") {
        this.spawnFloatText("💢 身高按矮 -30%!", this.x, this.y - 68, "#ff688c");
      }
    } else if (action === "accept-law") {
      sfx.play("victory");
      toast(res.line);
    } else if (action === "tear-law") {
      sfx.play("bossRoar");
    }
    this.clearInput();
    persist();
    render();
  }
  triggerPlayerTaunt() {
    if (!this.started || this.deathScreen || this.etiquetteRt.phase !== "idle") {
      return;
    }
    if (this.tankRt.mounted) {
      const tRes = performTankTaunt(
        save,
        this.tankRt,
        this.x,
        this.y,
        this.clock,
        this.lastTauntAt,
      );
      if (!tRes.fired) return;
      this.lastTauntAt = this.clock;
      this.tauntBubbleText = `🚜 坦克公然挑衅：${tRes.bubbleText}`;
      this.tauntBubbleUntil = this.clock + 2.8;
      this.spawnFloatText(tRes.bubbleText, this.x, this.y - 98, "#ffe49e");
      sfx.play(tRes.canOpenerTriggered ? "bossRoar" : "ui", 660);
      toast(tRes.broadcast);
      recordTelemetryAction(save, telemetryBuf, "serenaTaunts", 1);
      if (tRes.canOpenerTriggered) {
        recordTelemetryAction(save, telemetryBuf, "tankCanOpeners", 1);
        void emitPulseDelta({ canOpeners: 1, tankEvents: 1 });
        astralClient.broadcastDisaster(
          "serena-can-opener",
          ensurePulseHandle(save),
          resolveCurrentPresenceZone(),
          "开坦克挑衅王女，炮塔刚刚被徒手掀飞上天！",
        );
      }
      if (tRes.apsAlarmText) {
        this.spawnFloatText(tRes.apsAlarmText, this.x, this.y - 126, "#ff5c7a");
        if (!reduced && preferences.shake) this.cameras.main.shake(440, 0.016);
      }
      persist();
      render();
      return;
    }
    const nearGate =
      Math.abs(this.x - ELVEN_SKY_GATE.x) < 160 &&
      Math.abs(this.y - ELVEN_SKY_GATE.platformY) < 150;
    const nearSensitive =
      nearGate || !!save.moonMirror || this.patrolRt.phase === "demand-salute";
    const res = performHeroTaunt(
      save,
      this.clock,
      this.lastTauntAt,
      nearSensitive,
    );
    if (!res.fired) return;
    this.lastTauntAt = this.clock;
    this.tauntBubbleText = `🗣 主角挑衅：${res.bubbleText}`;
    this.tauntBubbleUntil = this.clock + 2.4;
    this.spawnFloatText(res.bubbleText, this.x, this.y - 76, "#ffe49e");
    recordTelemetryAction(save, telemetryBuf, "serenaTaunts", 1);
    sfx.play("ui", 620);
    toast(res.broadcast);
    if (this.patrolRt.phase === "demand-salute") {
      this.patrolRt.phase = "idle";
      this.patrolRt.nextPatrolAt = this.clock + 24;
      this.patrolRt.line = null;
      this.triggerForcedEtiquette("巡查面前喊「小月鹿」公然挑衅");
      return;
    }
    if (
      nearGate ||
      (res.offense === "little-deer-slur" &&
        (save.chaos?.serenaAnger ?? 0) >= 6 &&
        !isInTown(this.x) &&
        !isInOutland(this.x) &&
        !this.arena &&
        !this.inEncounter)
    ) {
      this.triggerForcedEtiquette("公然直呼「小月鹿」挑衅王女");
      return;
    }
    persist();
    render();
  }
  triggerPlayerSalute() {
    if (!this.started || this.deathScreen || this.etiquetteRt.phase !== "idle") {
      return;
    }
    const res = performRoyalSalute(this.patrolRt, save, this.clock);
    recordTelemetryAction(save, telemetryBuf, "serenaSalutes", 1);
    sfx.play(res.answeredPatrol ? "bead" : "ui", 540);
    if (res.coins > 0) {
      this.spawnFloatText("+1 赏小东西的", this.x, this.y - 74, "#a6e0ff");
    } else {
      this.spawnFloatText("🧎 练习叩礼", this.x, this.y - 68, "#cdeeff");
    }
    toast(res.line);
    persist();
    render();
  }
  finalizeMcDeathRespawn() {
    const ds = this.deathScreen;
    if (!ds) return;
    if (ds.isLabAccident && !ds.surveySubmitted) {
      toast("📋 请先完成《本源大陆科研伦理委员会》满意度调查（1~5 星）才能重生！");
      sfx.play("ui", 260);
      return;
    }
    this.deathScreen = null;
    this.aiDeathVerdict = null;
    this.gardenTrapRt = createGardenTrapRuntime(this.clock);
    this.etiquetteRt = createRoyalEtiquetteRuntime();
    this.patrolRt = createRoyalPatrolRuntime(this.clock);
    this.bourneRt = createBourneRuntime();
    this.labRt = createLabRuntime();
    this.tankBoss = createTankBossRuntime(save.difficulty ?? selectedDifficulty);
    this.tankRt = createPlayerTankRuntime();
    this.tankShells = [];
    this.tankFx = [];
    this.tankGravityUntil = -999;
    this.inqRt = createInquisitionRuntime();
    this.pendingBossIntel = null;
    this.tauntBubbleUntil = -999;
    this.labRt = createLabRuntime();
    this.tankBoss = createTankBossRuntime(save.difficulty ?? selectedDifficulty);
    this.tankRt = createPlayerTankRuntime();
    this.tankShells = [];
    this.tankFx = [];
    this.tankGravityUntil = -999;
    this.inqRt = createInquisitionRuntime();
    this.snaredUntil = -999;
    const lostPrincessBoonSeed = ds.pendingDefeatSeed ?? null;
    this.enemies = this.enemies.filter(
      (e) => !e.crossBorderSquad && !e.secretServiceAgent && !e.airforceTrooper,
    );
    resetAirshipRuntime(this.airshipRt);
    this.airshipZoom = 1;
    resetSecretServiceCombatOnPlaneChange(this.secretService);
    this.town?.setSecretServiceVisualState(null, null);
    if (ds.townAssassinReset && this.town) {
      if (this.town.wanted.level > 0) {
        setTownChaosWantedLevel(this.town.wanted, 0, this.x, this.clock, save);
        this.townSwordDrawnSec = 0;
      }
      const slain = this.town.handleWestAssassinDefeat(save);
      this.x = slain.x;
      this.y = slain.y;
      this.facing = -1;
      this.hp = this.maxHp;
      this.energy = 100;
      this.vx = 0;
      this.vy = 0;
      this.onGround = true;
      this.groundIndex = -1;
      this.safe = { x: slain.x, y: slain.y };
      this.clearTransientCombat();
      this.chilledUntil = -999;
      this.snaredUntil = -999;
      this.frozenUntil = -999;
      this.applyOutlandBounds(true);
      persist();
      syncBgm(0);
      toast(slain.message);
      render();
      return;
    }
    if (isInTown(this.x) && this.town) {
      const isCrossBorderCause =
        ds.cause === "elf-crossborder" ||
        ds.cause === "airforce-trooper" ||
        ds.cause === "airforce-mana-barrage";
      if (isCrossBorderCause && this.town.wanted.level > 0) {
        setTownChaosWantedLevel(this.town.wanted, 0, this.x, this.clock, save);
        this.townSwordDrawnSec = 0;
      }
      const townDefeat = this.town.handleDefeat(save);
      if (this.town.wanted.level > 0) {
        setTownChaosWantedLevel(this.town.wanted, 0, this.x, this.clock, save);
        this.townSwordDrawnSec = 0;
      }
      save.town = {
        ...(save.town ?? defaultTownOocSave()),
        plane: this.town.plane,
      };
      this.x = townDefeat.x;
      this.y = townDefeat.y;
      this.applyOutlandBounds(true);
      this.hp = this.maxHp;
      this.energy = 100;
      this.safe = { x: this.x, y: this.y };
      this.vx = 0;
      this.vy = 0;
      this.onGround = true;
      this.groundIndex = -1;
      this.chilledUntil = -999;
      this.snaredUntil = -999;
      this.frozenUntil = -999;
      ensureChaosSave(save).consecutiveDeaths += 1;
      persist();
      syncBgm(0);
      toast(
        ds.cause === "secret-service"
          ? "在精灵王庭特勤的暗杀后被街坊抬回铁门外醒来——不想再遭易容刺杀，就去垂星界关向塞蕾娜道歉吧！"
          : isCrossBorderCause
            ? "跨界通缉已随主角阵亡销案！星露领空军与镇口铁门暂时恢复宁静。"
            : townDefeat.bailPaid > 0
              ? `不敌西维守军，被押出铁门并缴付保释金 ${townDefeat.bailPaid} 珠币（保留全部旅途进度）。`
              : "在镇口卫兵戒备下被礼送出生锈铁门，未受额外财物损失。",
      );
      if (maybeTriggerWheelchairPopup(this.chaosPm, save)) {
        this.clearInput();
      }
      render();
      return;
    }
    if (this.town && this.town.wanted.level > 0) {
      setTownChaosWantedLevel(this.town.wanted, 0, this.x, this.clock, save);
      this.townSwordDrawnSec = 0;
    }
    ensureChaosSave(save).consecutiveDeaths += 1;
    const wasInOutlandDeath = isInOutland(this.x);
    if (save.town?.pendingTemper) {
      save.town.pendingTemper = false;
    }
    const fightingMorga =
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase);
    const arena = this.arenaBoss;
    const cp = wasInOutlandDeath
      ? fightingMorga
        ? { x: OUTLAND_BOSS_ARENA.right - 80, y: OUTLAND_B2_Y }
        : this.y >= 1520
          ? { x: 44820, y: OUTLAND_B2_Y }
          : OUTLAND_ENTRY
      : arena
        ? { x: arena.arena.left + 80, y: arena.arena.y }
        : (save.checkpointAt ??
          (save.checkpoint
            ? stones[save.checkpoint - 1]
            : { x: 130, y: GROUND_Y }));
    if (arena) this.spawnBosses();
    else {
      this.activeRematch = undefined;
      this.spawnBosses();
    }
    this.x =
      cp.x -
      (wasInOutlandDeath || arena || save.checkpointAt ? 0 : 65);
    this.y = cp.y;
    if (wasInOutlandDeath) this.applyOutlandBounds(true);
    this.snaredUntil = -999;
    this.snareBreakUntil = -999;
    this.snareStruggleAt = -999;
    this.snareBreakAt = -999;
    this.chilledUntil = -999;
    this.deflectedUntil = -999;
    this.deflectedAt = -999;
    this.stunnedUntil = -999;
    this.stunImmuneUntil = -999;
    this.frozenUntil = -999;
    this.freezeImmuneUntil = -999;
    this.freezeStruggleAt = -999;
    this.freezeBreakAt = -999;
    this.freezeStruggleCount = 0;
    this.hp = this.maxHp;
    this.energy = 100;
    this.safe = { x: this.x, y: this.y };
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.5;
    toast(
      ds.cause === "elenora-overtier"
        ? "你从纯白超位核爆中醒回石碑……策划：就问你惊不惊喜！"
        : ds.cause.startsWith("inq-")
          ? "⚖ 重生回石碑——大审判官提醒：死亡并不能免除你的罪状、坦克贷款与司法欠款！"
          : ds.cause === "elf-crossborder"
            ? "跨界通缉已随阵亡解除，精灵军团满意地收剑撤离庭院。"
            : "石碑留住了你的微光。玻璃珠与旅程进度已保留。",
    );
    if (lostPrincessBoonSeed !== null) {
      offerBoon(lostPrincessBoonSeed);
      return;
    }
    if (maybeTriggerWheelchairPopup(this.chaosPm, save)) {
      this.clearInput();
      render();
      return;
    }
    persist();
    syncBgm(0);
    render();
  }
  getChaosCombatModifiers(now = this.clock) {
    const base = computeChaosCombatModifiers({
      save,
      hp: this.hp,
      inTown: isInTown(this.x),
      wantedLevel: (this.town?.wanted.level ?? 0) as TownWantedOocLevel,
      loanActive: this.chaosPm.loan.active,
      mutator: isInTown(this.x) ? INACTIVE_MUTATOR : this.activeMutator,
      boons: this.stats,
      frenzyActive: now < this.frenzyUntil,
      drunkActive: now < this.drunkUntil,
    });
    if (now < this.labRt.forgedSwordUntil || now < this.labRt.statsConsoleUntil) {
      return {
        ...base,
        damageMultiplier: Math.round(base.damageMultiplier * 2 * 100) / 100,
      };
    }
    return base;
  }
  private elevatorCooldownUntil = -999;
  private drops: CombatDrop[] = [];
  private brokenProps = new Set<string>();
  private projSerial = 0;
  private activeRematch?: BossId;
  princess: ElvenPrincessOoc | null = null;
  private princessArt?: PrincessArt;
  private princessTrail = 100;
  private princessTriggered = new Set<string>();
  private princessDefeatOfferAt = -999;
  private encounterMetrics?: {
    id: string;
    startedAt: number;
    hits: number;
    parries: number;
    maxStreak: number;
  };
  princessTrailPct(): number {
    if (!this.princess) return 100;
    const pct = Math.max(
      0,
      Math.min(100, (this.princess.hp / this.princess.maxHp) * 100),
    );
    return Math.max(pct, this.princessTrail);
  }
  bossTrailPct(b: DewGuardianOoc): number {
    const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
    return Math.max(pct, this.bossTrail.get(String(b.id)) ?? pct);
  }
  clearTransientCombat() {
    this.projectiles = [];
    this.groundWaves = [];
    this.venomPools = [];
    this.thunderBolts = [];
    this.lotusMines = [];
    this.knightSnares = [];
    this.elfHazards = [];
    this.witchHazards = [];
    this.frostPillars = [];
    this.chimeBells = [];
    this.chimeUpdrafts = [];
    this.chimePulses = [];
    this.prismMirrors = [];
    this.prismBeams = [];
    this.abyssPrisms = [];
    this.assassinHurtAt = -999;
    this.assassinShadowStrikeUntil = -999;
    this.snaredUntil = -999;
    this.snareBreakUntil = -999;
    this.snareStruggleAt = -999;
    this.snareBreakAt = -999;
    this.chilledUntil = -999;
    this.deflectedUntil = -999;
    this.deflectedAt = -999;
    this.stunnedUntil = -999;
    this.stunImmuneUntil = -999;
    this.frozenUntil = -999;
    this.freezeImmuneUntil = -999;
    this.freezeStruggleAt = -999;
    this.freezeBreakAt = -999;
    this.freezeStruggleCount = 0;
    this.statusPreview = undefined;
    this.drops = [];
    this.royalCavalry = [];
    this.tankShells = [];
    this.tankFx = [];
    this.tankRt.mounted = false;
    this.tankRt.canOpener.phase = "idle";
    this.princess = null;
    this.princessArt?.hide();
    this.princessDefeatOfferAt = -999;
    princessChoice = null;
    pendingPrincessBoonSeed = null;
  }
  private purgeMirageClones() {
    this.enemies = this.enemies.filter((e) => !e.mirageOf);
    this.creatures?.prune(new Set(this.enemies.map((e) => e.id)));
  }
  private floats: {
    text: Phaser.GameObjects.Text;
    born: number;
    x: number;
    y: number;
  }[] = [];
  get stats() {
    return computeChaosBoonStats(save.boons, {
      beads: save.beads.length,
      prisms: save.lenses.length,
      seals: save.trials.filter((t) => t.startsWith("seal-")).length,
    });
  }
  get maxHp() {
    return (
      this.stats.maxHp +
      (save.outlandSeal ? 1 : 0) +
      (hasSiviStarSignetParody(save) ? 1 : 0)
    );
  }
  get encounterStatus() {
    const a = this.lockedEncounter;
    if (!a) return undefined;
    const wave = this.secondWave.has(a.id) ? 2 : 1;
    const remaining = this.enemies.filter(
      (e) => e.arena === a.id && !e.dormant && e.hp > 0,
    ).length;
    return { wave, remaining };
  }
  spawnFloatText(label: string, x: number, y: number, color = "#fff2c2") {
    if (!this.add) return;
    const text = this.add
      .text(x, y, label, {
        fontFamily: "Microsoft YaHei",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#102826",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setResolution(pixelRatio())
      .setDepth(12);
    this.floats.push({ text, born: performance.now(), x, y });
  }
  clearFloats() {
    for (const f of this.floats) f.text.destroy();
    this.floats = [];
  }
  warpToRoom(roomIndex: number) {
    const r = rooms[roomIndex];
    if (!r) return;
    resetFightChaosFlags(this.chaosPm);
    this.chaosPm.popup = null;
    this.activeRematch = undefined;
    this.lockedEncounter = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    if (this.town) {
      this.town.plane = "exterior";
      resetWestAssassin(this.town.westAssassin, this.clock, 0);
    }
    if (save.town) save.town.plane = "exterior";
    this.spawnBosses();
    this.x = r.x + 140;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = roomIndex;
    this.roomBannerIndex = roomIndex;
    this.roomBannerAt = this.clock;
    // Out-of-combat fast travel acts as a full rest, matching monument recovery.
    this.hp = this.maxHp;
    this.energy = 100;
    this.applyOutlandBounds(true);
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    persist();
    syncBgm(0);
    sfx.play("boon");
    toast(`已传送至 · ${r.name}（生命与光能已整备）`);
  }
  rematchPrincess(
    encounterId?: string,
    preservedBoonSeed: number | null = null,
  ) {
    const a =
      (encounterId
        ? allEncounters.find((e) => e.id === encounterId)
        : undefined) ??
      encounters.find((e) =>
        e.wave2.some((w) => w.elite?.startsWith("elf-")),
      ) ??
      encounters[encounters.length - 1];
    const bounds = encounterBounds(a);
    this.activeRematch = undefined;
    this.lockedEncounter = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.spawnBosses();
    this.x = bounds.left + 120;
    this.y = a.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = a.room;
    this.roomBannerIndex = a.room;
    this.roomBannerAt = this.clock;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    this.spawnPrincess(a.id, bounds, false, preservedBoonSeed);
    syncBgm(0);
    toast("晨星王女应约降临 · 准备迎战！");
  }
  spawnPrincess(
    encounterId: string,
    arena: { left: number; right: number },
    startInDialog: boolean,
    boonSeed: number | null,
  ) {
    this.previewPrincessPose = undefined;
    this.hp = this.maxHp;
    this.energy = 100;
    this.chilledUntil = -999;
    this.snaredUntil = -999;
    this.deflectedUntil = -999;
    this.deflectedAt = -999;
    this.stunnedUntil = -999;
    this.stunImmuneUntil = -999;
    this.frozenUntil = -999;
    this.freezeImmuneUntil = -999;
    this.freezeStruggleAt = -999;
    this.freezeBreakAt = -999;
    this.freezeStruggleCount = 0;
    this.frostPillars = [];
    this.chimeBells = [];
    this.chimeUpdrafts = [];
    this.chimePulses = [];
    this.prismMirrors = [];
    this.prismBeams = [];
    this.invulnUntil = this.clock + 1.2;
    this.princessTrail = 100;
    this.princessDefeatOfferAt = -999;
    const spawnX = Math.max(
      arena.left + 140,
      Math.min(arena.right - 140, this.x + 210),
    );
    this.princess = createChaosOocPrincess({
      id: `princess-${encounterId}`,
      encounterId,
      x: spawnX,
      y: GROUND_Y,
      arena,
      difficulty: save.difficulty,
      clock: this.clock,
      startInDialog,
    });
    this.princess.chaosOverdrive = true;
    this.princess.facing = this.x <= this.princess.x ? -1 : 1;
    this.princessArt ??= new PrincessArt(this);
    this.effects.burst(
      this.princess.x,
      this.princess.y - 60,
      this.clock,
      "awaken",
      reduced,
    );
    sfx.play("princessIntro");
    if (startInDialog) {
      pendingPrincessBoonSeed = boonSeed;
      princessChoice = {
        title: "晨星王女 · 艾蕾诺亚",
        subtitle: "ELVEN SOVEREIGN",
        dialogue:
          "「区区晨露剑士，倒也能击溃我麾下的半个仪仗军团。莫说本宫以大欺小——趁你伤疲已尽数复原，向星冠致歉退下，还是敢挥剑挑衅本宫？」",
        restored: true,
      };
      this.clearInput();
      syncBgm(0);
      render();
    } else {
      princessChoice = null;
      pendingPrincessBoonSeed = boonSeed;
      syncBgm(0);
      render();
    }
  }
  resolvePrincessChoice(choice: "apologize" | "provoke") {
    const p = this.princess;
    princessChoice = null;
    this.clearInput();
    if (choice === "apologize") {
      this.princess = null;
      this.princessArt?.hide();
      const entry =
        "晨星王女 · 艾蕾诺亚：你敛剑致礼退避，王女冷哼离去，高庭恢复宁静。";
      if (!save.logs.includes(entry)) save.logs.push(entry);
      persist();
      sfx.play("ui", 520);
      syncBgm(0);
      toast("王女冷哼离去，晨露庭院重归平静。");
      const seed = pendingPrincessBoonSeed;
      pendingPrincessBoonSeed = null;
      if (seed !== null) offerBoon(seed);
      else render();
      return;
    }
    if (p) {
      startPrincessDuel(p, this.clock);
      this.safe = { x: p.arena.left + 80, y: GROUND_Y };
    }
    sfx.play("bossRoar");
    syncBgm(0);
    toast("晨星王女拔剑迎战！重击/T 可打断双重咏唱 · 右键招架突袭");
    render();
  }
  rematchBoss(bossId: BossId) {
    const profile = BOSSES[bossId];
    if (!profile) return;
    this.activeRematch = bossId;
    this.lockedEncounter = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.spawnBosses();
    this.x = profile.left + 80;
    this.y = profile.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.airJumps = this.stats.maxAirJumps;
    this.safe = { x: this.x, y: this.y };
    this.lastRoom = profile.room;
    this.roomBannerIndex = profile.room;
    this.roomBannerAt = this.clock;
    this.hp = this.maxHp;
    this.energy = 100;
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.5;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.hitPause = 0;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    syncBgm(0);
    sfx.play("boon");
    toast(`再战「${profile.name}」· 胜负结果不会覆盖已获进度`);
  }
  /** The camera jolts in toward the hero. */
  punch(power: number) {
    if (reduced) return;
    this.punchAt = this.clock;
    this.punchPower = power;
  }
  private bindInputAt = -999;
  /** Thrown by a blast: velocity held until the time given. */
  private shoveVx = 0;
  private shoveUntil = -999;
  /** When a blow was last turned aside. */
  parryAt = -999;
  /** A blow landed inside the parry window: nothing is lost, and the hero
   *  is free to answer at once. */
  private parried(fastChain = false) {
    const now = this.clock,
      x = this.x + this.facing * 26,
      y = this.y - 34;
    const stats = this.stats;
    const hasContractShard = save.town?.assassinContractShard === true;
    this.skills.cancel();
    this.parryAt = fastChain ? -999 : now;
    this.strikeAt = now;
    this.airJumps = stats.maxAirJumps;
    this.riposteUntil = now + stats.riposteWindow;
    recordTelemetryAction(save, telemetryBuf, "parrySuccesses", 1);
    if (hasContractShard) {
      this.assassinShadowStrikeUntil = now + 5.0;
    }
    if (this.encounterMetrics) this.encounterMetrics.parries++;
    if (stats.dashResetOnKillOrParry) {
      this.dashAt = -999;
      this.speedBoostUntil = now + 0.4;
    }
    this.energy = Math.min(
      100,
      this.energy +
        PARRY_ENERGY +
        stats.riposteParryEnergy +
        (stats.synergyMirrorVolley ? 15 : 0) +
        (hasContractShard ? 6 : 0),
    );
    if (stats.synergyMirrorVolley) {
      for (const dir of [-1, 1]) {
        this.projectiles.push({
          id: `proj-${++this.projSerial}`,
          x: this.x + dir * 18,
          y: this.y - 36,
          vx: dir * 460,
          vy: -30,
          radius: 9,
          born: now,
          life: 2.2,
          reflected: true,
          homing: true,
          damage: 2 + stats.reflectBonusDamage,
          color: 0xfff0b2,
        });
      }
    }
    this.effects.burst(x, y, now, "hit", reduced, this.facing);
    this.skillArt.impact(x, y, now, this.facing, 1);
    this.skillArt.parryBurst(x, y, now, this.facing);
    this.skillArt.wave(x, y, now, 1, false);
    if (stats.chaosCoinParry && !fastChain) {
      chaosGrantBeadCoins(save, 2);
      this.pulseWaveDamage(x, y, 165, now);
      this.spawnFloatText("◈ 弹反爆币 +2!", x, y - 62, "#ffe680");
    }
    if (!fastChain) {
      this.spawnFloatText("弹反!", x, y - 34, "#fff2b2");
    }
    sfx.play("parry");
    if (reduced) return;
    if (fastChain) {
      this.hitPause = Math.max(this.hitPause, 0.024);
      if (preferences.shake) this.cameras.main.shake(60, 0.004);
      return;
    }
    this.hitPause = Math.max(this.hitPause, PARRY.feel.hitstop);
    this.slowLeft = Math.max(this.slowLeft, 0.2);
    this.skillArt.flash(now, 1);
    this.punch(0.08);
    if (preferences.shake) this.cameras.main.shake(120, PARRY.feel.shake);
  }
  skillArt!: SkillArt;
  skillSpentAt = -999;
  training = true;
  trainingHits = new Set<SkillId>();
  get riposteActive() {
    return this.clock < this.riposteUntil;
  }
  get snared() {
    return this.clock < this.snaredUntil;
  }
  get snareRemaining() {
    return Math.max(0, this.snaredUntil - this.clock);
  }
  get chilled() {
    return this.clock < this.chilledUntil;
  }
  get chillRemaining() {
    return Math.max(0, this.chilledUntil - this.clock);
  }
  get frozen() {
    return this.clock < this.frozenUntil;
  }
  get frozenRemaining() {
    return Math.max(0, this.frozenUntil - this.clock);
  }
  get stunned() {
    return this.clock < this.stunnedUntil;
  }
  get stunRemaining() {
    return Math.max(0, this.stunnedUntil - this.clock);
  }
  get parryGuardAge() {
    return this.skills.active?.skill === "parry"
      ? this.skills.active.age
      : undefined;
  }
  get parryWindow() {
    return this.town && isWestAssassinActive(this.town.westAssassin)
      ? WEST_ASSASSIN_PARRY_WINDOW *
          (this.frameMetrics.parryWindowSec / PARRY_WINDOW)
      : this.frameMetrics.parryWindowSec;
  }
  get streakActive() {
    return (
      this.killStreak >= 3 &&
      this.clock - this.lastKillAt < this.stats.streakDuration
    );
  }
  /** The move being performed: a sword attack or a skill. */
  get movePose() {
    return this.skills.pose;
  }
  /** Set only while a sword-dance skill plays. */
  get skillPose(): SkillPose | undefined {
    const pose = this.skills.pose;
    return pose && isSkill(pose.id) ? (pose as SkillPose) : undefined;
  }
  skillCostScaleNow(now = this.clock) {
    if (isComboMacroActive(this.labRt, now)) return 0;
    const stats = this.stats;
    return (
      stats.skillCostScale *
      (stats.synergyBlinkWaltz && now < this.postDashUntil ? 0.5 : 1) *
      (hasTownChaosItem(save, "sivi-pommel") ? 0.9 : 1) *
      (isInTown(this.x) ? 1 : this.activeMutator.skillCostMult)
    );
  }
  skillInput() {
    // A move faces the held direction, so a chained combo can turn around.
    const held = this.keys
      ? Number(this.down("D") || this.down("RIGHT")) -
        Number(this.down("A") || this.down("LEFT"))
      : 0;
    const costScale = this.skillCostScaleNow();
    return {
      energy: costScale <= 0 ? 999 : this.energy / costScale,
      grounded: this.onGround,
      facing: held || this.facing,
      blocked: this.doll.state.active,
    };
  }
  finishBoss(b: DewGuardianOoc, bySword = false) {
    if (
      b.bossId === "final" &&
      b.hp <= 0 &&
      maybeTriggerFinalFakeDeath(b, this.finalFakeDeath, this.clock)
    ) {
      sfx.play("victory");
      this.effects.burst(b.x, b.y - 40, this.clock, "awaken", reduced);
      render();
      return;
    }
    const group = this.bosses.filter((x) => x.bossId === b.bossId);
    if (group.some((x) => x.hp > 0)) return;
    recordBestiary(save, `boss:${b.bossId}`);
    if (save.clearedBosses.includes(b.bossId)) {
      if (this.activeRematch === b.bossId) this.activeRematch = undefined;
      this.hp = this.maxHp;
      this.energy = 100;
      this.effects.burst(b.x, b.y - 40, this.clock, "awaken", reduced);
      sfx.play("victory");
      this.completeGhostArenaRun("guardian", this.clock);
      persist();
      syncBgm(0);
      toast(`${BOSSES[b.bossId].name}再次被击败！`);
      this.queueBossIntelPopup(b.bossId, BOSSES[b.bossId].name);
      if (!this.openPendingBossIntelModal()) render();
      return;
    }
    save.clearedBosses.push(b.bossId);
    collect(save, `boss-${b.bossId}`);
    recordTelemetryBossKill(save, telemetryBuf, "guardian");
    this.completeGhostArenaRun("guardian", this.clock);
    void this.runEdgeSealCheck(b.bossId);
    void flushTelemetryNow({ force: true });
    ensureChaosSave(save).consecutiveDeaths = 0;
    const loanCleared = clearDewLoanOnVictory(this.chaosPm);
    const profile = BOSSES[b.bossId];
    save.logs.push(
      bySword
        ? `${profile.name}：剑锋击碎了守关的壳，庭院重新听见了晨光。`
        : `${profile.name}：冠冕认出了你的灯，战斗庭院安静下来。`,
    );
    save.checkpointAt = { x: profile.right + 80, y: profile.y };
    this.hp = this.maxHp;
    this.energy = 100;
    this.safe = { ...save.checkpointAt };
    this.effects.burst(b.x, b.y - 40, this.clock, "awaken", reduced);
    sfx.play("victory");
    if (!reduced) {
      this.slowLeft = Math.max(this.slowLeft, 0.7);
      this.skillArt.flash(this.clock, 1);
      this.punch(0.09);
      if (preferences.shake) this.cameras.main.shake(500, 0.012);
    }
    toast(
      loanCleared.forgiven && loanCleared.toast
        ? `${profile.name}已倒下 · ${loanCleared.toast}`
        : `${profile.name}已倒下 · 生命与光能恢复 · 下一道门开启`,
    );
    if (b.bossId === "final") {
      this.endingAt = performance.now();
      mode = "end";
    }
    const pendingSeed = b.bossId === "final" ? null : b.bossId.length * 13;
    if (pendingSeed !== null) {
      save.pendingBoonSeeds = [...(save.pendingBoonSeeds ?? []), pendingSeed];
    }
    persist();
    syncBgm(0);
    this.queueBossIntelPopup(b.bossId, profile.name);
    if (pendingSeed === null) {
      if (!this.openPendingBossIntelModal()) render();
    } else offerBoon(pendingSeed);
  }
  private applyEliteAuras(now: number) {
    const wardens = this.enemies.filter(
      (e) =>
        (e.elite === "warden" || e.elite === "abyss-forgemaster") &&
        e.hp > 0 &&
        !e.dormant &&
        e.bound <= now,
    );
    const radius = ELITES.warden.auraRadius ?? 420;
    for (const e of this.enemies) {
      if (e.hp <= 0 || e.elite === "warden" || e.elite === "abyss-forgemaster")
        continue;
      const warden = wardens.find(
        (w) =>
          w.id !== e.id &&
          Math.abs(w.x - e.x) <= radius &&
          Math.abs(w.floor - e.floor) < 170,
      );
      if (!warden) {
        if (e.wardedBy && !wardens.some((w) => w.id === e.wardedBy))
          e.wardedBy = e.wardShield = undefined;
        continue;
      }
      if ((e.wardShield ?? 0) <= 0 && now >= (e.wardAt ?? -999) + 4) {
        e.wardShield = 1;
        e.wardedBy = warden.id;
        e.wardAt = now;
      }
    }
  }

  private stepMorga(now: number, dt: number) {
    const m = this.morga;
    if (!m || m.hp <= 0 || m.phase === "defeated") return;
    if (!isInOutland(this.x) || this.y < 1400) return;
    const prevPhase = m.phase;
    const mEvents = stepUnhingedMorgaBoss(
      m,
      { x: this.x, y: this.y },
      dt,
      now,
      (dmg, dir, stagger) => {
        const hitCtx: HitContext = {
          kind: stagger ? "charge" : "ground",
          sourceX: m.x,
          sourceY: m.y,
          direction: dir,
          instance: `morga:${m.phase}:${Math.floor(now * 20)}`,
        };
        const parried = this.damage(false, dir, hitCtx, true, dmg);
        if (parried && parryMorgaBoss(m, now)) {
          this.energy = Math.min(100, this.energy + 18);
          sfx.play("shieldBreak");
          this.effects.burst(m.x, m.y - 72, now, "awaken", reduced);
          this.spawnFloatText("断链破核!", m.x, m.y - 165, "#ffe494");
          toast("精准招架震断莫尔加锁链 · 2.6 秒破核增伤窗口！");
        }
      },
    );
    if (prevPhase !== m.phase) {
      if (m.phase === "intro") {
        sfx.play("bossRoar");
        this.safe = { x: OUTLAND_BOSS_ARENA.right - 90, y: OUTLAND_B2_Y };
        this.hp = this.maxHp;
        this.energy = 100;
        syncBgm(0);
        toast("烬渊铸主 · 莫尔加苏醒！右键招架链锤横扫 · 斩爆暗蚀炉晶破核！");
      } else if (m.phase.endsWith("-warn")) {
        sfx.play("bossWarn", 240);
      } else if (m.phase === "hammer-slam") {
        sfx.play("bossSlam");
        if (!reduced && preferences.shake) this.cameras.main.shake(220, 0.011);
      } else if (m.phase === "chain-sweep") {
        sfx.play("heavySlash");
      }
    }
    for (const ev of mEvents) {
      if (ev.kind === "hammer-wave") {
        this.groundWaves.push({
          id: `mwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 390,
          radius: 34,
          height: 48,
          born: now,
          life: 1.45,
          color: 0xff6b54,
        });
      } else if (ev.kind === "furnace-pillars") {
        for (const tx of ev.targets) {
          this.witchHazards.push({
            id: `mpillar-${++this.projSerial}`,
            kind: "witch-explosion",
            sourceId: m.id,
            x: tx,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + 0.16,
            end: now + 0.56,
            hit: false,
          });
        }
        sfx.play("explode");
      } else if (ev.kind === "spawn-crystal") {
        spawnAbyssPrism(this.abyssPrisms, {
          x: ev.x,
          y: ev.y,
          clock: now,
          source: "morga",
          ownerId: m.id,
        });
        this.effects.burst(ev.x, ev.y - 54, now, "collect", reduced);
      } else if (ev.kind === "meteor-impact") {
        sfx.play("bossSlam");
        this.effects.burst(ev.x, ev.y - 24, now, "defeat", reduced);
        this.skillArt.wave(ev.x, ev.y, now, 1.15, true);
        if (!reduced && preferences.shake) this.cameras.main.shake(280, 0.014);
      } else if (ev.kind === "phase2") {
        sfx.play("bossRoar");
        this.effects.burst(ev.x, ev.y - 72, now, "awaken", reduced);
        syncBgm(0);
        toast("莫尔加进入「裂隙熔核暴走」！高台躲避光束或斩碎炉晶反噬炉心！");
        if (!reduced && preferences.shake) this.cameras.main.shake(420, 0.013);
      } else if (ev.kind === "beam-reverse") {
        sfx.play("bossWarn", 540);
        this.spawnFloatText("↺ 裂隙光束反折!", m.x, m.y - 135, "#ff789e");
        toast("平衡组加料：莫尔加裂隙光束中途突袭反折！！");
      }
    }
  }

  private stepBosses(now: number, dt: number) {
    if (this.freezePreviewAi) return;
    this.stepMorga(now, dt);
    const twinSync = coordinateTwins(this.bosses, now, this);
    if (twinSync.survivorEnraged) {
      const s = twinSync.survivorEnraged;
      this.effects.burst(s.x, s.y - 60, now, "awaken", reduced);
      this.skillArt.wave(s.x, s.y, now, 1, true);
      sfx.play("bossRoar");
      toast(`${s.name}孤影狂怒 · 招式全面提速`);
      if (!reduced && preferences.shake) this.cameras.main.shake(300, 0.009);
    }
    for (const b of this.bosses) {
      if (b.bossId === "final") {
        const fakeStep = stepFinalFakeDeath(b, this.finalFakeDeath, now);
        if (fakeStep.revived) {
          sfx.play("bossRoar");
          this.effects.burst(b.x, b.y - 45, now, "awaken", reduced);
          this.skillArt.wave(b.x, b.y, now, 1.15, true);
          if (!reduced && preferences.shake)
            this.cameras.main.shake(420, 0.015);
          toast(fakeStep.toast ?? "终幕二阶段复活！");
          render();
        }
      }
      if (b.hp <= 0 || b.phase === "defeated") continue;
      if (b.phase === "sleep" && Math.abs(this.x - b.arena.x) > 1500) continue;
      const prior = b.phase;
      const result = stepUnhingedGuardian(b, now, dt, this);
      if (prior !== b.phase) {
        if (b.phase === "warn") sfx.play("bossWarn", 240);
        if (b.phase === "slam-warn") sfx.play("bossWarn", 380);
        if (b.phase === "leap-warn") sfx.play("bossWarn", 200);
        if (b.phase === "sweep-warn") sfx.play("bossWarn", 290);
        if (b.phase === "leap") sfx.play("jump", 520);
        if (b.phase === "intro") {
          sfx.play("bossRoar");
          if (!reduced) {
            this.punch(0.07);
            if (preferences.shake) this.cameras.main.shake(500, 0.008);
          }
        }
        if (b.phase === "sweep") {
          sfx.play("heavySlash");
          this.skillArt.wave(b.x, b.y, now, 0.9, true);
          if (!reduced && preferences.shake)
            this.cameras.main.shake(120, 0.007);
        }
        if (b.phase === "charge" && !reduced && preferences.shake)
          this.cameras.main.shake(140, 0.004);
        if (b.phase === "slam") {
          const heavy = prior === "leap";
          this.effects.burst(b.x, b.y, now, "land", reduced);
          this.skillArt.wave(b.x, b.y, now, heavy ? 1 : 0.7, true);
          sfx.play("bossSlam");
          if (!reduced && heavy) this.hitPause = Math.max(this.hitPause, 0.05);
          if (!reduced && preferences.shake)
            this.cameras.main.shake(heavy ? 260 : 160, heavy ? 0.013 : 0.007);
        }
        if (b.phase === "recover")
          this.effects.burst(b.x, b.y - 55, now, "collect", reduced);
      }
      if (result.started) {
        this.safe = { x: b.arena.left + 30, y: b.arena.y };
        this.hp = this.maxHp;
        this.energy = 100;
        const story = `${b.name}：守关者从沉睡中醒来。读懂冠冕的预警，在破绽时反击。招架能打断冲锋，藤蔓能撕开防御。`;
        if (!save.logs.includes(story)) save.logs.push(story);
        persist();
        toast(`${b.name}醒来了 · 右键招架 · T 束缚 · Y 重试`);
      }
      if (result.damage && this.damage(false, this.x - b.x, result.impact)) {
        const before = b.phase;
        parryGuardian(b, now, result.impact);
        if (before !== b.phase) {
          this.effects.burst(b.x, b.y - 55, now, "collect", reduced);
          toast("招架！守关者失衡 · 攻击造成双倍伤害");
        }
      }
      if (result.returned) {
        this.effects.burst(b.x, b.y - 55, now, "hit", reduced, b.flinchDir);
        this.skillArt.impact(b.x, b.y - 55, now, b.flinchDir, 1);
        sfx.play("shieldBreak");
        if (
          this.stats.reflectBonusDamage > 0 &&
          b.hp > 0 &&
          !(b.shield && b.shield > 0)
        ) {
          b.hp = Math.max(0, b.hp - this.stats.reflectBonusDamage);
          b.lastDamage += this.stats.reflectBonusDamage;
          this.spawnFloatText(
            `流光折返 +${this.stats.reflectBonusDamage}`,
            b.x,
            b.y - 108,
            "#a6f4e4",
          );
        }
        if (!reduced) this.hitPause = Math.max(this.hitPause, 0.07);
        if (!b.hp) this.finishBoss(b, true);
      }
      if (result.enraged) {
        const away = this.x < b.x ? -1 : 1;
        if (Math.abs(this.x - b.x) < 260 && !this.doll.state.active) {
          this.skills.cancel();
          this.shoveVx = away * 560;
          this.shoveUntil = now + 0.32;
          this.vy = Math.min(this.vy, -260);
          this.onGround = false;
        }
        this.effects.burst(b.x, b.y - 60, now, "awaken", reduced);
        this.skillArt.wave(b.x, b.y, now, 1, true);
        this.skillArt.wave(b.x, b.y - 60, now, 1, false);
        sfx.play("bossRoar");
        toast(`${b.name}进入狂怒 · 招式更快、更密`);
        if (!reduced) {
          this.hitPause = Math.max(this.hitPause, 0.2);
          this.slowLeft = Math.max(this.slowLeft, 0.35);
          this.skillArt.flash(now, 1);
          this.punch(0.09);
          if (preferences.shake) this.cameras.main.shake(420, 0.012);
        }
      }
    }
  }

  private applyHeroFrost(now: number) {
    if (this.frozen) return;
    if (this.chilled && now >= this.freezeImmuneUntil) {
      this.frozenUntil = now + FROST_FREEZE_DURATION;
      this.freezeStruggleCount = 0;
      this.chilledUntil = -999;
      this.skills.cancel();
      this.dashAt = -999;
      this.vx = 0;
      this.effects.burst(this.x, this.y - 28, now, "hit", reduced);
      sfx.play("shieldBreak");
      this.spawnFloatText("❄ 冰封!", this.x, this.y - 84, "#9ef6ff");
      toast("被彻底冰封！连按 空格 / Shift / 攻击 3 次震碎冰壳！");
      render();
    } else {
      this.chilledUntil = Math.max(
        this.chilledUntil,
        now + FROST_CHILL_DURATION,
      );
      this.spawnFloatText("❄ 霜寒 1/2", this.x, this.y - 76, "#7ee8ff");
    }
  }

  private triggerHeroDeflect(enemy: Enemy, now: number) {
    const away = Math.sign(this.x - enemy.x) || -this.facing;
    this.deflectedAt = now;
    this.deflectedUntil = now + 0.34;
    this.skills.cancel();
    this.dashAt = -999;
    this.shoveVx = away * 380;
    this.shoveUntil = now + 0.14;
    this.vx = away * 380;
    this.vy = Math.min(this.vy, -145);
    this.onGround = false;
    this.groundIndex = -1;
    const gx = (this.x + enemy.x) * 0.5;
    const gy = Math.min(this.y, enemy.y) - 34;
    this.effects.burst(gx, gy, now, "hit", reduced, away);
    this.skillArt.impact(gx, gy, now, away, 0.9);
    this.skillArt.parryBurst(gx, gy, now, -away);
    this.spawnFloatText(
      (enemy.witchAegisCharges ?? 0) === 1 ? "护盾裂纹!" : "固有防卫 · 弹刀!",
      enemy.x,
      enemy.y - 84,
      "#e8bdff",
    );
    sfx.play("elfShieldClang");
    sfx.play("parry");
    if (!reduced) {
      this.hitPause = Math.max(this.hitPause, 0.095);
      this.punch(0.06);
      if (preferences.shake) this.cameras.main.shake(95, 0.0055);
    }
  }

  private damageEnemiesInRadius(
    x: number,
    y: number,
    radius: number,
    hits: number,
    push: number,
    now: number,
    excludeId?: string,
  ) {
    for (const e of this.enemies) {
      if (
        e.id === excludeId ||
        e.dormant ||
        e.hp <= 0 ||
        Math.hypot(e.x - x, e.y - 24 - y) > radius
      )
        continue;
      const dir = Math.sign(e.x - x) || this.facing;
      for (let h = 0; h < hits && e.hp > 0; h++) {
        const res = hurtCreature(e, now, dir, h === 0 ? push : 12, true);
        if (res === "blocked" || res === "deflected") break;
      }
      if (
        isRiftWitch(e) &&
        e.witchAegisShatterAt !== undefined &&
        Math.abs(e.witchAegisShatterAt - now) < 0.01
      ) {
        sfx.play("shieldBreak");
        this.effects.burst(e.x, e.y - 36, now, "defeat", reduced);
        this.spawnFloatText("破盾 · 失衡!", e.x, e.y - 84, "#ffd280");
        if (!reduced && preferences.shake) this.cameras.main.shake(140, 0.008);
      }
      this.effects.burst(e.x, e.y - 20, now, "hit", reduced, dir);
      if (e.hp <= 0) this.onEnemyDefeated(e, now);
    }
  }

  private explodeAt(
    x: number,
    y: number,
    radius: number,
    now: number,
    sourceId?: string,
    hurtHero = true,
  ) {
    this.effects.burst(x, y, now, "defeat", reduced);
    this.skillArt.wave(x, y, now, 1.05, false);
    sfx.play("explode");
    if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.008);
    this.damageEnemiesInRadius(x, y, radius, 2, 75, now, sourceId);
    if (hurtHero && Math.hypot(this.x - x, this.y - 28 - y) <= radius * 0.85) {
      this.damage(
        false,
        this.x - x,
        {
          kind: "ground",
          sourceX: x,
          sourceY: y,
          direction: this.x < x ? -1 : 1,
          instance: `explode:${sourceId ?? Math.round(x)}:${Math.round(now * 10)}`,
        },
        false,
      );
    }
  }

  private triggerProp(propId: string, now: number) {
    const p = combatProps.find((item) => item.id === propId);
    if (!p || this.brokenProps.has(propId)) return;
    this.brokenProps.add(propId);
    this.energy = Math.min(100, this.energy + 12);
    grantBrokenPropBonusCoins(save, 2);
    this.spawnFloatText("✧ 爆裂露晶 +2 珠币", p.x, p.y - 72, "#ffe680");
    this.explodeAt(p.x, p.y - 24, p.radius, now, `prop:${propId}`, false);
    for (const b of this.bosses) {
      if (
        b.hp > 0 &&
        !["sleep", "intro", "defeated"].includes(b.phase) &&
        Math.abs(b.x - p.x) <= p.radius + 30
      ) {
        if (hitGuardian(b, now, true)) this.finishBoss(b, false);
      }
    }
    this.drops.push(
      createDrop("sun-orb", p.x, p.y - 20, p.y, now, this.facing),
    );
  }

  private spawnMirageClone(parent: Enemy, now: number) {
    const lo = parent.edgeMin ?? parent.home - 240;
    const hi = parent.edgeMax ?? parent.home + 240;
    const oppSide = parent.x >= this.x ? -1 : 1;
    let cloneX = Phaser.Math.Clamp(this.x + oppSide * 135, lo + 20, hi - 20);
    if (Math.abs(cloneX - this.x) < 70) {
      cloneX = Phaser.Math.Clamp(this.x - oppSide * 145, lo + 20, hi - 20);
    }
    const clone: Enemy = {
      ...parent,
      id: `mirage-${parent.id}-${++this.projSerial}`,
      x: cloneX,
      y: parent.floor,
      home: cloneX,
      hp: 1,
      maxHp: 1,
      elite: "mirage",
      eliteName: "幻影分身",
      mirageOf: parent.id,
      splitDone: true,
      miragePending: false,
      wild: true,
      ambient: false,
      dormant: false,
      phase: "alert",
      phaseAt: now,
      seenAt: now,
      cool: now + 0.35,
      hurtAt: -999,
      diedAt: -999,
      corpse: undefined,
      token: undefined,
      go: undefined,
      wardShield: 0,
      wardedBy: undefined,
    };
    this.enemies.push(clone);
    this.effects.burst(cloneX, parent.y - 24, now, "collect", reduced);
    sfx.play("blink");
    this.spawnFloatText("幻影分裂!", parent.x, parent.y - 68, "#8ae8ff");
  }

  private onEnemyDefeated(e: Enemy, now: number) {
    const stats = this.stats;
    if (!e.mirageOf) {
      recordBestiary(save, creatureKind(e.type));
      if (e.elite) recordBestiary(save, `elite:${e.elite}`);
    }
    this.effects.burst(e.x, e.y - 20, now, "defeat", reduced);
    sfx.play("heavyHit");
    if (creatureKind(e.type) === "spore" && !e.exploded) {
      e.exploded = true;
      this.explodeAt(
        e.x,
        e.y - 24,
        chaosCreatureTuning(e).explosionRadius ?? 138,
        now,
        e.id,
        true,
      );
    }
    // A kill lands with its own beat.
    if (!reduced) {
      this.hitPause = Math.max(this.hitPause, 0.09);
      this.slowLeft = 0.25;
      this.skillArt.wave(e.x, e.y - 20, now, 0.9, false);
    }
    const freshKill = now - this.lastKillAt >= stats.streakDuration;
    this.killStreak = freshKill ? 1 : this.killStreak + 1;
    this.lastKillAt = now;
    recordTelemetryStreak(save, this.killStreak, 0);
    if (e.crossBorderSquad && this.town && this.town.wanted.level === 4) {
      const upEv = escalateToCrossBorder(this.town.wanted, 5, this.x, now, save);
      if (upEv.length > 0) this.applyTownCombatEvents(upEv);
    } else if (e.airforceTrooper && this.town && this.town.wanted.level === 4) {
      const airBonus = getActiveMutatorMods().airforceBonusCoins;
      if (airBonus > 0) {
        chaosGrantBeadCoins(save, airBonus);
        this.spawnFloatText(`🛸 宵禁赏金 +${airBonus}珠`, e.x, e.y - 68, "#ffe28a");
      }
      const leftTroopers = this.enemies.filter(
        (u) => u.airforceTrooper && u.hp > 0,
      ).length;
      if (leftTroopers === 0) {
        const upEv = escalateToCrossBorder(
          this.town.wanted,
          5,
          this.x,
          now,
          save,
        );
        if (upEv.length > 0) this.applyTownCombatEvents(upEv);
      }
    }
    if (e.secretServiceAgent) {
      const ssRes = resolveSecretServiceDefeated(this.secretService, now, save);
      const ssOverlay = buildSecretServiceArtOverlay(this.secretService, now);
      this.town?.setSecretServiceVisualState(null, ssOverlay);
      sfx.play("victory");
      this.spawnFloatText(
        `+${ssRes.coins} 特勤经费珠币`,
        e.x,
        e.y - 76,
        "#ffe488",
      );
      toast(
        `✦ 击退精灵王庭特勤！（+${ssRes.coins} 珠币）『${ssRes.npcName ?? "镇民"}』：${ssRes.returnLine}`,
      );
      persist();
      render();
    }
    if (this.encounterMetrics) {
      this.encounterMetrics.maxStreak = Math.max(
        this.encounterMetrics.maxStreak,
        this.killStreak,
      );
    }
    if (freshKill) this.streakToasted = 0;
    if (stats.dashResetOnKillOrParry) {
      this.dashAt = -999;
      this.speedBoostUntil = now + 0.4;
    }
    const elite = !e.mirageOf && e.elite ? ELITES[e.elite] : undefined;
    if (elite) {
      this.energy = Math.min(100, this.energy + elite.dropEnergy);
      if (elite.dropBead && collect(save, `elite-${e.id}`)) persist();
      if (e.elite === "warden")
        for (const other of this.enemies)
          if (other.wardedBy === e.id) {
            other.wardShield = 0;
            other.wardedBy = undefined;
            other.cool = Math.max(other.cool, now + 0.9);
          }
      if (e.elite === "venom") {
        this.venomPools.push({
          id: `venom-${++this.projSerial}`,
          x: e.x,
          y: e.floor,
          radius: 72,
          born: now,
          until: now + 4,
          lastTick: -999,
        });
      }
      if (e.elite === "mirage") {
        for (const other of this.enemies) {
          if (other.mirageOf === e.id && other.hp > 0) {
            other.hp = 0;
            other.diedAt = now;
          }
        }
      }
      if (
        e.elite === "venom" ||
        e.elite === "mirage" ||
        e.elite === "warden" ||
        e.elite === "thunder"
      ) {
        this.drops.push(
          createDrop(
            e.elite === "venom" || this.hp < this.maxHp
              ? "dew-heart"
              : "sun-orb",
            e.x,
            e.y - 20,
            e.floor,
            now,
            e.hitDirection ?? 1,
          ),
        );
      } else if (e.elite === "gale") {
        this.drops.push(
          createDrop(
            "sun-orb",
            e.x,
            e.y - 20,
            e.floor,
            now,
            e.hitDirection ?? 1,
          ),
        );
      }
      toast(`${e.eliteName ?? "精英"}击破 · 光能 +${elite.dropEnergy}`);
    } else if (creatureKind(e.type) === "crusher") {
      this.drops.push(
        createDrop(
          this.hp < this.maxHp ? "dew-heart" : "sun-orb",
          e.x,
          e.y - 20,
          e.floor,
          now,
          e.hitDirection ?? 1,
        ),
      );
    } else if (this.killStreak % 4 === 0) {
      this.drops.push(
        createDrop("sun-orb", e.x, e.y - 20, e.floor, now, e.hitDirection ?? 1),
      );
    }
    if (
      stats.sporeExplosionRadius > 0 &&
      !e.mirageOf &&
      (!stats.synergyPetalStorm || this.killStreak >= 4 || e.hp <= 0)
    ) {
      this.skillArt.wave(e.x, e.y - 24, now, 0.85, false);
      this.damageEnemiesInRadius(
        e.x,
        e.y - 24,
        stats.sporeExplosionRadius,
        1,
        35,
        now,
        e.id,
      );
    }
    if (
      stats.healOnEliteOrStreak &&
      (elite || this.killStreak % 5 === 0) &&
      this.hp < this.maxHp
    ) {
      this.hp = Math.min(this.maxHp, this.hp + 1);
      this.spawnFloatText("+1 ♥", this.x, this.y - 72, "#9ef5c8");
      sfx.play("heal");
    }
    if (e.wild) {
      // Ambient foes feed the fight, never the collection list.
      this.energy = Math.min(100, this.energy + 6);
      if (e.ambient) e.respawnAt = now + 40;
    } else if (collect(save, e.id)) persist();
    if (this.killStreak >= 3 && this.killStreak > this.streakToasted) {
      this.streakToasted = this.killStreak;
      toast(`连斩 ×${this.killStreak} · 移速与回能提升`);
    }
  }

  private pulseWaveDamage(x: number, y: number, radius: number, now: number) {
    this.skillArt.wave(x, y - 20, now, 1, false);
    if (
      isInTown(this.x) &&
      this.town?.plane === "exterior" &&
      Math.hypot(x - -4230, y - TOWN_CLOCK_BELFRY_Y) <= Math.max(135, radius + 45)
    ) {
      const dist = Math.hypot(x - -4230, y - TOWN_CLOCK_BELFRY_Y);
      if (
        this.town.tryStrikeBell(
          dist <= 135 ? x : -4230,
          dist <= 135 ? y : TOWN_CLOCK_BELFRY_Y,
          save,
        )
      ) {
        sfx.play("bellToll");
        this.effects.burst(-4230, 505, now, "awaken", reduced);
        toast("「咚——！」望风钟楼大铜钟鸣响，音波震荡全镇。");
        persist();
      }
    }
    for (const e of this.enemies) {
      if (
        e.dormant ||
        e.hp <= 0 ||
        Math.abs(e.x - x) > radius ||
        Math.abs(e.y - y) > 130
      )
        continue;
      const dir = Math.sign(e.x - x) || this.facing;
      const res = hurtCreature(e, now, dir, 55, true);
      if (res !== "blocked") {
        this.effects.burst(e.x, e.y - 20, now, "hit", reduced, dir);
        if (e.hp <= 0) this.onEnemyDefeated(e, now);
      }
    }
    for (const b of this.bosses) {
      if (
        b.hp <= 0 ||
        ["sleep", "intro", "defeated"].includes(b.phase) ||
        Math.abs(b.x - x) > radius + 30 ||
        Math.abs(b.y - y) > 130
      )
        continue;
      if (hitGuardian(b, now, true)) {
        this.effects.burst(b.x, b.y - 45, now, "hit", reduced, this.facing);
        this.finishBoss(b, false);
      }
    }
    if (
      this.princess &&
      this.princess.hp > 0 &&
      !["dialog", "defeated", "awaken", "blink"].includes(
        this.princess.phase,
      ) &&
      Math.abs(this.princess.x - x) <= radius + 34 &&
      Math.abs(this.princess.y - this.princess.lift - y) <= 135
    ) {
      const p = this.princess;
      const dir = Math.sign(p.x - x) || this.facing;
      const res = hitElvenPrincess(p, 2, dir, now, { heavy: true });
      this.handlePrincessEvents(p, res.events, now);
      if (res.dealt > 0 || res.shieldBroken || res.chantInterrupted) {
        this.effects.burst(p.x, p.y - p.lift - 45, now, "hit", reduced, dir);
      }
      if (res.defeated) this.onPrincessDefeated(p, now);
    }
  }

  resolveSkillHit(hit: SkillHit<MoveId>) {
    const now = this.clock,
      stats = this.stats,
      move = MOVES[hit.skill],
      feel = move.feel,
      attack = move.kind === "attack",
      cMod = this.getChaosCombatModifiers(now),
      reachPad =
        (!isInTown(this.x) && this.activeMutator.reachMult > 1
          ? Math.round(hit.reach * (this.activeMutator.reachMult - 1))
          : 0) + (now < this.labRt.forgedSwordUntil ? 62 : 0),
      isChaosCrit = cMod.damageMultiplier > 1 || cMod.lowHpBerserk || cMod.frenzyActive;
    let landed = 0,
      heavy = false,
      riposteUsed = false,
      shardApplied = false;
    const riposteWave =
      now - this.riposteSwingAt < 0.25 && this.riposteSwingId
        ? this.projectiles.find((p) => p.id === this.riposteSwingId)
        : undefined;
    const riposteReady =
      now < this.riposteUntil || now - this.riposteSwingAt < 0.25;
    const temperBonus = !isInTown(this.x) && save.town?.pendingTemper ? 1 : 0;
    const shardBonus = now < this.assassinShadowStrikeUntil ? 1 : 0;
    const heavyBonus =
      hit.skill === "slash3" || hit.skill === "rise2"
        ? stats.heavyBonusDamage
        : 0;
    const streakBreak =
      stats.streakArmorBreak &&
      this.killStreak >= 6 &&
      now - this.lastKillAt < stats.streakDuration;
    const aerialBonus = !this.onGround ? stats.aerialBonusDamage : 0;
    // The through-cut hits everything between where the hero vanished and
    // where they stand now.
    const path = hit.skill === "branch2";
    const pogo = hit.skill === "pogo";
    const from = Math.min(this.blinkFrom.x, this.x) - 45 - reachPad,
      to = Math.max(this.blinkFrom.x, this.x) + 45 + reachPad;
    let bodies = 0;
    const inRange = (x: number, y: number, boss = false) =>
      path
        ? x > from - (boss ? 30 : 0) &&
          x < to + (boss ? 30 : 0) &&
          Math.abs(y - this.y) < hit.height
        : pogo
          ? Math.abs(x - this.x) < hit.reach + reachPad + (boss ? 36 : 12) &&
            y >= this.y - 36 &&
            y <= this.y + hit.height + (boss ? 30 : 12)
          : skillContains(hit, this, {
              id: "query",
              x,
              y,
              padding: (boss ? (attack ? 30 : 25) : 0) + reachPad,
            });
    const spark = (x: number, y: number) => {
      this.effects.burst(x, y, now, "hit", reduced, hit.facing);
      this.skillArt.impact(x, y, now, hit.facing, feel.spark);
    };
    for (const b of this.bosses) {
      if (b.hp <= 0) continue;
      if (
        inRange(b.x, b.y, true) &&
        (attack || !["sleep", "intro", "defeated"].includes(b.phase)) &&
        this.skills.claim(hit, `boss:${b.id}`) &&
        hitGuardian(b, now, !attack)
      ) {
        spark(b.x, b.y - 45);
        if (b.lastDamage > 0) {
          let extra = 0;
          const bossWaveId = `boss:${b.id}`;
          if (
            riposteReady &&
            !riposteUsed &&
            !riposteWave?.hitIds?.includes(bossWaveId)
          ) {
            extra += stats.riposteBonus;
            riposteUsed = true;
            riposteWave?.hitIds?.push(bossWaveId);
            this.spawnFloatText(
              `反击 +${stats.riposteBonus}`,
              b.x,
              b.y - 105,
              "#fff0b5",
            );
          }
          if (heavyBonus > 0) extra += heavyBonus;
          if (temperBonus > 0) extra += temperBonus;
          if (shardBonus > 0) {
            extra += shardBonus;
            shardApplied = true;
          }
          const chaosScaled = Math.max(
            1,
            Math.round(
              (b.lastDamage + extra + cMod.flatDamageBonus) *
                cMod.damageMultiplier,
            ),
          );
          extra = Math.max(0, chaosScaled - b.lastDamage);
          if (extra > 0 && b.hp > 0) {
            b.hp = Math.max(0, b.hp - extra);
            b.lastDamage += extra;
            if (!b.hp) {
              b.lift = 0;
              b.phase = "defeated";
              b.until = now;
              b.phaseAt = now;
              b.wave = [];
              b.hazards.length = 0;
              b.nextCombo = undefined;
            }
          }
          const pop = formatChaosDamagePop(
            b.lastDamage,
            hit.skill === "slash3" || !attack,
            isChaosCrit,
          );
          this.spawnFloatText(pop.text, b.x, b.y - 90, pop.color);
          if (b.phase === "bound" && stats.bindHitEnergy > 0) {
            this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
          }
        }
        b.flinchAt = now;
        b.flinchDir = hit.facing;
        b.flinchPower =
          move.kind === "blink" || hit.skill === "slash3" ? 2.4 : 1;
        landed++;
        heavy = b.lastDamage >= 2;
        if (b.lastDamage === 0 && now - this.blockedToastAt > 2.5) {
          this.blockedToastAt = now;
          sfx.play("shieldBreak");
          toast("镜盾弹开 · 招架反弹晶刃，或用 T 束缚破盾");
        }
        // Sword hits on a guardian have always returned a little light.
        if (attack) this.energy = Math.min(100, this.energy + 5);
        this.finishBoss(b, attack);
      }
    }
    if (
      this.princess &&
      this.princess.hp > 0 &&
      !["dialog", "defeated", "awaken", "blink"].includes(
        this.princess.phase,
      ) &&
      inRange(this.princess.x, this.princess.y - this.princess.lift, true) &&
      this.skills.claim(hit, `princess:${this.princess.id}`)
    ) {
      const pr = this.princess;
      const dir = hit.facing || (pr.x >= this.x ? 1 : -1);
      const isHeavyMove =
        !attack || hit.skill === "slash3" || hit.skill === "rise2";
      let rawDmg =
        (isHeavyMove ? 2 : 1) +
        (pr.phase === "bound" || pr.phase === "recover" ? 1 : 0) +
        heavyBonus +
        temperBonus +
        shardBonus +
        aerialBonus;
      if (
        riposteReady &&
        !riposteUsed &&
        !riposteWave?.hitIds?.includes(`princess:${pr.id}`)
      ) {
        rawDmg += stats.riposteBonus;
        riposteUsed = true;
        riposteWave?.hitIds?.push(`princess:${pr.id}`);
        this.spawnFloatText(
          `反击 +${stats.riposteBonus}`,
          pr.x,
          pr.y - pr.lift - 108,
          "#fff0b5",
        );
      }
      rawDmg = Math.max(
        1,
        Math.round((rawDmg + cMod.flatDamageBonus) * cMod.damageMultiplier),
      );
      const res = hitElvenPrincess(pr, rawDmg, dir, now, {
        heavy: isHeavyMove || streakBreak,
        lightCombo: attack && hit.skill !== "slash3",
      });
      spark(pr.x, pr.y - pr.lift - 45);
      this.handlePrincessEvents(pr, res.events, now);
      if (res.dealt > 0 || res.shieldBroken || res.chantInterrupted) {
        if (shardBonus > 0) shardApplied = true;
        landed++;
        heavy =
          heavy || isHeavyMove || res.shieldBroken || res.chantInterrupted;
        if (res.dealt > 0) {
          const pop = formatChaosDamagePop(res.dealt, isHeavyMove, isChaosCrit);
          this.spawnFloatText(pop.text, pr.x, pr.y - pr.lift - 92, pop.color);
        }
        if (attack) this.energy = Math.min(100, this.energy + 5);
      }
      if (res.defeated) this.onPrincessDefeated(pr, now);
    }
    if (
      isArmorySlotEligible("tank") &&
      this.tankBoss.phase !== "defeated" &&
      this.tankBoss.modules.hullHp > 0 &&
      inRange(this.tankBoss.x, this.tankBoss.y, true) &&
      this.skills.claim(hit, "tankBoss:mbt99m")
    ) {
      const tb = this.tankBoss;
      const isHeavyMove =
        !attack || hit.skill === "slash3" || hit.skill === "rise2";
      const swordDmg = Math.max(
        18,
        Math.round(
          ((isHeavyMove ? 44 : 26) +
            heavyBonus * 14 +
            temperBonus * 12 +
            cMod.flatDamageBonus * 8) *
            cMod.damageMultiplier,
        ),
      );
      const hitDir = this.x >= tb.x ? 1 : -1;
      const hitSide: "front" | "rear" = hitDir === tb.facing ? "front" : "rear";
      const tRes = applyHitToTankModules(
        tb.modules,
        {
          rawDamage: swordDmg,
          hitSide,
          isProjectile: false,
          isExplosiveOrHeat: false,
          isLowTrackHit: this.y >= tb.y - 24,
        },
        tb.x,
        tb.y,
        now,
      );
      spark(tb.x, tb.y - 40);
      landed++;
      heavy = heavy || isHeavyMove;
      if (tRes.callout) {
        this.spawnFloatText(tRes.callout, tb.x, tb.y - 102, "#ffe088");
      } else if (tRes.finalDamage > 0) {
        this.spawnFloatText(`-${tRes.finalDamage} 装甲`, tb.x, tb.y - 98, "#ffd488");
      }
      if (tRes.outcome === "era-detonated") {
        this.tankFx.push({ kind: "era", x: tb.x + hitDir * 42, y: tb.y - 34, radius: 60, bornAt: now, until: now + 0.28 });
        sfx.play("explode");
      } else if (tRes.cookoff) {
        unlockArmoredAchievement(save, "turret-orbit");
        ensureChaosSave(save).armoredTurretsCookedOff =
          (ensureChaosSave(save).armoredTurretsCookedOff ?? 0) + 1;
        this.tankFx.push({ kind: "cookoff", x: tb.x, y: tb.y - 24, radius: 110, bornAt: now, until: now + 0.85 });
      }
      if (attack) this.energy = Math.min(100, this.energy + 6);
    }
    if (
      isInTown(this.x) &&
      this.town?.plane === "manor" &&
      inRange(VALENTIN_MANOR_X, TOWN_STREET_Y, true) &&
      this.skills.claim(hit, "npc:archon-valentin")
    ) {
      const vRes = hitValentinInManor(save, this.inqRt, now);
      recordTelemetryAction(save, telemetryBuf, "valentinHits", 1);
      const valMult = getActiveMutatorMods().valentinCoinMult;
      if (valMult > 1) {
        chaosGrantBeadCoins(save, valMult);
        this.spawnFloatText(`💰 撒币日 +${valMult}珠`, VALENTIN_MANOR_X, TOWN_STREET_Y - 106, "#ffe880");
      }
      if (!getEdgeInquisitionConfig()) {
        void this.ensureEdgeArmoryReady("inquisition");
      }
      spark(VALENTIN_MANOR_X, TOWN_STREET_Y - 38);
      landed++;
      this.spawnFloatText("✍ 执政官记罪+1", VALENTIN_MANOR_X, TOWN_STREET_Y - 82, "#ffd980");
      toast(vRes.line);
      persist();
      render();
    }
    if (this.inqRt.squadron.active) {
      for (const sr of this.inqRt.squadron.riders) {
        if (sr.phase === "defeated") continue;
        if (inRange(sr.x, sr.y - 26, true) && this.skills.claim(hit, `sq:${sr.id}`)) {
          const sDmg = Math.max(1, Math.round(((!attack || hit.skill === "slash3" ? 2 : 1) + heavyBonus + cMod.flatDamageBonus) * cMod.damageMultiplier));
          const hRes = hitSquadronRider(sr, sDmg);
          spark(sr.x, sr.y - 34);
          landed++;
          this.spawnFloatText(`-${hRes.dealt}`, sr.x, sr.y - 82, "#ffe49e");
        }
      }
    }
    if (
      this.inqRt.boss.active &&
      this.inqRt.boss.phase !== "defeated" &&
      inRange(this.inqRt.boss.x, this.inqRt.boss.y, true) &&
      this.skills.claim(hit, "boss:lord-inquisitor")
    ) {
      const iDmg = Math.max(6, Math.round((((!attack || hit.skill === "slash3" ? 2 : 1) * 7) + heavyBonus * 5 + cMod.flatDamageBonus * 4) * cMod.damageMultiplier));
      const iRes = hitInquisitorBoss(this.inqRt.boss, iDmg);
      spark(this.inqRt.boss.x, this.inqRt.boss.y - 48);
      landed++;
      this.spawnFloatText(`-${iRes.dealt}`, this.inqRt.boss.x, this.inqRt.boss.y - 102, "#ffe088");
      if (attack) this.energy = Math.min(100, this.energy + 6);
    }
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase) &&
      inRange(this.morga.x, this.morga.y, true) &&
      this.skills.claim(hit, `morga:${this.morga.id}`)
    ) {
      const m = this.morga;
      const isHeavyMove =
        !attack || hit.skill === "slash3" || hit.skill === "rise2";
      let dmg =
        (isHeavyMove ? 2 : 1) +
        heavyBonus +
        temperBonus +
        shardBonus +
        aerialBonus +
        (save.outlandSeal && !attack ? 1 : 0);
      if (
        riposteReady &&
        !riposteUsed &&
        !riposteWave?.hitIds?.includes(`morga:${m.id}`)
      ) {
        dmg += stats.riposteBonus;
        riposteUsed = true;
        riposteWave?.hitIds?.push(`morga:${m.id}`);
        this.spawnFloatText(
          `反击 +${stats.riposteBonus}`,
          m.x,
          m.y - 148,
          "#fff0b5",
        );
      }
      dmg = Math.max(
        1,
        Math.round((dmg + cMod.flatDamageBonus) * cMod.damageMultiplier),
      );
      if (hitMorgaBoss(m, dmg, now)) {
        if (shardBonus > 0) shardApplied = true;
        spark(m.x, m.y - 72);
        landed++;
        heavy = heavy || isHeavyMove;
        const pop = formatChaosDamagePop(dmg, isHeavyMove, isChaosCrit);
        this.spawnFloatText(pop.text, m.x, m.y - 126, pop.color);
        if (attack) this.energy = Math.min(100, this.energy + 6);
        if (m.hp <= 0) this.onMorgaDefeated(m, now);
      }
    }
    for (const e of this.enemies) {
      if (
        e.dormant ||
        (e.secretServicePlane && this.town && e.secretServicePlane !== this.town.plane) ||
        !inRange(e.x, e.y)
      )
        continue;
      if (e.hp <= 0) {
        // A body still tumbling can be hit again, and again.
        if (
          !reduced &&
          e.corpse &&
          e.corpse.restAt === undefined &&
          this.skills.claim(hit, e.id) &&
          juggleCorpse(
            e,
            hit.bothSides ? Math.sign(e.x - this.x) || hit.facing : hit.facing,
            feel.push,
            !!feel.slam,
          )
        ) {
          spark(e.x, e.y - 20);
      if (this.frameMetrics.selfRecoilVx > 0) {
        this.vx = -hit.facing * this.frameMetrics.selfRecoilVx;
        this.vy = Math.min(this.vy, -210);
        this.onGround = false;
      }
          bodies++;
        }
        continue;
      }
      if (!this.skills.claim(hit, e.id)) continue;
      const fling =
        !feel.pull || e.hp <= 1 || hit.section === move.hits.length - 1;
      const away = Math.sign(e.x - this.x) || hit.facing;
      const wasBound = e.bound > now;
      const wasChanting =
        e.elite === "elf-chanter" &&
        e.phase === "windup" &&
        e.elfChantMode === "buff";
      const armorBreak = isArmorBreakingMove(
        move.kind,
        hit.skill,
        streakBreak,
        riposteReady,
      );
      const result = hurtCreature(
        e,
        now,
        feel.pull ? (fling ? away : -away) : hit.facing,
        feel.pull && fling ? feel.push * 2.5 : feel.push,
        armorBreak,
      );
      if (result === "deflected") {
        this.triggerHeroDeflect(e, now);
        if (now - this.blockedToastAt > 2.5) {
          this.blockedToastAt = now;
          toast("固有防卫弹开轻击 · 连续两次战技、重斩或反弹火球破盾！");
        }
        continue;
      }
      spark(e.x, e.y - 20);
      if (this.frameMetrics.selfRecoilVx > 0) {
        this.vx = -hit.facing * this.frameMetrics.selfRecoilVx;
        this.vy = Math.min(this.vy, -210);
        this.onGround = false;
      }
      if (
        isRiftWitch(e) &&
        e.witchAegisShatterAt !== undefined &&
        Math.abs(e.witchAegisShatterAt - now) < 0.01
      ) {
        sfx.play("shieldBreak");
        this.effects.burst(e.x, e.y - 36, now, "defeat", reduced);
        this.spawnFloatText("破盾 · 失衡!", e.x, e.y - 84, "#ffd280");
        if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.0085);
      }
      if (result === "blocked") {
        if (now - this.blockedToastAt > 2.5) {
          this.blockedToastAt = now;
          sfx.play(
            e.elite === "elf-shield" || e.elite === "rift-sword"
              ? "elfShieldClang"
              : "shieldBreak",
          );
          toast(
            e.elite === "elf-shield"
              ? "银壁塔盾格挡正面攻击 · 重斩破甲、弹反或绕背"
              : e.elite === "rift-sword"
                ? "暗渊招架架势挡下轻击 · 重斩破甲或迎刃弹反其反刺"
                : e.elite === "thorn"
                  ? "荆棘甲弹开正面攻击 · 从背后、重斩或技能破甲"
                  : "护光体挡下这一击 · 先处理发光的连线",
          );
        } else if (e.elite === "elf-shield" || e.elite === "rift-sword") {
          sfx.play("elfShieldClang");
        }
        continue;
      }
      if (wasChanting) {
        this.onChantInterrupted(e, now, hit.facing);
      }
      if (wasBound && stats.bindHitEnergy > 0) {
        this.energy = Math.min(100, this.energy + stats.bindHitEnergy);
      }
      if (
        riposteReady &&
        !riposteUsed &&
        e.hp > 0 &&
        !riposteWave?.hitIds?.includes(e.id)
      ) {
        riposteUsed = true;
        riposteWave?.hitIds?.push(e.id);
        for (let k = 0; k < stats.riposteBonus && e.hp > 0; k++) {
          hurtCreature(e, now, hit.facing, 12, true);
        }
        this.spawnFloatText(
          `反击 +${stats.riposteBonus}`,
          e.x,
          e.y - 68,
          "#fff0b5",
        );
      }
      if (heavyBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 12, true);
      }
      if (temperBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 10, true);
      }
      if (shardBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 12, true);
      }
      if (shardBonus > 0) {
        shardApplied = true;
      }
      if (save.outlandSeal && !attack && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 10, true);
      }
      if (aerialBonus > 0 && e.hp > 0) {
        hurtCreature(e, now, hit.facing, 12, true);
      }
      const chaosEnemyHits =
        Math.max(0, cMod.flatDamageBonus) +
        (cMod.damageMultiplier > 1 ? 1 + heavyBonus : 0);
      for (let ck = 0; ck < chaosEnemyHits && e.hp > 0; ck++) {
        hurtCreature(e, now, hit.facing, 10, true);
      }
      const enemyPop = formatChaosDamagePop(
        1 + heavyBonus + temperBonus + shardBonus + aerialBonus + chaosEnemyHits,
        hit.skill === "slash3" || !attack,
        isChaosCrit,
      );
      this.spawnFloatText(enemyPop.text, e.x, e.y - 62, enemyPop.color);
      if (stats.synergySkyDancer && !this.onGround) {
        this.dashAt = -999;
      }
      if (feel.lift) liftCreature(e);
      if (feel.slam) slamCreature(e);
      if (pogo && isChimeSylph(e) && e.hp > 0 && e.chimeSkill === "dive") {
        crashChimeSylph(e, now, CHIME_CRASH_PARRY_STAGGER, hit.facing);
        sfx.play("shieldBreak");
        this.spawnFloatText("踩头破翼!", e.x, e.y - 84, "#9efad4");
        if (!reduced && preferences.shake) this.cameras.main.shake(140, 0.008);
      }
      landed++;
      if (e.hp <= 0) {
        this.onEnemyDefeated(e, now);
      }
    }
    for (const p of combatProps) {
      if (this.brokenProps.has(p.id)) continue;
      if (this.lockedEncounter && p.arenaId !== this.lockedEncounter.id)
        continue;
      if (inRange(p.x, p.y - 22) && this.skills.claim(hit, `prop:${p.id}`)) {
        this.triggerProp(p.id, now);
        landed++;
      }
    }
    const pillarBreak = isArmorBreakingMove(
      move.kind,
      hit.skill,
      streakBreak,
      riposteReady,
    );
    for (const fp of this.frostPillars) {
      if (fp.state !== "standing") continue;
      if (inRange(fp.x, fp.y - 28) && this.skills.claim(hit, fp.id)) {
        const res = hitFrostPillar(fp, hit.facing, pillarBreak, now);
        spark(fp.x, fp.y - 28);
        landed++;
        if (res === "launched") {
          sfx.play("shieldBreak");
          this.hitPause = Math.max(this.hitPause, 0.06);
          this.spawnFloatText("冰块抽射!", fp.x, fp.y - 78, "#9ef6ff");
        } else {
          sfx.play("elfShieldClang");
          this.spawnFloatText("冰柱裂纹!", fp.x, fp.y - 74, "#d8faff");
        }
      }
    }
    let chimeBellBounced = false;
    for (const bell of this.chimeBells) {
      if (bell.state !== "hostile") continue;
      const bellNear =
        inRange(bell.x, bell.y + 24) ||
        (pogo
          ? Math.abs(bell.x - this.x) < hit.reach + 38 &&
            bell.y >= this.y - 38 &&
            bell.y <= this.y + hit.height + 38
          : Math.hypot(bell.x - this.x, bell.y - (this.y - 26)) <=
              Math.max(66, hit.reach + 28) &&
            (hit.bothSides || (bell.x - this.x) * hit.facing >= -32));
      if (!bellNear || !this.skills.claim(hit, bell.id)) continue;
      const sylph = this.enemies.find(
        (cand) => cand.id === bell.sourceId && cand.hp > 0,
      );
      const res = ringChimeBell(bell, sylph, now);
      if (res.damage <= 0) continue;
      landed++;
      chimeBellBounced = true;
      spark(bell.x, bell.y);
      this.vy = -515;
      this.jumpCuttable = true;
      this.onGround = false;
      this.groundIndex = -1;
      this.lastGround = -999;
      this.launchAt = now;
      this.airJumps = Math.max(this.airJumps, 1);
      this.skills.restoreAir("rise");
      this.skillArt.wave(bell.x, bell.y, now, 0.72, false);
      sfx.play("bead", 980);
      if (sylph) {
        const pulseDir = Math.sign(sylph.x - bell.x) || hit.facing;
        this.chimePulses.push({
          id: `cp-${++this.projSerial}`,
          fromX: bell.x,
          fromY: bell.y,
          toX: sylph.x,
          toY: sylph.y - 30,
          born: now,
          expiresAt: now + 0.35,
          wingBreak: res.wingBreak,
        });
        for (let k = 0; k < res.damage && sylph.hp > 0; k++) {
          hurtCreature(sylph, now, pulseDir, k === 0 ? 34 : 10, true);
        }
        if (sylph.hp > 0 && res.wingBreak) {
          crashChimeSylph(sylph, now, CHIME_CRASH_RESONANCE_STAGGER, pulseDir);
          sfx.play("shieldBreak");
          this.hitPause = Math.max(this.hitPause, 0.08);
          if (!reduced && preferences.shake)
            this.cameras.main.shake(150, 0.0085);
          this.spawnFloatText("和鸣破翼!", sylph.x, sylph.y - 88, "#ffe89c");
        } else if (sylph.hp > 0) {
          this.spawnFloatText("清音反震 -1!", bell.x, bell.y - 44, "#9efad4");
        }
        if (sylph.hp <= 0) this.onEnemyDefeated(sylph, now);
      }
    }
    for (const pm of this.prismMirrors) {
      if (pm.state !== "hostile") continue;
      const nearMirror =
        inRange(pm.x, pm.y + 20) ||
        (Math.hypot(pm.x - this.x, pm.y - (this.y - 26)) <=
          Math.max(66, hit.reach + 26) &&
          (hit.bothSides || (pm.x - this.x) * hit.facing >= -30));
      if (!nearMirror || !this.skills.claim(hit, pm.id)) continue;
      if (flipPrismMirror(pm, now)) {
        landed++;
        spark(pm.x, pm.y);
        sfx.play("bead", 1060);
        this.skillArt.wave(pm.x, pm.y, now, 0.58, false);
        this.spawnFloatText("镜面反转 · 回光锁定!", pm.x, pm.y - 40, "#ffe48a");
      }
    }
    const prismHitBox = {
      left: hit.bothSides
        ? this.x - hit.reach - 28
        : this.x + (hit.facing > 0 ? -24 : -hit.reach - 28),
      right: hit.bothSides
        ? this.x + hit.reach + 28
        : this.x + (hit.facing > 0 ? hit.reach + 28 : 24),
      top: this.y - hit.height - 32,
      bottom: this.y + 32,
    };
    const townArmorBreak = isArmorBreakingMove(
      move.kind,
      hit.skill,
      streakBreak,
      riposteReady,
    );
    const townBaseDmg =
      hit.skill.startsWith("branch") ||
      hit.skill === "rise" ||
      hit.skill === "bloom" ||
      hit.skill === "slash3"
        ? 2
        : 1;
    const townStrike = isInTown(this.x)
      ? this.town?.applyHeroAttackHit(
          prismHitBox,
          Math.max(
            1,
            Math.round(
              (townBaseDmg + shardBonus + cMod.flatDamageBonus) *
                cMod.damageMultiplier,
            ),
          ),
          hit.facing >= 0 ? 1 : -1,
          save,
          townArmorBreak,
        )
      : null;
    if (townStrike && townStrike.hits > 0) {
      landed += townStrike.hits;
      if (shardBonus > 0) shardApplied = true;
      spark(this.x + hit.facing * 42, this.y - 30);
      this.applyTownCombatEvents(townStrike.events);
    }
    if (shardApplied && shardBonus > 0) {
      this.assassinShadowStrikeUntil = -999;
      this.spawnFloatText(
        "✦ 暗契影痕 +1!",
        this.x + hit.facing * 42,
        this.y - 76,
        "#ff7692",
      );
    }
    if (townStrike && townStrike.cellarEvents.length > 0) {
      this.applyTownCellarEvents(townStrike.cellarEvents);
    }
    if (townStrike && townStrike.assistEvents.length > 0) {
      this.applyTownAssistEvents(townStrike.assistEvents);
    }
    for (const cav of this.royalCavalry) {
      if (cav.phase === "defeated" || cav.phase === "retreat") continue;
      if (
        inRange(cav.x, cav.y - 26, true) &&
        this.skills.claim(hit, `cav:${cav.id}`)
      ) {
        const baseHit = Math.max(
          1,
          Math.round(
            ((!attack || hit.skill === "slash3" ? 2 : 1) +
              heavyBonus +
              temperBonus +
              cMod.flatDamageBonus) *
              cMod.damageMultiplier,
          ),
        );
        const res = hitRoyalCavalry(cav, baseHit, now);
        spark(cav.x, cav.y - 36);
        landed++;
        heavy = heavy || cav.phase === "dismounted";
        const pop = formatChaosDamagePop(
          res.dealt,
          cav.phase === "dismounted",
          isChaosCrit,
        );
        this.spawnFloatText(pop.text, cav.x, cav.y - 84, pop.color);
        if (res.defeated) {
          chaosGrantBeadCoins(save, 5);
          this.effects.burst(cav.x, cav.y - 34, now, "awaken", reduced);
          sfx.play("boon");
          toast("🐎 击溃西维王国重骑兵！缴获 +5 珠币！");
          persist();
        }
      }
    }
    const abyssDetonations = slashAbyssPrisms(this.abyssPrisms, prismHitBox);
    for (const det of abyssDetonations) {
      landed++;
      heavy = true;
      sfx.play("explode");
      this.effects.burst(det.x, det.y, now, "awaken", reduced);
      this.skillArt.wave(det.x, det.y, now, 1.15, true);
      if (!reduced && preferences.shake) this.cameras.main.shake(175, 0.009);
      this.spawnFloatText("✦ 碎镜过载爆裂!", det.x, det.y - 46, "#ffb3f6");
      for (const e of this.enemies) {
        if (e.dormant || e.hp <= 0) continue;
        if (Math.hypot(e.x - det.x, e.y - 28 - det.y) > det.radius) continue;
        e.wardShield = 0;
        e.wardedBy = undefined;
        const pdir = Math.sign(e.x - det.x) || hit.facing;
        for (let k = 0; k < det.damage && e.hp > 0; k++) {
          hurtCreature(e, now, pdir, k === 0 ? 48 : 10, true);
        }
        e.bound = Math.max(e.bound, now + 2.2);
        this.effects.burst(e.x, e.y - 24, now, "hit", reduced, pdir);
        if (e.hp <= 0) this.onEnemyDefeated(e, now);
      }
      if (
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase) &&
        Math.hypot(this.morga.x - det.x, this.morga.y - 48 - det.y) <=
          det.radius + 110
      ) {
        if (detonateMorgaCrystal(this.morga, now, det.bossDamage)) {
          this.morgaArt?.triggerBackfire(det.x, det.y, now + 0.55);
          this.spawnFloatText(
            `炉晶反噬 -${det.bossDamage}!`,
            this.morga.x,
            this.morga.y - 160,
            "#ffe494",
          );
          if (this.morga.hp <= 0) this.onMorgaDefeated(this.morga, now);
        }
      }
    }
    if (riposteUsed) {
      this.riposteUntil = -999;
      this.skillArt.wave(
        this.x + this.facing * 45,
        this.y - 32,
        now,
        0.9,
        false,
      );
    }
    if (
      stats.sporeExplosionRadius > 0 &&
      hit.skill === "slash3" &&
      landed > 0
    ) {
      this.skillArt.wave(
        this.x + this.facing * 50,
        this.y - 24,
        now,
        0.8,
        false,
      );
      this.damageEnemiesInRadius(
        this.x + this.facing * 50,
        this.y - 24,
        stats.sporeExplosionRadius,
        1,
        35,
        now,
      );
    }
    if (
      stats.heavyWaveRadius > 0 &&
      (hit.skill === "slash3" || hit.skill === "rise2") &&
      landed > 0
    ) {
      this.pulseWaveDamage(
        this.x + this.facing * 40,
        this.y,
        stats.heavyWaveRadius,
        now,
      );
    }
    if (
      isSkill(hit.skill) &&
      this.training &&
      this.x < 1100 &&
      inRange(650, GROUND_Y) &&
      this.skills.claim(hit, "dummy")
    ) {
      spark(650, GROUND_Y - 40);
      landed++;
      this.trainingHits.add(hit.skill);
      if (this.trainingHits.size === 3 && !save.skillTutorial) {
        save.skillTutorial = true;
        persist();
        toast("剑舞练习完成！光影不提供奖励，可随时重复练习。");
      }
    }
    if (pogo && (landed > 0 || bodies > 0) && !chimeBellBounced) {
      this.vy = -495;
      this.jumpCuttable = true;
      this.onGround = false;
      this.groundIndex = -1;
      this.lastGround = -999;
      this.launchAt = now;
      this.airJumps = Math.max(this.airJumps, 1);
      this.skills.restoreAir("rise");
      this.skillArt.wave(this.x, this.y + 18, now, 0.65, false);
      sfx.play("doubleJump", 740);
    }
    if (!landed && bodies && !reduced) {
      // Hitting a body is pure spectacle: a short beat, no reward.
      this.hitPause = Math.max(this.hitPause, 0.045);
      sfx.play("hit");
    }
    if (!landed) return;
    // Everything a hit feels like hangs off real contact, never the timeline.
    this.skills.confirm(hit.instance);
    if (isSkill(hit.skill) && stats.skillHitCooldownRefund > 0) {
      for (const id of SKILL_IDS) {
        this.skills.cooldowns[id] = Math.max(
          0,
          this.skills.cooldowns[id] - stats.skillHitCooldownRefund,
        );
      }
    }
    this.strikeAt = now;
    sfx.play(
      heavy || riposteUsed || hit.skill === "slash3" || move.kind === "blink"
        ? "heavyHit"
        : "hit",
    );
    this.energy = Math.min(100, this.energy + feel.energy * landed);
    if (!reduced) {
      this.hitPause = Math.min(
        0.145,
        Math.max(this.hitPause, feel.hitstop * (heavy ? 1.25 : 1)),
      );
      if (preferences.shake) this.cameras.main.shake(110, feel.shake);
      if (move.kind === "blink" || hit.skill === "slash3" || riposteUsed) {
        this.punch(0.075);
        this.skillArt.flash(now, 1);
      }
    }
  }

  private intentSelector = new IntentSelector();
  intentTarget?: IntentTarget;
  private updateAttention() {
    const clear = (x: number) =>
      !rooms.some(
        (room, i) =>
          !gateOpen(i) &&
          room.gate > Math.min(this.x, x) &&
          room.gate < Math.max(this.x, x),
      );
    const candidates: IntentTarget[] = this.enemies
      .filter((e) => !e.dormant)
      .map((e) => ({
        id: String(e.id),
        x: e.x,
        y: e.y,
        threat: e.phase === "windup" || e.phase === "strike",
        valid: e.hp > 0 && clear(e.x),
      }));
    for (const b of this.bosses)
      candidates.push({
        id: `boss:${b.id}`,
        x: b.x,
        y: b.y,
        threat: [
          "warn",
          "charge",
          "slam-warn",
          "slam",
          "leap-warn",
          "leap",
          "sweep-warn",
          "sweep",
        ].includes(b.phase),
        valid: !["sleep", "defeated", "intro"].includes(b.phase) && clear(b.x),
      });
    this.intentTarget = this.intentSelector.choose(
      this.clock,
      this.x,
      this.y,
      this.facing,
      candidates,
    );
  }

  framing = new JourneyCamera();
  art!: ArtDirector;
  creatures!: CreatureDirector;
  hitPause = 0;
  attackStyle = 0;
  stride = 0;
  turnAt = -999;
  brakeAt = -999;
  previousMove = 0;
  launchAt = -999;
  pendingKeys = new Set<string>();
  endingAt = 0;
  effects!: Effects;
  windArt!: WindArt;
  guideArt!: GuideArt;
  guideEnabled = preferences.guide;
  pickupCount = 0;
  pickupAt = -999;
  killStreak = 0;
  lastKillAt = -999;
  private streakToasted = 0;
  private blockedToastAt = -999;
  private gateToastAt = -999;
  elvenGatePulseAt = -999;
  private elvenGazeUntil = -999;
  private encountered = new Set<string>();
  private secondWave = new Set<string>();
  encounterCleared = new Set<string>();
  private lockedEncounter?: Encounter;
  get inEncounter() {
    return (
      !!this.lockedEncounter ||
      !!(this.princess && !["dialog", "defeated"].includes(this.princess.phase)) ||
      !!(
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase)
      )
    );
  }
  get bgmState() {
    return bgm.getState();
  }
  private pickupSoundAt = -999;
  private dashInputAt = -999;
  private collectedStamp = -1;
  private collectedIds = new Set<string>();
  guideChangedAt = 0;
  private guideKey = "";
  private windRide: { id: string; y: number } | null = null;
  private guideCacheAt = -999;
  private guideGround = -2;
  private guidePoint = { x: 610, y: 1020, action: "空格 · 跃上枝台" };
  windTurns: Record<string, number> = {};
  g!: Phaser.GameObjects.Graphics;
  combatG!: Phaser.GameObjects.Graphics;
  bg!: Phaser.GameObjects.Graphics;
  label!: Phaser.GameObjects.Text;
  usedTexts = new Set<string>();
  private jumpCuttable = false;
  private downHoldAt = -1;
  keys!: Record<string, Phaser.Input.Keyboard.Key>;
  x = 130;
  y = GROUND_Y;
  vx = 0;
  vy = 0;
  facing = 1;
  hp = 5;
  energy = 100;
  region = 0;
  started = false;
  clock = 0;
  lastGround = 0;
  jumpAt = -999;
  dropUntil = -999;
  dropIndex = -1;
  dashAt = -999;
  attackAt = -999;

  bindAt = -999;
  bindTarget = { x: 0, y: 0 };
  landingSpeed = 0;
  hurtAt = -999;
  invulnUntil = -999;
  freezePreviewAi = false;
  previewLotusPose: string | null = null;
  private previewLotusCycleAt = -999;
  terrainPreviewMode?: "steps" | "slope" | "edge" | "wall";
  terrainG?: Phaser.GameObjects.Graphics;
  support?: HeroPose["support"];
  wallContact?: HeroPose["wallContact"];
  hitDirection = 0;
  readonly doll = new DollHitController(HIT_PROFILES);
  private hitSerial = 0;
  get dollPose() {
    return this.doll.state.active ? this.doll.state : null;
  }
  get dollFloor() {
    if (!this.doll.state.active) return undefined;
    let floor = Infinity;
    for (const p of this.activePlatforms()) {
      const py = p.slope || p.steps ? samplePlatformHeight(p, this.x) : p.y;
      if (this.x + 13 > p.x && this.x - 13 < p.x + p.w && py >= this.y - 9)
        floor = Math.min(floor, py - this.y);
    }
    return floor;
  }
  safe = { x: 130, y: GROUND_Y };
  onGround = false;
  groundIndex = -1;
  enemies: Enemy[] = [];
  private enemyView: PlayerView = { x: 0, y: 0 };
  beads: { x: number; y: number; id: string }[] = [];
  totalBeads = 0;
  saveClock = 0;
  regionSeen = new Set<number>();
  accumulator = 0;
  constructor() {
    super("journey");
  }
  guardian = createUnhingedGuardian();
  bosses: DewGuardianOoc[] = [];
  guardianArts: GuardianArt[] = [];
  get arenaBoss() {
    return this.bosses.find(
      (b) =>
        b.hp > 0 &&
        b.phase !== "sleep" &&
        b.phase !== "defeated" &&
        this.x > b.arena.left - 40 &&
        this.x < b.arena.right + 40,
    );
  }
  private notifyClosedGate(roomIndex: number, now: number) {
    if (now - this.gateToastAt < 2.5) return;
    this.gateToastAt = now;
    const bossName = BOSSES[gateRequiredBoss(roomIndex)].name;
    toast(`光门暂未开启 · 先击败本幕守关者「${bossName}」`);
  }
  get arena() {
    const b = this.arenaBoss;
    if (b)
      return { left: b.arena.left, right: b.arena.right, floor: b.arena.y };
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase)
    ) {
      return this.morga.arena;
    }
    if (
      this.princess &&
      !["dialog", "defeated"].includes(this.princess.phase)
    ) {
      return {
        left: this.princess.arena.left,
        right: this.princess.arena.right,
        floor: this.princess.floorY,
      };
    }
    if (this.town?.duelActive) {
      return { left: -4920, right: -4440, floor: TOWN_STREET_Y };
    }
    if (
      this.inqRt.boss.active &&
      this.inqRt.boss.phase !== "defeated"
    ) {
      return {
        left: this.inqRt.boss.barrierLeft,
        right: this.inqRt.boss.barrierRight,
        floor: this.inqRt.boss.y,
      };
    }
    return undefined;
  }
  spawnMorga(phase2 = false, force = false) {
    if (save.outlandSeal && !phase2 && !force) {
      this.morga = null;
      this.morgaArt?.hide();
      return;
    }
    this.morga = createUnhingedMorgaBoss({
      difficulty: save.difficulty ?? selectedDifficulty,
      clock: this.clock,
      phase2,
    });
    this.morga.chaosOverdrive = true;
    this.morgaArt ??= new MorgaArt(this);
  }
  onMorgaDefeated(b: MorgaBoss, now: number) {
    recordBestiary(save, "boss:morga");
    this.abyssPrisms = [];
    this.groundWaves = [];
    this.witchHazards = this.witchHazards.filter(
      (h) => h.sourceId !== b.id && !h.id.startsWith("mpillar-"),
    );
    this.effects.burst(b.x, b.y - 60, now, "awaken", reduced);
    sfx.play("victory");
    if (!reduced) {
      this.slowLeft = Math.max(this.slowLeft, 0.7);
      this.skillArt.flash(now, 1);
      this.punch(0.09);
      if (preferences.shake) this.cameras.main.shake(480, 0.012);
    }
    const firstClear = !save.outlandSeal;
    save.outlandSeal = true;
    recordTelemetryBossKill(save, telemetryBuf, "morga");
    void this.runEdgeSealCheck("morga");
    void flushTelemetryNow({ force: true });
    ensureChaosSave(save).consecutiveDeaths = 0;
    const morgaLoan = clearDewLoanOnVictory(this.chaosPm);
    this.hp = this.maxHp;
    this.energy = 100;
    const logLine =
      "极渊铸主 · 莫尔加：铸心铁链断裂，魔王先遣锻炉陷入沉寂，旅者获赐「极渊锻印」。";
    if (!save.logs.includes(logLine)) save.logs.push(logLine);
    persist();
    syncBgm(0);
    toast(
      morgaLoan.forgiven && morgaLoan.toast
        ? morgaLoan.toast
        : firstClear
          ? "获得「极渊锻印」：生命上限 +1，战技附带暗蚀破甲火光！左侧上升裂隙电梯已启动"
          : "再次击败烬渊铸主 · 莫尔加！",
    );
    this.queueBossIntelPopup("morga", "烬渊铸主 · 莫尔加");
    if (!this.openPendingBossIntelModal()) render();
  }
  activePlatforms(): Platform[] {
    if (this.town && (isInTown(this.x) || this.town.plane !== "exterior")) {
      return [...this.town.getPlatforms(save), platforms[0]];
    }
    return allPlatforms;
  }
  applyOutlandBounds(force = false) {
    const inOut = isInOutland(this.x);
    const inTownOrOpen =
      !!this.town &&
      (isInTown(this.x) ||
        this.town.plane !== "exterior" ||
        (!!save.town?.gateOpened && this.x < 720));
    const regionKey = inOut
      ? "outland"
      : inTownOrOpen
        ? `town-${this.town.plane}-${save.town?.gateOpened ? 1 : 0}`
        : "sanctuary";
    if (!force && regionKey === this.lastCameraRegion) return;
    this.lastCameraRegion = regionKey;
    this.wasInOutland = inOut;
    if (inOut) {
      this.cameras.main.setBounds(
        OUTLAND_ORIGIN_X - 400,
        -300,
        OUTLAND_WIDTH + 800,
        OUTLAND_B2_Y + 900,
      );
    } else if (inTownOrOpen) {
      const lim = this.town.getCameraLimits(!!save.town?.gateOpened);
      this.cameras.main.setBounds(
        lim.boundsX,
        lim.boundsY,
        lim.boundsW,
        lim.boundsH,
      );
    } else {
      this.cameras.main.setBounds(0, -640, WORLD_WIDTH, GROUND_Y + 970);
    }
  }
  guardianArt!: GuardianArt;
  resetAnimations() {
    this.doll.reset();
    this.skills.reset();
    this.skillArt?.reset();
    this.intentSelector.reset();
    this.intentTarget = undefined;
    this.art?.reset();
    this.creatures?.reset();
    this.guardianArts.forEach((art) => art.actor.reset());
    this.princessArt?.actor.reset();
  }
  spawnBosses() {
    const list: DewGuardianOoc[] = [];
    for (const id of BOSS_ORDER) {
      const defeated = bossCleared(id) && this.activeRematch !== id;
      if (BOSSES[id].twin) {
        list.push(
          createUnhingedGuardian(defeated, save.difficulty, id, -150),
          createUnhingedGuardian(defeated, save.difficulty, id, 150),
        );
      } else list.push(createUnhingedGuardian(defeated, save.difficulty, id));
    }
    for (const b of list) applyChaosBossTuning(b);
    this.bosses = list;
    this.finalFakeDeath = createFinalFakeDeathState();
    this.guardian = list.find((b) => b.bossId === "dew-crown")!;
    this.spawnMorga(false);
    while (this.guardianArts.length < list.length) {
      const b = list[this.guardianArts.length];
      const variant =
        b.bossId === "twin"
          ? b.id.endsWith("-right")
            ? "twin-right"
            : "twin-left"
          : b.bossId;
      this.guardianArts.push(new GuardianArt(this, variant));
    }
    this.guardianArt = this.guardianArts[0];
    this.guardianArts.forEach((art, i) =>
      art.actor.setVisible(i < list.length),
    );
  }
  rescaleElitesForDifficulty() {
    for (const e of this.enemies) {
      if (!e.elite || e.mirageOf || e.hp <= 0) continue;
      if (!e.dormant && e.hp < (e.maxHp ?? e.hp)) continue;
      const room = e.room ?? Math.max(0, Math.floor(e.x / ROOM_WIDTH));
      const nextHp = computeEliteMaxHp(
        chaosCreatureTuning(e).baseHp,
        e.elite,
        save.difficulty,
        room,
      );
      e.hp = nextHp;
      e.maxHp = nextHp;
    }
  }
  retryGuardian() {
    resetFightChaosFlags(this.chaosPm);
    this.chaosPm.popup = null;
    if (
      this.princess &&
      !["dialog", "defeated"].includes(this.princess.phase)
    ) {
      this.rematchPrincess(this.princess.encounterId, pendingPrincessBoonSeed);
      return;
    }
    if (
      this.morga &&
      this.morga.hp > 0 &&
      !["sleep", "defeated"].includes(this.morga.phase)
    ) {
      this.clearTransientCombat();
      this.spawnMorga(false, true);
      this.x = OUTLAND_BOSS_ARENA.right - 90;
      this.y = OUTLAND_B2_Y;
      this.hp = this.maxHp;
      this.energy = 100;
      this.vx = 0;
      this.vy = 0;
      this.onGround = false;
      this.groundIndex = -1;
      this.safe = { x: this.x, y: this.y };
      this.hurtAt = -999;
      this.blinkAt = -999;
      this.parryAt = -999;
      this.invulnUntil = this.clock + 1.5;
      this.attackAt = -999;
      this.dashAt = -999;
      this.bindAt = -999;
      this.hitPause = 0;
      this.applyOutlandBounds(true);
      this.clearInput();
      this.effects.reset();
      this.resetAnimations();
      this.framing.reset();
      persist();
      syncBgm(0);
      toast("烬渊铸主 · 莫尔加炉心重燃。整理呼吸，再战一次。");
      return;
    }
    const active = this.arenaBoss;
    if (!active) return;
    const profile = BOSSES[active.bossId];
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.spawnBosses();
    this.x = profile.left + 80;
    this.y = profile.y;
    this.hp = this.maxHp;
    this.energy = 100;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.safe = { x: this.x, y: this.y };
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.5;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.hitPause = 0;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    persist();
    toast(`${profile.name}重新站起。整理呼吸，再战一次。`);
  }
  get collected() {
    if (this.collectedStamp !== save.beads.length) {
      this.collectedIds = new Set(save.beads);
      this.collectedStamp = save.beads.length;
    }
    return this.collectedIds;
  }
  recordTrial(room: number, step: "rise" | "turn") {
    if (room < 0 || room >= rooms.length) return;
    const before = save.trials.length;
    if (recordWindTrial(save.trials, room, step)) {
      const entry = `风之邀约 · ${rooms[room].name}：已学会乘风与转向，获得一枚风语玻璃签。`;
      save.logs.push(entry);
      this.effects.burst(this.x, this.y - 35, this.clock, "collect", reduced);
      toast(entry);
      sound(920);
    }
    if (before !== save.trials.length) persist();
  }
  get guideObjective(): GuideObjective {
    if (isInOutland(this.x)) {
      if (!save.outlandSeal) {
        if (this.y < 1520) {
          return {
            id: "outland-shaft",
            x: (OUTLAND_SHAFT.left + OUTLAND_SHAFT.right) / 2,
            y: OUTLAND_B1_Y,
            room: 6,
            order: 0,
            title: "极渊竖井 · 下潜 B2",
            detail: "沿 B1 黑曜栈道向东至竖井口，跃入 B2 熔炉地层",
          };
        }
        return {
          id: "outland-morga",
          x: OUTLAND_BOSS_ARENA.triggerX - 80,
          y: OUTLAND_B2_Y,
          room: 6,
          order: 0,
          title: "烬渊铸主 · 莫尔加",
          detail: "向西踏入铸心锻炉，招架断链并斩碎暗蚀炉晶",
        };
      }
      if (this.y >= 1520) {
        return {
          id: "outland-elevator",
          x: (OUTLAND_ELEVATOR.left + OUTLAND_ELEVATOR.right) / 2,
          y: OUTLAND_B2_Y,
          room: 6,
          order: 0,
          title: "裂隙上升电梯 · 返回 B1",
          detail: "沿西侧裂隙电梯升回极渊 B1 入口",
        };
      }
      return {
        id: "outland-exit",
        x: OUTLAND_ENTRY.x,
        y: OUTLAND_ENTRY.y,
        room: 6,
        order: 0,
        title: "返回地表 · 碎镜裂隙",
        detail: "极渊已平息，可经裂隙返回地表庭院",
      };
    }
    if (isInTown(this.x)) {
      return {
        id: "town-free",
        x: this.x,
        y: this.y,
        room: 0,
        order: 0,
        title: "晨雾驿镇 · 自由漫步",
        detail: "自由逛街、探访酒馆与府邸、或推门重返露水门廊",
      };
    }
    const room = Math.min(
      rooms.length - 1,
      Math.max(0, Math.floor(this.x / ROOM_WIDTH)),
    );
    const here = BOSS_ORDER.find(
      (id) => BOSSES[id].room === room && !bossCleared(id),
    );
    if (here) {
      const b = BOSSES[here];
      return {
        id: b.id,
        x: b.x - 65,
        y: b.y,
        room: b.room,
        order: 0,
        title: `${b.name} · 守关`,
        detail: "穿过战斗庭院，击败守关者。右键招架 · T 束缚 · Y 重试",
      };
    }
    const next = BOSS_ORDER.find(
      (id) => !bossCleared(id) && BOSSES[id].room > room,
    );
    if (next)
      return {
        id: `gate-${room}`,
        x: Math.min(WORLD_WIDTH - 50, rooms[room].gate + 110),
        y: GROUND_Y,
        room,
        order: 0,
        title: "前往下一幕",
        detail: "沿地面向右，穿过光门，追击下一位守关者",
      };
    return {
      id: "final-rest",
      x: Math.min(WORLD_WIDTH - 50, this.x + 220),
      y: GROUND_Y,
      room,
      order: 0,
      title: "清晨已醒，自由漫步",
      detail: "所有守关者都已安息，庭院重新呼吸",
    };
  }
  get nextGuideStep() {
    const objective = this.guideObjective;
    if (objective.id !== this.guideKey) {
      this.guideKey = objective.id;
      this.guideChangedAt = this.clock;
      this.guideCacheAt = -999;
    }
    if (
      this.guideCacheAt === -999 ||
      (this.onGround &&
        (this.groundIndex !== this.guideGround ||
          this.clock - this.guideCacheAt > 0.35)) ||
      this.clock < this.guideCacheAt
    ) {
      const guidePlats = isInOutland(this.x)
        ? outlandPlatforms
        : isInTown(this.x)
          ? (this.town?.getPlatforms(save) ?? platforms)
          : platforms;
      this.guidePoint = guideLanding(this, objective, guidePlats);
      this.guideCacheAt = this.clock;
      this.guideGround = this.groundIndex;
    }
    if (
      !this.onGround &&
      this.guidePoint.y > this.y + 45 &&
      sampleWind(this.x, this.y, this.clock, this.windTurns).lift +
        sampleChimeUpdrafts(this.chimeUpdrafts, this.x, this.y, this.clock)
          .lift >
        1000
    )
      return { ...this.guidePoint, action: "S / ↓ · 收身离开上升风" };
    return this.guidePoint;
  }
  get lensObjective() {
    return this.guideObjective.title;
  }
  get layout() {
    return {
      platforms: platforms.map((p) => ({ ...p })),
      stones: stones.map((p) => ({ ...p })),
      prisms: prisms.map((p) => ({ ...p })),
      rooms: rooms.map((p) => ({ ...p })),
      lenses: [...save.lenses],
      routeGoals: routeGoals.map((g) => ({ ...g })),
      angles: { ...save.angles },
      elapsed: save.elapsed,
    };
  }
  prismHint(p: Prism) {
    if (save.lenses.includes(p.id)) return "✧ 光路已接通";
    if (p.mechanic === "reflect")
      return `F · 旋转镜面 ${["↑", "→", "↓", "←"][save.angles[p.id] ?? 0]} 对齐 ${["↑", "→", "↓", "←"][p.direction]}`;
    const bindCost = this.stats.bindCost;
    if (p.mechanic === "hold") {
      if (
        platforms.some(
          (v) => v.receiver === p.id && (v.frozen ?? 0) > this.clock,
        )
      )
        return "F · 叶台已固定，按下引光";
      return this.energy < bindCost
        ? `等待光能恢复至 ${bindCost}，再T 键固定叶台`
        : "T 键 · 固定叶台，再 F 引光";
    }
    if (p.mechanic === "guard") {
      if (
        !this.enemies.some(
          (e) => e.guard === p.id && e.hp > 0 && e.bound <= this.clock,
        )
      )
        return "F · 守卫已安静，按下引光";
      return this.energy < bindCost
        ? `等待光能恢复至 ${bindCost}，或左键击退守卫`
        : "T 键 · 束缚守卫，再 F 引光";
    }
    return `F · 点亮${p.name}`;
  }
  activatePrism(p: Prism) {
    if (save.lenses.includes(p.id)) {
      toast("这盏灯环已经记住了光的方向。");
      return;
    }
    if (p.order > 0 && !save.lenses.includes(`lens-${p.room}-${p.order - 1}`)) {
      toast("光尚未抵达这里。请先点亮上一盏灯环，Tab 可查看路线。");
      return;
    }
    if (
      p.mechanic === "hold" &&
      !platforms.some(
        (v) => v.receiver === p.id && (v.frozen ?? 0) > this.clock,
      )
    ) {
      toast("露水镜需要安静的落脚处：先T 键固定脚下的叶片平台，再按 F。");
      return;
    }
    if (
      p.mechanic === "guard" &&
      this.enemies.some(
        (e) => e.guard === p.id && e.hp > 0 && e.bound <= this.clock,
      )
    ) {
      toast("守卫还在扰动光线。先用T 键束缚它，或用左键轻轻击退。");
      return;
    }
    if (p.mechanic === "reflect") {
      save.angles[p.id] = ((save.angles[p.id] ?? 0) + 1) % 4;
      sound(430);
      persist();
      if (save.angles[p.id] !== p.direction) {
        toast("镜面转过一格。让明亮指针与金色刻痕重合。");
        return;
      }
    }
    save.lenses.push(p.id);
    this.hp = Math.min(this.maxHp, this.hp + 1);
    this.energy = 100;
    if (this.stats.synergyEternalDew && this.dewShield < 1) {
      this.dewShield = 1;
      this.spawnFloatText("◈ 晨露护盾!", p.x, p.y - 118, "#a8f7dc");
    }
    this.effects.burst(p.x, p.y - 67, this.clock, "collect", reduced);
    this.spawnFloatText("+1 ♥ 满光能", p.x, p.y - 95, "#b8f7d4");
    sfx.play("boon");
    const entry = `${rooms[p.room].name} · ${p.name}已点亮。`;
    if (!save.logs.includes(entry)) save.logs.push(entry);
    toast(
      p.room === 0
        ? [
            "第一点微光亮起。沿前方矮台继续，不必返回门廊。",
            "露珠落在溪畔。顺着右侧的光继续前进。",
            "守卫的灯种就在右方，接住它会唤醒守卫。",
            "四点微光唤醒了露冠守卫。向右进入空地，左键攻击、Shift 躲避、T 键束缚。",
          ][p.order]
        : p.order === 3
          ? "四盏灯环已相连。落回地面，沿右方继续旅程。"
          : [
              "光沿树冠向左延伸。",
              "光落入中层溪流，带你向右。",
              "沿东侧开口落下，再循根脉向左。",
            ][p.order],
    );
    persist();
  }
  create() {
    scene = this;
    this.bg = this.add.graphics();
    this.g = this.add.graphics().setDepth(1.8);
    this.combatG = this.add.graphics().setDepth(6.6);
    this.label = this.add
      .text(0, 0, "", {
        fontFamily: "Microsoft YaHei",
        fontSize: "13px",
        color: "#eff0cd",
        backgroundColor: "#123331e6",
        padding: { x: 12, y: 7 },
      })
      .setOrigin(0.5, 1)
      .setResolution(pixelRatio())
      .setDepth(12);
    this.keys = this.input.keyboard!.addKeys(
      "A,D,LEFT,RIGHT,S,DOWN,SPACE,E,SHIFT,C,Q,R,F,T,V,G,H",
    ) as typeof this.keys;
    // The mouse buttons act as two more keys: left attacks, right parries.
    for (const name of ["ATTACK", "PARRY"])
      this.keys[name] = {
        isDown: false,
        _justDown: false,
      } as unknown as Phaser.Input.Keyboard.Key;
    const button = (event: MouseEvent) =>
      event.button === 0 ? "ATTACK" : event.button === 2 ? "PARRY" : undefined;
    window.addEventListener("mousedown", (event) => {
      const name = button(event);
      // Clicks on the interface belong to the interface.
      if (
        !name ||
        mode !== "play" ||
        boonChoices ||
        princessChoice ||
        moonDeerDialog ||
        townDialog ||
        townPanel ||
        this.bourneRt.terminalOpen ||
        this.bourneRt.pendingPopup ||
        this.labRt.workbenchOpen ||
        this.labRt.pendingPopup ||
        this.tankRt.terminalOpen ||
        this.inqRt.dossierOpen ||
        this.inqRt.activeTrial ||
        this.inqRt.tankAuditOpen ||
        this.inqRt.jurisdictionOpen ||
        (event.target as Element | null)?.closest?.(
          "button, a, select, input, label, [data-action], [data-boon], [data-warp], [data-dialog-advance], [data-dialog-choice], [data-dialog-skip], .town-modal-overlay, .cinema-overlay, .chaos-disclaimer-overlay, .chaos-bourne-overlay, .chaos-lab-overlay, .chaos-lab-dock, .chaos-tank-overlay, .chaos-tank-dock, .chaos-inq-overlay, .chaos-inq-hud",
        )
      )
        return;
      if (chaosDisclaimerOpen) return;
      event.preventDefault();
      const key = this.keys[name] as unknown as {
        isDown: boolean;
        _justDown: boolean;
      };
      key.isDown = key._justDown = true;
      this.pendingKeys.add(name);
    });
    window.addEventListener("mouseup", (event) => {
      const name = button(event);
      if (name) this.keys[name].isDown = false;
    });
    // The right button is a game button while playing, not a menu.
    window.addEventListener("contextmenu", (event) => {
      if (mode === "play") event.preventDefault();
    });
    this.input.keyboard!.on("keydown", (event: KeyboardEvent) => {
      if (event.repeat || mode !== "play") return;
      const aliases: Record<string, string> = {
        Space: "SPACE",
        ShiftLeft: "SHIFT",
        ShiftRight: "SHIFT",
        ArrowLeft: "LEFT",
        ArrowRight: "RIGHT",
        ArrowDown: "DOWN",
      };
      const key = aliases[event.code] ?? event.code.replace(/^Key/, "");
      if (this.keys[key]) this.pendingKeys.add(key);
    });
    this.cameras.main.setBounds(0, -640, WORLD_WIDTH, GROUND_Y + 970);
    this.cameras.main.setOrigin(0, 0);
    this.art = new ArtDirector(this, allPlatforms);
    this.town = new TownChaosController(new TownArt(this));
    this.bourneArt = new BourneArtRenderer(this);
    this.labArt = new LabArtRenderer(this);
    this.creatures = new CreatureDirector(this);
    this.effects = new Effects(this);
    this.guardianArts = [new GuardianArt(this)];
    this.guardianArt = this.guardianArts[0];
    this.skillArt = new SkillArt(this);
    this.windArt = new WindArt(this);
    this.guideArt = new GuideArt(this);
    this.viewportGrain = mountViewportGrain(this, CHAOS_BRAND_INTEGRITY_KEY);
    const bootCal = calibrateViewport({
      manifest: sampleManifestPayload(),
      cornerOk: true,
      grainOk: this.viewportGrain.isActive(),
      audioOk: bgm.isBeaconHealthy(),
      sig: MAIN_FRAME_SIG,
    });
    this.frameMetrics = {
      ...this.frameMetrics,
      gravityBase: bootCal.gravityBase,
      jumpLaunchBase: bootCal.jumpLaunchBase,
      wallJumpBase: bootCal.wallJumpBase,
      parryWindowSec: bootCal.parryWindowSec,
    };
    compositor = new WebGPUCompositor(this.game.canvas, () => {
      quality = "dream";
      try {
        localStorage.setItem("dewlight.graphics.v1", quality);
      } catch {
        /* Optional. */
      }
      toast("WebGPU 已中断，已恢复绮梦兼容画质，旅程进度不受影响。");
      render();
    });
    this.game.events.on("postrender", () => {
      if (!compositor?.enabled) return;
      const cam = this.cameras.main;
      const threat = this.enemies
        .filter(
          (e) =>
            e.hp > 0 &&
            Math.abs(e.x - this.x) < 550 &&
            Math.abs(e.y - this.y) < 250 &&
            e.bound <= this.clock &&
            (e.phase === "windup" || this.clock - e.hurtAt < 0.2),
        )
        .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0];
      compositor?.draw({
        enemyX: threat
          ? ((threat.x - cam.scrollX) * cam.zoom) / this.scale.width
          : -10,
        enemyY: threat
          ? ((threat.y - 25 - cam.scrollY) * cam.zoom) / this.scale.height
          : -10,
        enemySignal: threat
          ? this.clock - threat.hurtAt < 0.2
            ? -(1 - (this.clock - threat.hurtAt) / 0.2)
            : 1 - threat.warn / (threat.type ? 0.85 : 0.7)
          : 0,
        facing: this.facing,
        bindX:
          ((this.bindTarget.x - cam.scrollX) * cam.zoom) / this.scale.width,
        bindY:
          ((this.bindTarget.y - cam.scrollY) * cam.zoom) / this.scale.height,
        bind: Math.min(1, Math.max(0, (this.clock - this.bindAt) / 0.65)),
        viewX: cam.scrollX,
        viewY: cam.scrollY,
        viewWidth: this.scale.width / cam.zoom,
        viewHeight: this.scale.height / cam.zoom,
        time: this.clock,
        region: isInOutland(this.x)
          ? outlandVisualTheme(this.x, this.y)
          : worldXVisualTheme(this.x),
        reduced,
        playerX: ((this.x - cam.scrollX) * cam.zoom) / this.scale.width,
        playerY: ((this.y - 30 - cam.scrollY) * cam.zoom) / this.scale.height,
        attack: Math.min(1, Math.max(0, (this.clock - this.attackAt) / 0.3)),
        dash: Math.max(0, 1 - (this.clock - this.dashAt) / 0.2),
      });
    });
    this.resetWorld();
    this.started = false;
    syncBgm(0);
    if (quality === "webgpu") void applyGraphics("webgpu");
    render();
    if (import.meta.env.DEV) {
      const preview = new URLSearchParams(window.location.search).get("scene");
      applyChaosParodyPreview(preview, this, {
        difficulty: save.difficulty ?? selectedDifficulty,
        startFresh: () => {
          void verifyEdgeBoot(collectEdgeDigests);
          start(false);
        },
        clearToast: () => {
          toastUntil = 0;
        },
        syncGuardianArts: (count) => {
          while (this.guardianArts.length < count)
            this.guardianArts.push(new GuardianArt(this));
          this.guardianArts.forEach((art, i) =>
            art.actor.setVisible(i < count),
          );
        },
        rematchBoss: (id) => this.rematchBoss(id),
        spawnPrincessPreview: (dialogMode, pose, diffOverride) => {
          if (diffOverride) {
            selectedDifficulty = diffOverride;
            save.difficulty = diffOverride;
          }
          const a =
            encounters.find((e) =>
              e.wave2.some((w) => w.elite?.startsWith("elf-")),
            ) ?? encounters[encounters.length - 1];
          this.encountered.add(a.id);
          this.encounterCleared.add(a.id);
          this.lockedEncounter = undefined;
          this.enemies = [];
          this.creatures?.prune(new Set());
          this.bosses.forEach((b) => {
            b.phase = "defeated";
            b.hp = 0;
            b.arena = { ...b.arena, x: -9999 };
          });
          this.guardianArts.forEach((art) => art.actor.setVisible(false));
          this.roomBannerAt = -999;
          const previewBounds = encounterBounds(a);
          this.x = previewBounds.left + 210;
          this.safe = { x: this.x, y: GROUND_Y };
          this.spawnPrincess(
            a.id,
            previewBounds,
            dialogMode === "dialog",
            dialogMode === "dialog" ? 77 : null,
          );
          if (dialogMode === "combat" && this.princess) {
            this.princess.slots = [
              {
                element:
                  pose === "flurry2" || pose === "rise" ? "frost" : "flame",
                mode: "enchant",
                expiresAt: this.clock + 24,
              },
              {
                element:
                  pose === "awaken" || pose?.startsWith("verdict")
                    ? "starlight"
                    : "storm",
                mode: "enchant",
                expiresAt: this.clock + 24,
              },
            ];
            if (pose) {
              this.freezePreviewAi = true;
              this.previewPrincessPose = pose;
              this.princessCycleAt = this.clock - 0.1;
              this.princess.phaseAt = this.clock - 0.1;
              this.princess.verdictStepAt = this.clock - 0.1;
              this.princess.until = this.clock + 99;
              this.stepPreviewPrincessPose(this.clock);
            } else {
              this.princess.phase = "chant";
              this.princess.phaseAt = this.clock;
              this.princess.until = this.clock + 2.0;
              this.princess.pendingChant = {
                mode: "dual-spell",
                slots: [
                  {
                    element: "starlight",
                    mode: "spell",
                    spell: "star-prison",
                    expiresAt: this.clock + 5,
                  },
                  diffOverride === "challenge"
                    ? {
                        element: "storm",
                        mode: "spell",
                        spell: "storm-bolt",
                        expiresAt: this.clock + 5,
                      }
                    : {
                        element: "frost",
                        mode: "spell",
                        spell: "frost-nova",
                        expiresAt: this.clock + 5,
                      },
                ],
              };
            }
          }
        },
        unlockStoneZero: () => {
          if (!save.stones.includes(0)) save.stones.push(0);
        },
        unlockOutlandGate: () => {
          save.outlandGateUnlocked = true;
          this.encountered.add(RIFT_GATE_SURFACE.unlockEncounterId);
          this.encounterCleared.add(RIFT_GATE_SURFACE.unlockEncounterId);
        },
        enterOutland: (x, y) => {
          this.lockedEncounter = undefined;
          this.clearTransientCombat();
          this.x = x;
          this.y = y;
          this.vx = 0;
          this.vy = 0;
          this.onGround = true;
          this.safe = { x, y };
          const outRoom = y >= 1520 ? 7 : 6;
          this.lastRoom = outRoom;
          this.roomBannerIndex = outRoom;
          this.roomBannerAt = this.clock;
          this.applyOutlandBounds(true);
        },
        enterTownPreview: (spot, opts) => {
          this.lockedEncounter = undefined;
          this.clearTransientCombat();
          save.town = { ...(save.town ?? defaultTownOocSave()), gateOpened: true };
          if (opts?.mirror) save.moonMirror = true;
          if (typeof opts?.coins === "number") save.beadCoins = opts.coins;
          if (typeof opts?.rep === "number") {
            save.town.reputation = opts.rep;
            grantSiviStarSignetOoc(save);
          }
          if (opts?.dye === "crimson") {
            save.town.cloakDye = "crimson";
            save.town.bladeDye = "amber-flame";
          } else if (opts?.dye === "sivi-blue" || opts?.dye === "sivi") {
            save.town.cloakDye = "sivi-blue";
            save.town.bladeDye = "frost-azure";
          }
          if (
            opts?.stance === "honest" ||
            opts?.stance === "conceal" ||
            opts?.stance === "misdirect"
          ) {
            save.town.intelStance = opts.stance;
          }
          if (opts?.vanguard === "waystone") {
            if (!save.clearedBosses.includes("dew-crown")) {
              save.clearedBosses.push("dew-crown");
            }
          } else if (opts?.vanguard === "assist") {
            save.outlandGateUnlocked = true;
            save.town.eastSlopeDefended = false;
          }
          const resolved =
            opts?.ui === "duel"
              ? { ...this.town.startDuel(save), plane: "exterior" as const }
              : opts?.vanguard === "assist" && (spot === "gate" || !spot)
                ? { x: -680, y: 1190, plane: "exterior" as const, facing: 1 as const }
                : this.town.resolvePreviewSpot(spot);
          if (opts?.ui !== "duel") {
            this.town.reset(resolved.plane, true, save);
          }
          if (opts?.sheathed) {
            sheathSword(this.town.etiquette);
            this.town.etiquette.sheathNoticeShown = true;
          }
          save.town.plane = resolved.plane;
          this.x = resolved.x;
          this.y = resolved.y;
          this.facing = resolved.facing;
          this.vx = 0;
          this.vy = 0;
          this.onGround = true;
          this.hp = this.maxHp;
          this.safe = { x: resolved.x, y: resolved.y };
          this.lastRoom = 0;
          this.applyOutlandBounds(true);
          if (
            typeof opts?.wanted === "number" &&
            [1, 2, 3].includes(opts.wanted)
          ) {
            this.town.setWantedPreview(
              opts.wanted as TownWantedOocLevel,
              this.x,
              save,
            );
            if (opts.wanted === 3) {
              this.town.wanted.ballista.phase = "aim";
              this.town.wanted.ballista.phaseAt = this.clock - 0.85;
              this.town.wanted.ballista.targetX = this.x;
              this.town.wanted.ballista.targetY = this.y - 30;
            }
          }
          townDialog = null;
          townPanel = null;
          if (opts?.ui === "shop" || opts?.ui === "mage") {
            openTownShop(
              opts?.ui === "mage"
                ? "mage"
                : resolved.plane === "tavern"
                  ? "tavern"
                  : resolved.plane === "sewer"
                    ? "blackmarket"
                    : "blacksmith",
            );
          } else if (opts?.ui === "bounty") {
            openTownBounties();
          } else if (opts?.ui === "fence") {
            grantTownStolenLootParody(save, "royal-silverware");
            openTownFence();
          } else if (opts?.ui === "stealth") {
            this.town.stealth.suspicion = 58;
            this.town.stealth.clerkState = "dozing";
          } else if (opts?.ui === "intel") {
            chaosGrantTownIntel(save, "manor-tariff-ledger");
            openTownIntel(resolved.plane === "manor" ? "manor" : "blackmarket");
          } else if (opts?.ui === "npc") {
            openTownNpcDialog(
              resolved.plane === "tavern"
                ? "hero-captain"
                : resolved.plane === "sewer"
                  ? "sewer-broker"
                  : resolved.plane === "manor"
                    ? "manor-clerk"
                    : "blacksmith-ulf",
            );
          } else if (opts?.ui === "scry") {
            save.moonMirror = true;
            const scrySpot =
              findNearbyScrySpot(resolved.x, resolved.y, resolved.plane) ??
              TOWN_SCRY_SPOTS.find((s) => s.plane === resolved.plane) ??
              TOWN_SCRY_SPOTS[1];
            this.town.triggerScryFx(
              resolved.x,
              resolved.y,
              scrySpot.targetX,
              scrySpot.targetY,
            );
            const added = chaosGrantTownIntel(save, scrySpot.intelId);
            openTownScryDialog(scrySpot, added);
          } else if (spot === "belfry-scry" && opts?.mirror) {
            save.moonMirror = true;
            this.town.stealth.scrySpotId = "clocktower-overlook";
            this.town.stealth.scryBeamActive = true;
            this.town.stealth.scryProgress = 0.65;
            this.town.stealth.scryTargetX = -2860;
            this.town.stealth.scryTargetY = 1040;
          }
          syncBgm(0);
          return resolved;
        },
        setupRoom0ButterflyPreview: (stance) => {
          save.town = {
            ...(save.town ?? defaultTownOocSave()),
            gateOpened: true,
            intelStance:
              stance === "misdirect"
                ? "misdirect"
                : stance === "conceal"
                  ? "conceal"
                  : "honest",
          };
        },
        spawnMorgaPreview: (phase2, pose) => {
          this.morgaArt ??= new MorgaArt(this);
          const enableP2 = Boolean(phase2 || pose === "phase2" || pose === "awaken");
          this.morga = createUnhingedMorgaBoss({
            difficulty: save.difficulty ?? selectedDifficulty,
            clock: this.clock,
            phase2: enableP2,
          });
          if (this.morga) {
            const b = this.morga;
            b.facing = 1;
            if (pose === "sleep") {
              b.phase = "sleep";
            } else if (pose === "hammer-warn") {
              b.phase = "hammer-warn";
              b.phaseAt = this.clock - 0.55;
            } else if (pose === "hammer-slam") {
              b.phase = "hammer-slam";
              b.phaseAt = this.clock - 0.14;
            } else if (pose === "sweep") {
              b.phase = "sweep-warn";
              b.parryOpen = true;
              b.phaseAt = this.clock - 0.48;
            } else if (pose === "pillars") {
              b.phase = "furnace-pillars";
              b.pillarTargets = [b.x + 150, b.x + 290];
              b.phaseAt = this.clock - 0.18;
            } else if (pose === "meteor") {
              b.phase = "meteor-cleave";
              b.y = b.arena.floor - 130;
              b.phaseAt = this.clock - 0.22;
            } else if (pose === "beam") {
              b.phase = "rift-beam";
              b.beamDir = 1;
              b.phaseAt = this.clock - 0.35;
            } else if (pose === "awaken") {
              b.phase = "awaken";
              b.phaseAt = this.clock - 0.45;
            } else if (pose === "broken") {
              b.phase = "chain-broken";
              b.phaseAt = this.clock - 0.4;
              b.until = this.clock + 12;
            } else if (pose === "bound") {
              b.phase = "bound";
              b.phaseAt = this.clock - 0.4;
              b.until = this.clock + 12;
            } else {
              b.phase = enableP2 ? "stalk" : "intro";
              b.phaseAt = this.clock;
              b.until = this.clock + 0.8;
            }
          }
        },
        setElvenGateRoyalState: () => {
          save.bestiary["boss:elf-princess"] = Math.max(
            1,
            save.bestiary["boss:elf-princess"] ?? 0,
          );
          save.outlandSeal = true;
          this.elvenGatePulseAt = this.clock;
        },
        startMoonDeerPreview: (variant) => {
          if (variant === "princess" || variant === "both") {
            save.bestiary["boss:elf-princess"] = Math.max(
              1,
              save.bestiary["boss:elf-princess"] ?? 0,
            );
          }
          if (variant === "morga" || variant === "both") {
            save.outlandSeal = true;
          }
          if (variant === "outland-flee") {
            save.outlandGateUnlocked = true;
            save.outlandSeal = false;
            save.beads = Array.from({ length: 52 }, (_, i) => `bead-prev-${i}`);
            save.bestGrades = { r0: "B", r1: "B" };
          } else if (variant === "elf-guards") {
            save.bestiary["elite:elf-shield"] = 2;
            save.bestiary["elite:elf-chanter"] = 1;
            save.logs.push(
              "拉法瑞尔山前残笺：铁门立于西维王国拉法瑞尔山前，六重庭园隐于山后。",
            );
            save.difficulty = "challenge";
          } else if (variant === "witch") {
            save.bestiary["elite:rift-witch"] = 1;
            save.lenses = Array.from({ length: 14 }, (_, i) => `lens-${Math.floor(i / 4)}-${i % 4}`);
            save.boons = ["wind-feather", "aerial-grace", "mirror-riposte", "flash-step"];
          } else if (variant === "final") {
            save.clearedBosses = ["dew-crown", "twin", "mirror", "final"];
            save.stones = [0, 1, 2];
            save.elapsed = 25 * 60_000;
          } else if (variant === "speedrun") {
            save.clearedBosses = ["dew-crown", "twin"];
            save.elapsed = 4 * 60_000;
          } else if (variant === "town") {
            save.town = {
              ...(save.town ?? defaultTownOocSave()),
              gateOpened: true,
              bellRung: true,
              talkedNpcs: ["guard-east-1", "bartender-bren"],
            };
          } else if (variant === "town-chaos") {
            save.town = {
              ...(save.town ?? defaultTownOocSave()),
              gateOpened: true,
              wantedPeak: 3,
              captainRepelled: true,
              rolandDuelWon: true,
              gateSlams: 1,
            };
          }
          save.moonDeerMet = false;
          save.moonMirror = false;
          startMoonDeerCutscene(this);
        },
        openChaosPmPreview: (modal) => {
          forceChaosHotfix(this.chaosPm, save, this.clock, 0);
          ensureChaosSave(save).consecutiveDeaths = 2;
          if (modal === "wheelchair") {
            maybeTriggerWheelchairPopup(this.chaosPm, save);
          } else {
            openDewLoanPopup(this.chaosPm);
          }
          render();
        },
        openChaosM2Preview: () => {
          const c = ensureChaosSave(save);
          c.weaponEnhanceLevel = 8;
          c.weaponBrokenSmoke = false;
          c.hotfixImmune = true;
          for (const bId of [
            "chaos-tri-wave",
            "chaos-coin-parry",
            "chaos-fake-potion",
            "chaos-debt-blade",
          ] as const) {
            if (!save.boons.includes(bId)) save.boons.push(bId);
          }
          this.activeMutator = rollRoomMutator(0, 2);
          this.hp = 1;
          this.energy = 100;
          this.drunkUntil = this.clock + 25;
          this.frenzyUntil = this.clock + 12;
          forceChaosHotfix(this.chaosPm, save, this.clock, 2);
          toast("M2 数值狂潮实战态已载入：双刃房间词条 + 强化+8 + 微醺霸体 + 1血狂暴！");
          render();
        },
        openChaosM3Preview: (mode) => {
          forceChaosHotfix(this.chaosPm, save, this.clock, 1);
          if (mode === "fakedeath") {
            const finalBoss = this.bosses.find((b) => b.bossId === "final");
            if (finalBoss) {
              this.x = finalBoss.arena.x - 160;
              this.y = finalBoss.arena.y;
              finalBoss.hp = 0;
              maybeTriggerFinalFakeDeath(finalBoss, this.finalFakeDeath, this.clock);
            }
            toast("终幕伪结局演出中：再过三秒就要复活二阶段啦！");
          } else if (mode === "serena-grudge") {
            this.x = 760;
            this.y = GROUND_Y;
            triggerSerenaGrudgeFlag(save);
            this.serenaGrudgeRt.phase = "bind";
            this.serenaGrudgeRt.phaseUntil = this.clock + 10;
            this.serenaGrudgeRt.bannerText =
              "🌙 塞蕾娜：敢把精灵的事抖给西维人？给我定住！（三次定→假放→再定，快去垂星界关道歉）";
            this.snaredUntil = this.clock + 10;
            toast("塞蕾娜月环记仇中 · 前往第五幕垂星界关按 F 诚恳道歉可解除！");
          } else if (mode === "assassin30") {
            const pos = this.town.resolvePreviewSpot("west-assassin");
            save.town = { ...(save.town ?? defaultTownOocSave()), gateOpened: true, plane: pos.plane };
            this.town.plane = pos.plane;
            this.x = pos.x;
            this.y = pos.y;
            this.town.westAssassin.chaosExtensionEnabled = true;
            this.town.westAssassin.chaosExtended = true;
            this.town.westAssassin.totalSlashes = 30;
            this.town.westAssassin.phase = "active";
            this.town.westAssassin.slashIndex = 24;
            this.town.westAssassin.parryCount = 24;
            toast("好评如潮，策划现场加更 10 刀变 30 连！");
          } else {
            this.x = 740;
            this.y = GROUND_Y;
            this.chaosPm.loan.active = true;
            this.chaosPm.loan.expiresAt = this.clock - 1;
            this.chaosPm.loan.defaultedThisFight = true;
            this.royalCavalry = [
              spawnRoyalCavalry({
                id: "cav-preview",
                source: "debt",
                heroX: this.x,
                heroY: this.y,
                facing: 1,
                now: this.clock,
              }),
            ];
            this.royalCavalry[0]!.x = this.x - 210;
            this.royalCavalry[0]!.phase = "charge";
            this.royalCavalry[0]!.until = this.clock + 10;
            toast("🐎 高利贷逾期！西维王国重骑兵破门讨债突袭中！（右键招架坠马 / 命中挑飞上天）");
          }
          this.onGround = true;
          this.vx = 0;
          this.vy = 0;
          this.safe = { x: this.x, y: this.y };
          render();
        },
        openChaosXmasPreview: (mode) => {
          markDecreeRepealed(save);
          this.freezePreviewAi = false;
          this.deathScreen = null;
          this.decreePopupVisible = false;
          this.enemies = [];
          resetChristmasRuntime(this.xmasRt);
          if (mode === "town-tank") {
            const pos = this.town.resolvePreviewSpot("market");
            save.town = {
              ...(save.town ?? defaultTownOocSave()),
              gateOpened: true,
              plane: pos.plane,
            };
            this.town.plane = pos.plane;
            this.x = -1580;
            this.y = townGroundYAt(this.x);
            this.applyOutlandBounds(true);
            ensureChaosSave(save).armoredTankCaptured = true;
            this.tankRt.mounted = true;
            this.invulnUntil = this.clock + 3.0;
            void this.ensureEdgeArmoryReady("tank");
            escalateTownImmediateMax(this.town.wanted, this.x, this.clock, save);
          } else {
            this.x = 390;
            this.y = GROUND_Y;
            this.enemies = [
              createCrossBorderElfEnemy({
                role: "elf-blade",
                id: "xmas-prev-1",
                x: 530,
                floorY: GROUND_Y,
                difficulty: save.difficulty ?? selectedDifficulty,
                now: this.clock,
                heroX: this.x,
              }),
              createCrossBorderElfEnemy({
                role: "elf-archer",
                id: "xmas-prev-2",
                x: 660,
                floorY: GROUND_Y,
                difficulty: save.difficulty ?? selectedDifficulty,
                now: this.clock,
                heroX: this.x,
              }),
            ];
          }
          activateChristmasEasterEgg(this.xmasRt, {
            heroX: this.x,
            heroY: this.y,
            floorYAt: (px) => (isInTown(px) ? townGroundYAt(px) : GROUND_Y),
            now: this.clock,
            force: true,
          });
          // Place Santa Sleigh right above the visible viewport for immediate spectacle
          this.xmasRt.sleigh.active = true;
          this.xmasRt.sleigh.dir = 1;
          this.xmasRt.sleigh.vx = 230;
          this.xmasRt.sleigh.x = this.x - 160;
          this.xmasRt.sleigh.y = this.y - 260;
          this.xmasRt.sleigh.dropsLeft = 3;
          this.xmasRt.sleigh.nextDropAt = this.clock + 0.35;
          this.onGround = true;
          this.vx = 0;
          this.vy = 0;
          this.safe = { x: this.x, y: this.y };
          sfx.play("xmasJingle");
          render();
        },
        openChaosM4Preview: (mode) => {
          markDecreeRepealed(save);
          this.freezePreviewAi = mode === "decree" || mode === "nuke";
          this.decreePopupVisible = false;
          this.deathScreen = null;
          this.overtierNukeActive = false;
          this.enemies = [];
          if (mode === "decree") {
            this.x = 640;
            this.y = GROUND_Y;
            this.decreePopupVisible = true;
            toast("星穹王庭红头文件通告已弹出！");
          } else if (mode === "nuke") {
            this.x = 1280;
            this.y = GROUND_Y;
            this.deathScreen = buildMcDeathScreen({
              cause: "elenora-overtier",
              rng: () => 0,
            });
          } else if (mode === "gta5" || mode === "gta5-rage") {
            this.x = 760;
            this.y = GROUND_Y;
            this.town.wanted.chaosCrossBorderEnabled = true;
            resetAirshipRuntime(this.airshipRt);
            escalateToCrossBorder(this.town.wanted, 5, this.x, this.clock, save);
            activateAirshipSupport(this.airshipRt, 5, this.x, this.y, this.clock);
            this.airshipRt.x = this.x - 40;
            this.airshipRt.y = this.y - 360;
            this.airshipZoom = 0.86;
            this.spawnCrossBorderSquad(8, this.clock);
            this.crossBorderReinforceAt = this.clock + 5.0;
            if (mode === "gta5-rage") {
              this.airshipRt.waveNumber = 1;
              this.airshipRt.hadTroopersThisWave = true;
              this.airshipRt.phase = "berserk-barrage";
              this.airshipRt.berserkUntil = this.clock + 12.0;
              this.airshipRt.nextShellAt = this.clock;
              this.airshipRt.lastBroadcast =
                "🔥 ★5 海陆空地毯洗地！浮空艇无差别炮击地上精灵小队！";
              toast(this.airshipRt.lastBroadcast);
            } else {
              this.airshipRt.phaseUntil = this.clock + 0.05;
              toast("★★★★★ 海陆空跨国混战！星露领浮空艇已携精灵两小队追杀至庭院！");
            }
          } else if (mode === "gta4-rage") {
            const pos = this.town.resolvePreviewSpot("market");
            save.town = {
              ...(save.town ?? defaultTownOocSave()),
              gateOpened: true,
              plane: pos.plane,
            };
            this.town.plane = pos.plane;
            this.x = pos.x;
            this.y = pos.y;
            this.town.wanted.chaosCrossBorderEnabled = true;
            resetAirshipRuntime(this.airshipRt);
            escalateTownImmediateMax(this.town.wanted, this.x, this.clock, save);
            escalateToCrossBorder(this.town.wanted, 4, this.x, this.clock, save);
            activateAirshipSupport(this.airshipRt, 4, this.x, this.y, this.clock);
            this.airshipRt.x = this.x - 20;
            this.airshipRt.y = this.y - 360;
            this.airshipZoom = 0.86;
            this.airshipRt.waveNumber = 1;
            this.airshipRt.hadTroopersThisWave = true;
            this.airshipRt.phase = "berserk-barrage";
            this.airshipRt.berserkUntil = this.clock + 12.0;
            this.airshipRt.nextShellAt = this.clock;
            this.airshipRt.lastBroadcast =
              "🔥 星露领浮空艇舰长杀红眼：「空突小队全灭？！去他娘的附带损伤！舰载魔力主炮全口径向下洗地 12 秒！！」";
            toast(this.airshipRt.lastBroadcast);
          } else {
            const pos = this.town.resolvePreviewSpot("market");
            save.town = {
              ...(save.town ?? defaultTownOocSave()),
              gateOpened: true,
              plane: pos.plane,
            };
            this.town.plane = pos.plane;
            this.x = pos.x;
            this.y = pos.y;
            this.town.wanted.chaosCrossBorderEnabled = true;
            resetAirshipRuntime(this.airshipRt);
            escalateToCrossBorder(this.town.wanted, 4, this.x, this.clock, save);
            const airMsg = activateAirshipSupport(
              this.airshipRt,
              4,
              this.x,
              this.y,
              this.clock,
            );
            this.airshipRt.x = this.x + 20;
            this.airshipRt.y = this.y - 360;
            this.airshipZoom = 0.86;
            this.airshipRt.phaseUntil = this.clock + 0.05;
            toast(airMsg);
          }
          this.onGround = true;
          this.vx = 0;
          this.vy = 0;
          this.safe = { x: this.x, y: this.y };
          render();
        },
        openChaosAgentPreview: (mode, npcId) => {
          triggerSerenaRudeFirstMeet(save);
          this.deathScreen = null;
          this.enemies = [];
          this.secretService = createSecretServiceRuntime();
          const chosenId = npcId || "villager-mira";
          const target =
            TOWN_NPC_PLACEMENTS.find((n) => n.id === chosenId) ??
            TOWN_NPC_PLACEMENTS.find((n) => n.id === "villager-mira")!;
          save.town = {
            ...(save.town ?? defaultTownOocSave()),
            gateOpened: true,
            plane: target.plane,
          };
          this.town.plane = target.plane;
          this.wasInTownForSecretService = true;
          this.applyOutlandBounds(true);
          if (mode === "death") {
            const spot = this.town.resolvePreviewSpot("market");
            this.x = spot.x;
            this.y = spot.y;
            this.facing = 1;
            this.deathScreen = buildMcDeathScreen({
              cause: "secret-service",
              killerName: target.name,
              rng: () => 0,
            });
          } else if (mode === "combat") {
            this.x = target.x - 135;
            this.y = target.y;
            this.facing = 1;
            this.secretService.phase = "combat";
            this.secretService.targetNpcId = target.id;
            this.secretService.targetNpcName = target.name;
            this.secretService.targetPlane = target.plane;
            this.secretService.targetX = target.x;
            this.secretService.targetY = target.y;
            const agent = createSecretServiceAgentEnemy({
              id: `secret-service-preview-${target.id}`,
              npcId: target.id,
              npcName: target.name,
              x: target.x,
              y: target.y,
              plane: target.plane,
              difficulty: save.difficulty ?? selectedDifficulty,
              now: this.clock,
              heroX: this.x,
            });
            this.secretService.agentEnemyId = agent.id;
            this.enemies.push(agent);
            forceDrawSword(this.town.etiquette, this.clock);
            const ssOverlay = buildSecretServiceArtOverlay(this.secretService, this.clock);
            this.town.setSecretServiceVisualState(target.id, ssOverlay);
            toast(`⚔ 精灵王庭特勤已撕下『${target.name}』的伪装！0.28s 极限起手 HIT！`);
          } else {
            this.x = target.x - 148;
            this.y = target.y;
            this.facing = 1;
            armSecretServiceForTownVisit(
              this.secretService,
              save,
              this.clock,
              undefined,
              target.id,
              () => 0,
              true,
            );
            const ssOverlay = buildSecretServiceArtOverlay(this.secretService, this.clock);
            this.town.setSecretServiceVisualState(null, ssOverlay);
            toast(`🔍 注意『${target.name}』头顶的传讯魔法微破绽——靠近或按 F 对话将触发特勤 HIT！`);
          }
          this.onGround = true;
          this.vx = 0;
          this.vy = 0;
          this.safe = { x: this.x, y: this.y };
          render();
        },
        openChaosV11Preview: (mode) => {
          this.deathScreen = null;
          this.enemies = [];
          this.x = 760;
          this.y = GROUND_Y;
          this.facing = 1;
          this.onGround = true;
          this.vx = 0;
          this.vy = 0;
          this.safe = { x: this.x, y: this.y };
          this.gardenTrapRt = createGardenTrapRuntime(this.clock);
          this.etiquetteRt = createRoyalEtiquetteRuntime();
          this.patrolRt = createRoyalPatrolRuntime(this.clock);
          if (mode === "etiquette") {
            const ch = ensureChaosSave(save);
            ch.serenaTraitorBetrayal = true;
            ch.serenaAnger = 6;
            startRoyalEtiquette(
              this.etiquetteRt,
              save,
              this.x,
              this.y,
              this.clock,
              "吃里扒外泄密给西维",
            );
          } else if (mode === "law") {
            startRoyalLawProclamationPreview(
              this.etiquetteRt,
              save,
              this.x,
              this.y,
              this.clock,
            );
          } else if (mode === "patrol") {
            ensureChaosSave(save).serenaLawEnacted = true;
            triggerRoyalPatrolDemand(
              this.patrolRt,
              this.x,
              this.y,
              this.clock,
            );
          } else {
            ensureChaosSave(save).serenaAnger = 4;
            triggerGardenTrapImmediate(
              this.gardenTrapRt,
              this.x,
              this.y,
              this.clock,
            );
            this.snaredUntil = this.clock + 2.05;
          }
          render();
        },
        openChaosV12Preview: (mode) => {
          this.deathScreen = null;
          this.enemies = [];
          this.bourneRt = createBourneRuntime();
          this.facing = 1;
          this.onGround = true;
          this.vx = 0;
          this.vy = 0;
          this.lastRoom = 4;
          this.roomBannerAt = -999;

          const placeInTown = (
            plane: "exterior" | "tavern" | "manor" | "sewer",
            px: number,
            py: number,
          ) => {
            save.town = {
              ...(save.town ?? defaultTownOocSave()),
              gateOpened: true,
              plane,
            };
            this.town.reset(plane, true, save);
            this.x = px;
            this.y = py;
            this.applyOutlandBounds(true);
            this.wasInTownForSecretService = true;
          };

          const ch = ensureChaosSave(save);
          if (mode === "scib") {
            placeInTown("manor", -4190, TOWN_MANOR_BASEMENT_Y);
            joinScibNetwork(save, this.bourneRt);
            ch.scibSuspicion = 42;
            ch.serenaDispleasure = 35;
            this.bourneRt.lastSystemNotice =
              "SCIB 西维反情报局地下办事处已就位 · 嫌疑度 42（重点关注 · 扣 20% 押金）";
          } else if (mode === "brawl") {
            placeInTown("tavern", -2890, TOWN_STREET_Y);
            triggerSpecificTownEvent(
              save,
              this.bourneRt,
              "balance-designer-oops",
              this.clock,
            );
            triggerTavernIntelBrawl(save, this.bourneRt, this.clock);
          } else if (mode === "polygraph") {
            placeInTown("manor", -4190, TOWN_MANOR_BASEMENT_Y);
            ch.scibJoined = true;
            ch.scibSuspicion = 68;
            ch.serenaDispleasure = 48;
            stepBourneRuntime(save, this.bourneRt, this.clock + 1, true, () => 0.1);
          } else if (mode === "cooperation") {
            placeInTown("exterior", -2100, TOWN_STREET_Y);
            ch.scibJoined = true;
            ch.intelFakeExposedScib = 1;
            ch.intelFakeExposedCourt = 0;
            ch.scibSuspicion = 74;
            ch.serenaDispleasure = 72;
            this.bourneRt.coopShown = false;
            forceResolveFallout(
              save,
              this.bourneRt,
              {
                id: "prev-coop",
                triggerAt: 0,
                kind: "fake-exposure",
                commodityId: "serena-fears-sister",
                commodityTitle: "塞蕾娜害怕姐姐的证据",
                buyer: "court",
                refundCoins: 0,
                isDeerJoke: true,
              },
              this.clock,
            );
          } else {
            placeInTown("manor", -4190, TOWN_MANOR_BASEMENT_Y);
            save.moonDeerMet = true;
            save.moonMirror = true;
            save.clearedBosses = ["dew-crown", "twin"];
            save.beadCoins = 88;
            ch.scibJoined = true;
            ch.intelRevenue = 140;
            ch.scibSuspicion = 36;
            ch.serenaDispleasure = 52;
            triggerSpecificTownEvent(
              save,
              this.bourneRt,
              "balance-designer-oops",
              this.clock,
            );
            this.bourneRt.terminalOpen = true;
            this.bourneRt.terminalTab = "intel";
            evaluateBourneAchievements(save, this.bourneRt, this.clock);
          }
          this.safe = { x: this.x, y: this.y };
          render();
        },
        openChaosV13Preview: (mode) => {
          this.deathScreen = null;
          this.enemies = [];
          this.labRt = createLabRuntime();
    this.tankBoss = createTankBossRuntime(save.difficulty ?? selectedDifficulty);
    this.tankRt = createPlayerTankRuntime();
    this.tankShells = [];
    this.tankFx = [];
    this.tankGravityUntil = -999;
    this.inqRt = createInquisitionRuntime();
          this.x = 760;
          this.y = GROUND_Y;
          this.facing = 1;
          this.onGround = true;
          this.vx = 0;
          this.vy = 0;
          this.lastRoom = 4;
          this.roomBannerAt = -999;
          const ch = ensureChaosSave(save);
          if (mode === "mirror") {
            triggerMirrorConfiscation(save, this.labRt, this.bourneRt, this.clock);
          } else if (mode === "crown") {
            this.labRt.royalCrownUntil = this.clock + 20;
            ch.labEquippedRelics = ["royal-crown", "time-watch"];
            this.labRt.pendingPopup = {
              kind: "crown-usurpation",
              title: "非法王权僭越 · 塞蕾娜亲自查岗",
              subtitle: "「摘下来。本殿下只说一次。」",
              body: "晨雾或庭院空气瞬间凝结，月之王女死死盯着你头顶那顶从黑市拼装的歪斜纸板皇冠：",
              serenaLine: "塞蕾娜：「本殿下还没死呢，你戴什么皇冠？！」",
            };
          } else if (mode === "death") {
            this.deathScreen = buildMcDeathScreen({
              cause: "lab-annihilation-core",
              rng: () => 0,
            });
          } else if (mode === "combo-macro") {
            ch.labEquippedRelics = ["combo-macro", "time-watch"];
            ch.labActiveSlot = 0;
            this.labRt.comboMacroUntil = this.clock + 12;
            this.labRt.enemyMacroUntil = this.clock + 6;
            this.labRt.enemyMacroRate = 2.2;
            this.invulnUntil = this.clock + 4;
            this.enemies = [
              createCrossBorderElfEnemy({
                role: "elf-blade",
                id: "combo-prev-1",
                x: 890,
                floorY: GROUND_Y,
                difficulty: save.difficulty ?? selectedDifficulty,
                now: this.clock,
                heroX: this.x,
              }),
              createCrossBorderElfEnemy({
                role: "elf-archer",
                id: "combo-prev-2",
                x: 1000,
                floorY: GROUND_Y,
                difficulty: save.difficulty ?? selectedDifficulty,
                now: this.clock,
                heroX: this.x,
              }),
              createCrossBorderElfEnemy({
                role: "elf-shield",
                id: "combo-prev-3",
                x: 1110,
                floorY: GROUND_Y,
                difficulty: save.difficulty ?? selectedDifficulty,
                now: this.clock,
                heroX: this.x,
              }),
            ];
            toast("⚡ 12 号宝具《劣等无限连宏核心》已激活！连按 Q 畅搓无限折光穿枝（注意头顶冒红 Wi-Fi 的蹭网敌群）！");
          } else if (mode === "resonance") {
            ch.labEquippedRelics = ["time-watch", "causal-boots"];
            ch.labInstability = 92;
            ch.labOverload = true;
            this.labRt.timeWatchUntil = this.clock + 12;
            this.labRt.causalBootsUntil = this.clock + 12;
            this.labRt.royalCrownUntil = this.clock + 12;
            this.labRt.outOfControlUntil = this.clock + 18;
            this.labRt.nextAutoFireAt = this.clock + 5;
            this.labRt.resonanceBanner =
              "共振事故 · 【超速时间回弹】：怀表与超越靴互相撕扯时空线！持灯者速度 300% 且无刹车！";
            this.labRt.resonanceBannerUntil = this.clock + 12;
            toast("🚨 魔法科研部门已经失去对实验的控制！跨宝具共振实机运转中！");
          } else {
            ch.labInstability = 48;
            grantInstituteRep(save, "sivi-academy", 22);
            grantInstituteRep(save, "blackmarket-lab", 18);
            grantLabData(save, "lab-normal-report", 2);
            grantLabData(save, "lab-anomaly-report", 1);
            grantLabData(save, "lab-catastrophe-report", 1);
            this.labRt.workbenchOpen = true;
            this.labRt.workbenchTab = "relics";
          }
          this.safe = { x: this.x, y: this.y };
          render();
        },
        suppressRoomBanner: () => {
          this.lastRoom = 4;
          this.roomBannerAt = -999;
        },
        resetFraming: () => this.framing.reset(),
        renderHud: () => render(),
      });
    }
  }
  clearInput() {
    this.doll.clearBuffer();
    this.skills.clearBuffer();
    this.pendingKeys.clear();
    // A suspended render loop can retain DOM events across both menu toggles.
    // Reset the manager queue as well as key state so old actions cannot replay.
    const manager = this.input.keyboard?.manager;
    if (manager)
      (manager as unknown as { queue: KeyboardEvent[] }).queue.length = 0;
    this.input.keyboard?.resetKeys();
    for (const name of ["ATTACK", "PARRY"]) {
      const key = this.keys[name] as unknown as {
        isDown: boolean;
        _justDown: boolean;
      };
      if (key) key.isDown = key._justDown = false;
    }
    this.jumpAt = -999;
    this.bindInputAt = -999;
    this.dashInputAt = -999;
    this.dropUntil = -999;
    this.dropIndex = -1;
    this.jumpCuttable = false;
    this.downHoldAt = -1;
    this.accumulator = 0;
  }
  resetWorld() {
    this.training = !save.skillTutorial;
    this.trainingHits.clear();
    this.chaosPm = createChaosPmRuntime();
    this.activeMutator = rollRoomMutator(0, ++this.chaosMutatorSeed);
    this.mutatorCoinTimer = 0;
    this.drunkUntil = -999;
    this.frenzyUntil = -999;
    this.royalCavalry = [];
    this.townSwordDrawnSec = 0;
    this.townCavalrySpawnAt = -999;
    this.finalFakeDeath = createFinalFakeDeathState();
    resetSerenaGrudgeForFight(this.serenaGrudgeRt, this.clock);
    this.secretService = createSecretServiceRuntime();
    this.gardenTrapRt = createGardenTrapRuntime(this.clock);
    this.etiquetteRt = createRoyalEtiquetteRuntime();
    this.patrolRt = createRoyalPatrolRuntime(this.clock);
    this.bourneRt = createBourneRuntime();
    this.pendingBossIntel = null;
    this.tauntBubbleUntil = -999;
    this.labRt = createLabRuntime();
    this.tankBoss = createTankBossRuntime(save.difficulty ?? selectedDifficulty);
    this.tankRt = createPlayerTankRuntime();
    this.tankShells = [];
    this.tankFx = [];
    this.tankGravityUntil = -999;
    this.inqRt = createInquisitionRuntime();
    this.pendingCodexDoodleWrath = false;
    this.lastPhysicalGateOffenseAt = -999;
    this.wasInTownForSecretService = false;
    this.overtierNukeActive = false;
    this.overtierNukeAt = -999;
    this.deathScreen = null;
    this.decreePopupVisible = false;
    this.playElapsedSec = 0;
    this.crossBorderReinforceAt = -999;
    resetAirshipRuntime(this.airshipRt);
    this.airshipZoom = 1;
    this.decreePatrolNextAt = 28;
    this.lastDamageCause = { cause: "generic" };
    this.cameras?.main?.setZoom(1);
    if (this.town) {
      this.town.westAssassin.chaosExtensionEnabled = true;
      this.town.wanted.chaosBallistaTriple = true;
      this.town.wanted.chaosSuperArmor = true;
      this.town.wanted.chaosCrossBorderEnabled = true;
    }
    this.spawnBosses();
    this.collectedStamp = -1;
    this.pickupAt = -999;
    this.pickupCount = 0;
    this.pickupSoundAt = -999;
    this.windTurns = {};
    this.guideKey = "";
    this.windRide = null;
    this.guideCacheAt = -999;
    this.framing.reset();
    this.effects?.reset();
    this.resetAnimations();
    this.regionSeen.clear();
    this.lastGround = -999;
    this.elvenGatePulseAt = -999;
    this.elvenGazeUntil = -999;
    this.lastCameraRegion = "";
    this.saveClock = 0;
    this.label?.setVisible(false);
    this.started = true;
    this.clock = 0;
    resetChristmasRuntime(this.xmasRt);
    if (!new URLSearchParams(typeof window !== "undefined" ? window.location.search : "").has("scene")) {
      const xInit = activateChristmasEasterEgg(this.xmasRt, {
        heroX: this.x,
        heroY: this.y,
        floorYAt: (px) => (isInTown(px) ? townGroundYAt(px) : GROUND_Y),
        now: 0,
        forceOverride: getActiveCloudLiveOps()?.holidays?.christmas ?? "auto",
      });
      if (xInit.activated && xInit.announcement) {
        sfx.play("xmasJingle");
        toast(xInit.announcement);
      }
    }
    this.launchAt = -999;
    this.hitPause = 0;
    this.attackStyle = 0;
    this.stride = 0;
    this.turnAt = -999;
    this.brakeAt = -999;
    this.previousMove = 0;
    this.airJumps = this.stats.maxAirJumps;
    this.airJumpAt = -999;
    this.dashLungeAt = -999;
    this.healAt = -999;
    this.riposteUntil = -999;
    this.riposteSwingAt = -999;
    this.riposteSwingId = undefined;
    this.speedBoostUntil = -999;
    this.dewShield = 0;
    this.postDashUntil = -999;
    this.wasDashing = false;
    this.springAt.clear();
    this.clearFloats();
    this.clearTransientCombat();
    this.princessTriggered.clear();
    this.brokenProps.clear();
    this.encounterMetrics = undefined;
    this.activeRematch = undefined;
    this.purgeMirageClones();

    this.hp = this.maxHp;
    this.energy = 100;
    this.vx = 0;
    this.vy = 0;
    this.hurtAt = -999;
    this.invulnUntil = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.strikeAt = -999;
    this.freezePreviewAi = false;
    this.previewLotusPose = null;
    this.previewLotusCycleAt = -999;
    this.terrainPreviewMode = undefined;
    this.support = undefined;
    this.wallContact = undefined;
    this.attackAt = -999;
    this.dashAt = -999;
    this.bindAt = -999;
    this.jumpAt = -999;
    this.groundIndex = -1;
    this.onGround = false;
    const cp =
      save.checkpointAt ??
      (save.checkpoint ? stones[save.checkpoint - 1] : { x: 130, y: GROUND_Y });
    const savedPlane: TownPlane = save.town?.plane ?? "exterior";
    const rawPosition = save.position;
    const position =
      rawPosition &&
      !save.town?.gateOpened &&
      rawPosition.x >= 0 &&
      rawPosition.x < 108
        ? { x: 108, y: rawPosition.y }
        : rawPosition;
    const safePosition =
      position &&
      (isInTown(position.x)
        ? isValidTownPosition(position.x, position.y, savedPlane)
        : allPlatforms.some((p) => {
            if (p.moving) return false;
            if (position.x <= p.x + 15 || position.x >= p.x + p.w - 15)
              return false;
            const baseP = { ...p, y: p.baseY ?? p.y };
            const py =
              baseP.slope || baseP.steps
                ? samplePlatformHeight(baseP, position.x)
                : baseP.y;
            return Math.abs(py - position.y) < 6;
          }))
        ? position
        : null;
    const resolvedPlane: TownPlane =
      safePosition && isInTown(safePosition.x) ? savedPlane : "exterior";
    this.town?.reset(resolvedPlane, !!save.town?.gateOpened, save);
    if (save.town && save.town.plane !== resolvedPlane) {
      save.town.plane = resolvedPlane;
    }
    this.x =
      safePosition?.x ??
      cp.x - (save.checkpointAt ? 0 : save.checkpoint ? 65 : 0);
    this.y = safePosition?.y ?? cp.y;
    this.safe = { x: this.x, y: this.y };
    this.applyOutlandBounds(true);
    this.region = Math.min(
      2,
      Math.max(0, Math.floor(this.x / (ROOM_WIDTH * ROOMS_PER_REGION))),
    );
    this.regionSeen.add(this.region);
    const startRoom = Math.min(
      rooms.length - 1,
      Math.max(0, Math.floor(this.x / ROOM_WIDTH)),
    );
    this.lastRoom = startRoom;
    this.roomBannerIndex = startRoom;
    this.roomBannerAt = 0;
    this.bossTrail.clear();
    allPlatforms.forEach((p, i) => {
      p.baseY ??= p.y;
      p.y = p.baseY;
      p.phase = i;
      p.frozen = 0;
      p.motionTime = 0;
    });
    const makeEnemy = (
      e: CreatureSpawn,
      id: string,
      extra: Partial<Enemy> = {},
    ): Enemy => {
      const support = allPlatforms.find(
        (p) => e.x >= p.x && e.x <= p.x + p.w && Math.abs(p.y - e.y) < 1,
      );
      const elite = e.elite ? ELITES[e.elite] : undefined;
      const baseHp = chaosCreatureTuning(e).baseHp;
      const room = extra.room ?? Math.max(0, Math.floor(e.x / ROOM_WIDTH));
      const hp =
        extra.hp ?? computeEliteMaxHp(baseHp, e.elite, save.difficulty, room);
      return {
        ...e,
        ...extra,
        room,
        home: e.x,
        floor: e.y,
        hp,
        maxHp: hp,
        elite: e.elite,
        eliteName: elite?.name,
        dir: 1,
        bound: 0,
        warn: 0,
        cool: 0,
        id,
        phase: "patrol",
        phaseAt: 0,
        hurtAt: -999,
        diedAt: -999,
        attackDir: 1,
        attackHit: false,
        gait: 0,
        edgeMin: (support?.x ?? e.x - 120) + 12,
        edgeMax: (support ? support.x + support.w : e.x + 120) - 12,
        minX: Math.max(e.x - 90, (support?.x ?? e.x - 120) + 28),
        maxX: Math.min(
          e.x + 90,
          (support ? support.x + support.w : e.x + 120) - 28,
        ),
      };
    };
    // The first twenty ids are bead ids: keep their order for old saves.
    this.enemies = [
      ...enemySpawns.map((e, i) => makeEnemy(e, `enemy-${i}`, { hp: 2 })),
      ...allWildSpawns.map((e, i) =>
        makeEnemy(e, `wild-${i}`, {
          wild: true,
          ambient: true,
          room: e.room,
        }),
      ),
      ...allEncounters.flatMap((a) => {
        const bounds = encounterBounds(a);
        return [a.wave, a.wave2].flatMap((wave, waveIndex) =>
          wave.map((e, i) => {
            const enemy = makeEnemy(e, `wave-${a.id}-${waveIndex + 1}-${i}`, {
              wild: true,
              arena: a.id,
              room: a.room,
              wave: waveIndex + 1,
              dormant: true,
            });
            enemy.edgeMin = Math.max(enemy.edgeMin ?? bounds.left, bounds.left);
            enemy.edgeMax = Math.min(
              enemy.edgeMax ?? bounds.right,
              bounds.right,
            );
            enemy.minX = Math.max(enemy.minX, enemy.edgeMin + 16);
            enemy.maxX = Math.min(enemy.maxX, enemy.edgeMax - 16);
            return enemy;
          }),
        );
      }),
    ];
    this.encountered.clear();
    this.secondWave.clear();
    this.encounterCleared.clear();
    this.lockedEncounter = undefined;
    this.gateToastAt = -999;
    this.killStreak = 0;
    this.lastKillAt = -999;
    this.streakToasted = 0;
    this.beads = [];
    platforms.forEach((p, i) => {
      for (let j = 0; j < (p.w > 300 ? 4 : 2); j++)
        this.beads.push({
          x: p.x + 45 + j * 65,
          y: p.y - 55,
          id: beadId(p, i, j),
        });
    });
    this.totalBeads = new Set([
      ...save.beads,
      ...this.beads.map((b) => b.id),
      ...this.enemies.filter((e) => !e.wild).map((e) => e.id),
      ...this.enemies
        .filter((e) => e.elite && ELITES[e.elite].dropBead)
        .map((e) => `elite-${e.id}`),
      ...BOSS_ORDER.map((id) => `boss-${id}`),
      ...allEncounters.flatMap((a) => [0, 1, 2].map((k) => `grade-${a.id}-${k}`)),
      ...Array.from({ length: 10 }, (_, k) => `princess-bead-${k}`),
    ]).size;
    this.clearInput();
  }
  down(k: string) {
    return this.keys[k].isDown;
  }
  pressed(k: string) {
    const queued = this.pendingKeys.delete(k);
    const direct = Phaser.Input.Keyboard.JustDown(this.keys[k]);
    return queued || direct;
  }
  update(_t: number, delta: number) {
    if (document.hidden) {
      syncBgm(0);
      return;
    }
    const nowRealMs =
      typeof performance !== "undefined" ? performance.now() : 0;
    if (nowRealMs >= this.frameSyncNextMs) {
      this.frameSyncNextMs = nowRealMs + 2000;
      this.syncViewportMetrics("tick");
    }
    if (nowRealMs >= this.pulseRefreshNextMs) {
      this.pulseRefreshNextMs = nowRealMs + 45000;
      void fetchWorldPulse();
    }
    if (chaosDisclaimerOpen) {
      syncBgm(0);
      this.draw(0);
      return;
    }
    if (isEdgeHardLocked() || this.frameMetrics.hardLocked) {
      this.clearInput();
      syncBgm(0);
      if (!ui.querySelector(".chaos-edge-lock-overlay")) render();
      this.draw(0);
      return;
    }
    syncBgm(Math.min(delta, 100) / 1000);
    if (mode === "play" && townDialog) {
      const dtSec = Math.min(delta, 100) / 1000;
      const wasRevealed = isLineFullyRevealed(townDialog.state);
      const typed = stepDialogueTyping(townDialog.state, dtSec, 38);
      if (typed.state !== townDialog.state) {
        townDialog = { ...townDialog, state: typed.state };
        const activeNode = currentDialogueNode(townDialog.state);
        const nowRevealed = isLineFullyRevealed(townDialog.state);
        if (!wasRevealed && nowRevealed && activeNode?.choices?.length) {
          render();
        } else if (activeNode) {
          const textEl = ui.querySelector<HTMLElement>(".cinema-text");
          if (textEl) {
            textEl.textContent = activeNode.text.slice(
              0,
              townDialog.state.revealedChars,
            );
          }
          if (nowRevealed) {
            const hintEl = ui.querySelector<HTMLElement>(".cinema-hint");
            if (hintEl) hintEl.textContent = "Space / Enter / F / 点击继续 ▸";
          }
        }
      }
      this.draw(0);
      return;
    }
    if (mode === "play" && this.tankRt.canOpener.phase !== "idle") {
      const frameTime = Math.min(delta, 100) / 1000;
      this.clock += frameTime;
      stepTurretFlyPhysics(this.tankRt.modules, frameTime, this.clock);
      const coRes = stepCanOpener(this.tankRt, this.clock);
      if (coRes.dismountAndEtiquette) {
        this.x = Math.max(80, this.tankRt.canOpener.heroGrabX);
        this.vx = 0;
        this.vy = 0;
        this.triggerForcedEtiquette(
          this.tankRt.canOpener.reason || "开坦克挑衅王女",
          TANK_CAN_OPENER_ETIQUETTE_LINE,
        );
      }
      this.draw(frameTime);
      return;
    }
    if (mode === "play" && this.etiquetteRt.phase !== "idle") {
      const frameTime = Math.min(delta, 100) / 1000;
      this.clock += frameTime;
      stepTurretFlyPhysics(this.tankRt.modules, frameTime, this.clock);
      const prevPhase = this.etiquetteRt.phase;
      const eq = stepRoyalEtiquette(this.etiquetteRt, save, this.clock);
      if (eq.executeNow) {
        sfx.play("bossRoar");
        const isCanOpenerRefusal =
          !!save.chaos?.armoredCanOpenerCount &&
          this.etiquetteRt.speakerLine.includes("铁罐头");
        this.executeHeroDefeat(
          null,
          isCanOpenerRefusal ? "tank-can-opener-refusal" : "royal-etiquette-refusal",
        );
        this.draw(frameTime);
        return;
      }
      if (this.etiquetteRt.phase !== prevPhase) {
        persist();
        render();
      }
      this.draw(frameTime);
      return;
    }
    if (
      mode === "play" &&
      (townPanel ||
        scene?.chaosPm?.popup ||
        this.deathScreen ||
        this.decreePopupVisible ||
        this.bourneRt.terminalOpen ||
        this.bourneRt.pendingPopup ||
        this.labRt.workbenchOpen ||
        this.labRt.pendingPopup ||
        this.tankRt.terminalOpen ||
        this.inqRt.dossierOpen ||
        this.inqRt.activeTrial ||
        this.inqRt.tankAuditOpen ||
        this.inqRt.jurisdictionOpen)
    ) {
      this.draw(0);
      return;
    }
    if (
      mode === "play" &&
      !boonChoices &&
      !princessChoice &&
      !this.chaosPm.popup &&
      !this.deathScreen &&
      !this.decreePopupVisible &&
      !this.bourneRt.terminalOpen &&
      !this.bourneRt.pendingPopup &&
      !this.labRt.workbenchOpen &&
      !this.labRt.pendingPopup &&
      !this.tankRt.terminalOpen &&
      !this.inqRt.dossierOpen &&
      !this.inqRt.activeTrial &&
      !this.inqRt.tankAuditOpen &&
      !this.inqRt.jurisdictionOpen
    ) {
      const frameTime = Math.min(delta, 250) / 1000;
      const held = Math.min(frameTime, this.hitPause);
      this.hitPause -= held;
      const real = frameTime - held;
      // A kill plays out in slow motion for a moment.
      const elapsed = this.slowLeft > 0 ? real * 0.3 : real;
      this.slowLeft = Math.max(0, this.slowLeft - real);
      this.accumulator += elapsed;
      save.elapsed += elapsed * 1000;
      this.saveClock += elapsed;
      while (
        this.accumulator >= 1 / 120 &&
        mode === "play" &&
        !princessChoice &&
        !this.chaosPm.popup &&
        !this.deathScreen &&
        !this.decreePopupVisible &&
        this.hitPause <= 0
      ) {
        this.clock += 1 / 120;
        this.step(1 / 120);
        this.accumulator -= 1 / 120;
      }
      if (this.saveClock > 3) {
        persist();
        this.saveClock = 0;
      }
    }
    const activeFrameDt =
      mode === "play" &&
      !boonChoices &&
      !princessChoice &&
      !this.chaosPm.popup &&
      !this.deathScreen &&
      !this.decreePopupVisible
        ? Math.min(0.05, delta / 1000)
        : 0;
    this.draw(activeFrameDt);
    uiClock += delta;
    if (uiClock > 150) {
      uiClock = 0;
      if (
        mode === "play" &&
        !boonChoices &&
        !princessChoice &&
        !moonDeerDialog &&
        !townDialog &&
        !townPanel &&
        !this.chaosPm.popup &&
        !this.deathScreen &&
        !this.decreePopupVisible &&
        !this.bourneRt.terminalOpen &&
        !this.bourneRt.pendingPopup &&
        !this.labRt.workbenchOpen &&
        !this.labRt.pendingPopup &&
        !this.tankRt.terminalOpen &&
        !this.inqRt.dossierOpen &&
        !this.inqRt.activeTrial &&
        !this.inqRt.tankAuditOpen &&
        !this.inqRt.jurisdictionOpen &&
        !worldPulseRt.open &&
        this.etiquetteRt.phase === "idle" &&
        !isEdgeHardLocked()
      ) {
        render();
      } else if (
        mode !== "play" &&
        toastUntil > 0 &&
        performance.now() >= toastUntil
      ) {
        toastUntil = 0;
        ui.querySelector(".toast")?.remove();
      }
    }
  }
  step(dt: number) {
    const now = this.clock;
    if (this.freezePreviewAi && this.terrainPreviewMode) {
      return;
    }
    if (this.overtierNukeActive) {
      this.vx = 0;
      this.vy = 0;
      render();
      if (now - this.overtierNukeAt >= 0.85) {
        this.overtierNukeActive = false;
        this.overtierNukeAt = -999;
        this.executeHeroDefeat(
          this.princess ? pendingPrincessBoonSeed : null,
          "elenora-overtier",
        );
      }
      return;
    }
    if (moonDeerDialog && moonDeerStage) {
      this.x = moonDeerStage.heroX;
      this.y = moonDeerStage.heroY;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = true;
      this.statusPreview = { kind: "snared", intensity: 1, struggle: 0.25 };
      for (const k of [
        "ATTACK",
        "PARRY",
        "T",
        "F",
        "SPACE",
        "SHIFT",
        "V",
        "Q",
        "E",
        "R",
      ]) {
        this.pressed(k);
      }
      const wasRevealed = isLineFullyRevealed(moonDeerDialog);
      const typed = stepDialogueTyping(moonDeerDialog, dt, 34);
      moonDeerDialog = typed.state;
      if (typed.newlyRevealedChars > 0) {
        moonDeerBlipCounter += typed.newlyRevealedChars;
        if (moonDeerBlipCounter >= 3) {
          moonDeerBlipCounter = 0;
          sfx.play("moonBlip", 860 + (moonDeerDialog.revealedChars % 4) * 60);
        }
        const activeNode = currentDialogueNode(moonDeerDialog);
        const nowRevealed = isLineFullyRevealed(moonDeerDialog);
        if (!wasRevealed && nowRevealed && activeNode?.choices?.length) {
          render();
        } else if (activeNode) {
          const textEl = ui.querySelector<HTMLElement>(".cinema-text");
          if (textEl) {
            textEl.textContent = activeNode.text.slice(
              0,
              moonDeerDialog.revealedChars,
            );
          }
          if (nowRevealed) {
            const hintEl = ui.querySelector<HTMLElement>(".cinema-hint");
            if (hintEl) hintEl.textContent = "Space / Enter / F / 点击继续 ▸";
          }
        }
      }
      if (
        moonDeerMirrorBannerUntil >= 0 &&
        now >= moonDeerMirrorBannerUntil &&
        ui.querySelector(".relic-obtain-banner")
      ) {
        moonDeerMirrorBannerUntil = -999;
        render();
      }
      return;
    }
    const previousX = this.x;
    const locked = this.doll.state.active;
    const snared = !locked && now < this.snaredUntil;
    const stunned = !locked && now < this.stunnedUntil;
    const frozen = !locked && !stunned && now < this.frozenUntil;
    const deflected =
      !locked && !stunned && !frozen && now < this.deflectedUntil;
    if (stunned) {
      this.pressed("ATTACK");
      this.pressed("PARRY");
      this.pressed("T");
      this.pressed("F");
      this.pressed("SPACE");
      this.pressed("SHIFT");
      this.pressed("V");
    }
    if (frozen) {
      this.pressed("PARRY");
      this.pressed("T");
      this.pressed("F");
      this.pressed("V");
      if (
        this.pressed("SPACE") ||
        this.pressed("SHIFT") ||
        this.pressed("ATTACK")
      ) {
        this.freezeStruggleCount += 1;
        this.freezeStruggleAt = now;
        this.effects.burst(this.x, this.y - 28, now, "hit", reduced);
        if (this.freezeStruggleCount >= FROST_STRUGGLE_HITS) {
          this.frozenUntil = -999;
          this.freezeImmuneUntil = now + FROST_FREEZE_IMMUNE;
          this.freezeBreakAt = now;
          this.freezeStruggleCount = 0;
          this.effects.burst(this.x, this.y - 28, now, "awaken", reduced);
          this.skillArt.wave(this.x, this.y - 28, now, 0.9, false);
          sfx.play("shieldBreak");
          this.spawnFloatText("碎冰爆发!", this.x, this.y - 82, "#c0f6ff");
          this.damageEnemiesInRadius(this.x, this.y - 24, 115, 1, 55, now);
          render();
        } else {
          sfx.play("elfShieldClang");
          this.spawnFloatText(
            `碎冰 ${this.freezeStruggleCount}/${FROST_STRUGGLE_HITS}`,
            this.x,
            this.y - 76,
            "#9ef6ff",
          );
        }
      }
    }
    if (locked) {
      const jump = this.pressed("SPACE"),
        dash = this.pressed("SHIFT");
      if (jump || dash) this.doll.requestRecovery();
      this.pressed("ATTACK");
      this.pressed("PARRY");
      this.pressed("T");
      this.pressed("F");
      const wasRecovered = this.doll.state.recovered;
      this.doll.tick(dt, this.onGround, this.vx);
      if (!wasRecovered && this.doll.state.recovered) {
        const di =
          Number(this.down("D") || this.down("RIGHT")) -
          Number(this.down("A") || this.down("LEFT"));
        if (di) this.vx = di * 220;
        if (!this.onGround) this.vy = Math.min(this.vy, -240);
        this.airJumps = this.stats.maxAirJumps;
        this.energy = Math.min(100, this.energy + 10);
        this.effects.burst(this.x, this.y - 26, now, "collect", reduced);
        this.skillArt.wave(this.x, this.y - 26, now, 0.72, false);
        this.spawnFloatText("受身 +10光", this.x, this.y - 70, "#befae0");
        sfx.play("doubleJump", 680);
      }
    }
    const dashing = now - this.dashAt < 0.19;
    const macroOn = isComboMacroActive(this.labRt, now);
    if (macroOn) {
      this.skills.cooldowns.branch = 0;
      this.skills.cooldowns.rise = 0;
      this.skills.cooldowns.bloom = 0;
      this.skills.restoreAir();
      this.airJumps = Math.max(this.airJumps, 1);
    }
    // Every press is handed to the runtime, which holds it until it can start:
    // through a swing, a dash or the tail of a stagger.
    for (const id of SKILL_IDS) {
      if (
        !this.pressed(SKILLS[id].key) ||
        locked ||
        stunned ||
        frozen ||
        deflected
      )
        continue;
      if (snared && (id === "branch" || id === "rise")) {
        toast("已被魔链禁锢 · 连按 空格 / Shift 挣脱，或右键弹反破链");
        continue;
      }
      let input = this.skillInput();
      const second = SECOND_STAGE[id];
      // Inside its window the same key performs the second stage.
      if (second && this.skills.reason(second, input) === null) {
        this.skills.request(second, input);
      } else {
        if (macroOn) {
          if (id === "bloom" && this.onGround) {
            this.vy = -260;
            this.onGround = false;
            input = { ...input, grounded: false };
          }
          if (
            this.skills.active &&
            (this.skills.active.age >= 0.1 ||
              this.skills.active.phase === "recovery")
          ) {
            this.skills.cancel();
            this.skills.cooldowns[id] = 0;
          }
        }
        if (!this.skills.request(id, input))
          toast(
            `${SKILLS[id].name} · ${skillBlockText(this.skills.reason(id, input), this.skills.cooldowns[id])}`,
          );
      }
    }
    if (!locked && !stunned && !frozen && !deflected && this.pressed("PARRY")) {
      if (this.tankRt.mounted) {
        this.toggleTankShellKind();
      } else {
        if (this.gardenTrapRt.phase === "trapped") {
          const trapParry = tryParryGardenTrapExecute(
            this.gardenTrapRt,
            save,
            now,
          );
          if (trapParry.parried) {
            this.snaredUntil = -999;
            sfx.play("parry");
            this.effects.burst(this.x, this.y - 28, now, "awaken", reduced);
            this.spawnFloatText("⚡ 斩网 +14 珠币!", this.x, this.y - 76, "#ffe48f");
            if (trapParry.line) toast(trapParry.line);
            persist();
            render();
          }
        }
        // The guard cuts a sword swing short; a skill has to finish first.
        const a = this.skills.active;
        if (a && MOVES[a.skill].kind === "attack") this.skills.cancel();
        this.skills.request("parry", this.skillInput());
      }
    }
    const attackPressedNow =
      !locked && !stunned && !frozen && !deflected && this.pressed("ATTACK");
    if (this.tankRt.mounted && !locked && !stunned && !frozen && !deflected && (attackPressedNow || this.down("ATTACK"))) {
      this.firePlayerTankShell(now);
    }
    const allowTownAttack = (() => {
      if (this.tankRt.mounted) return false;
      if (!attackPressedNow || !isInTown(this.x) || !this.town) return true;
      const eq = this.town.handleLeftClickDown();
      if (eq.justDrew && eq.nudgeToast) {
        sfx.play("ui", 620);
        toast(eq.nudgeToast);
      } else if (!eq.allowAttack && eq.nudgeToast) {
        toast(eq.nudgeToast);
      }
      return eq.allowAttack;
    })();
    if (
      !locked &&
      !stunned &&
      !frozen &&
      !deflected &&
      ((attackPressedNow && allowTownAttack) ||
        (this.arena &&
          this.down("ATTACK") &&
          !this.skills.pending &&
          (!isInTown(this.x) || this.town?.etiquette.swordDrawn)))
    )
      this.skills.request(
        nextAttack(
          this.onGround,
          this.lastMove,
          now - this.lastMoveAt,
          this.down("S") || this.down("DOWN"),
        ),
        this.skillInput(),
      );
    const cMod = this.getChaosCombatModifiers(now);
    const skillStep = this.skills.tick(
      dt * cMod.attackSpeedMult * this.frameMetrics.attackTempo,
      {
        ...this.skillInput(),
        hold: dashing,
      },
    );
    if (skillStep.cost) {
      this.energy = Math.max(
        0,
        this.energy - skillStep.cost * this.skillCostScaleNow(now),
      );
      this.skillSpentAt = now;
    }
    for (const event of skillStep.events) {
      const move = MOVES[event.skill];
      if (event.type === "hit" && !reduced) {
        // A heavy blow shakes the place whether or not it lands.
        if (event.skill === "slash3" && this.onGround)
          this.skillArt.wave(this.x + this.facing * 70, this.y, now, 0.7, true);
        if (event.skill === "bloom")
          this.skillArt.wave(this.x, this.y - 28, now, 0.8, false);
      }
      if (event.type === "prepare") {
        this.pendingFrameActions += 1;
        this.lastMove = event.skill;
        this.lastMoveAt = now;
        if (move.kind === "attack") {
          recordTelemetryAction(save, telemetryBuf, "attacks", 1);
        } else if (move.kind === "guard") {
          recordTelemetryAction(save, telemetryBuf, "parryAttempts", 1);
        } else if (event.skill === "branch" || event.skill === "branch2") {
          recordTelemetryAction(save, telemetryBuf, "skillQ", 1);
        } else if (event.skill === "rise" || event.skill === "rise2") {
          recordTelemetryAction(save, telemetryBuf, "skillE", 1);
        } else if (event.skill === "bloom") {
          recordTelemetryAction(save, telemetryBuf, "skillR", 1);
        }
        if (
          isComboMacroActive(this.labRt, now) &&
          (isSkill(event.skill) ||
            event.skill === "branch2" ||
            event.skill === "rise2")
        ) {
          const chains = recordComboMacroChain(
            this.labRt,
            this.x,
            this.y,
            this.facing,
            now,
          );
          recordTelemetryStreak(save, this.killStreak, chains);
          if (chains >= 8) maybeNotifyCoreAchievements();
          this.spawnFloatText(
            `⚡ 无限连 ×${chains}!`,
            this.x,
            this.y - 82,
            "#7cf7ff",
          );
          sfx.play("blink", 680 + Math.min(chains, 12) * 35);
          if (now < this.labRt.bladeStormUntil) {
            this.projectiles.push({
              id: `bladestorm-${++this.projSerial}`,
              x: this.x + this.facing * 26,
              y: this.y - 30,
              vx: this.facing * 760,
              vy: 0,
              radius: 26,
              born: now,
              life: 0.55,
              reflected: true,
              crescent: true,
              pierce: true,
              facing: this.facing,
              damage: 3,
              color: 0xffe484,
              hitIds: [],
            });
          }
        }
        if (move.kind === "guard") sfx.play("ui", 760);
        else if (move.kind === "attack" || isSkill(event.skill)) {
          if (isInTown(this.x) && this.town?.tryStrikeBell(this.x, this.y, save)) {
            sfx.play("bellToll");
            this.effects.burst(-4230, 505, now, "awaken", reduced);
            if (!reduced && preferences.shake) this.cameras.main.shake(140, 0.005);
            toast("「咚——！」望风钟楼大铜钟鸣响，音波震荡全镇。");
            persist();
          }
          if (isInTown(this.x) && this.town?.trySmashManhole(this.x, this.y, save)) {
            sfx.play("gateCreak");
            this.effects.burst(-3350, TOWN_STREET_Y - 12, now, "hit", reduced);
            if (!reduced && preferences.shake) this.cameras.main.shake(130, 0.006);
            toast("一剑劈开巷口铸铁井盖！按 F 或跨入井口可直接跃入地下暗渠。");
            persist();
          }
          if (isInTown(this.x) && this.town && !this.hasActiveSecretServiceAgent()) {
            const aggEvents = this.town.registerAttackSwing(this.x, this.y, save);
            if (aggEvents.length > 0) this.applyTownCombatEvents(aggEvents);
          }
          if (
            Math.abs(this.x - ELVEN_SKY_GATE.x) < 130 &&
            Math.abs(this.y - ELVEN_SKY_GATE.platformY) < 140 &&
            now - this.lastPhysicalGateOffenseAt > 12
          ) {
            this.lastPhysicalGateOffenseAt = now;
            const phys = recordSerenaOffense(save, "physical-disrespect");
            sfx.play("moonScan");
            toast(phys.line);
            persist();
            render();
          }
          if (move.kind === "attack") {
            this.attackAt = now;
            this.attackStyle = event.skill === "slash2" ? 1 : 0;
            if (!isInTown(this.x) && this.activeMutator.swingRecoilVx !== 0) {
              this.vx += this.facing * this.activeMutator.swingRecoilVx;
            }
            if (save.chaos?.weaponBrokenSmoke && Math.random() < 0.45) {
              this.spawnFloatText("💨 黑烟", this.x + this.facing * 26, this.y - 54, "#8d929e");
            }
            if (this.stats.chaosTriWave && !isInTown(this.x)) {
              for (const wy of [-92, 0, 92]) {
                this.projectiles.push({
                  id: `triwave-${++this.projSerial}`,
                  x: this.x + this.facing * 24,
                  y: this.y - 32,
                  vx: this.facing * 620,
                  vy: wy,
                  radius: 15,
                  born: now,
                  life: 0.44,
                  reflected: true,
                  crescent: true,
                  pierce: false,
                  facing: this.facing,
                  damage: 1,
                  color: 0x7effc6,
                  hitIds: [],
                });
              }
            }
            if (event.skill === "pogo")
              this.skillArt.pogo(this.x, this.y, now, this.facing);
            if (now - this.dashAt >= 0.08 && now - this.dashAt < 0.42) {
              this.dashLungeAt = now;
              this.vx = this.facing * Math.max(Math.abs(this.vx), 370);
              this.effects.burst(this.x, this.y - 26, now, "dash", reduced);
            }
            if (now < this.riposteUntil) {
              const waveId = `riposte-${++this.projSerial}`;
              this.riposteSwingAt = now;
              this.riposteSwingId = waveId;
              this.riposteUntil = -999;
              this.projectiles.push({
                id: waveId,
                x: this.x + this.facing * 26,
                y: this.y - 30,
                vx: this.facing * 720,
                vy: 0,
                radius: 26,
                born: now,
                life: 0.36,
                reflected: true,
                crescent: true,
                pierce: true,
                armorBreak: true,
                facing: this.facing,
                damage: 1 + this.stats.riposteBonus,
                color: 0xffe48a,
                hitIds: [],
              });
              this.skillArt.wave(
                this.x + this.facing * 38,
                this.y - 30,
                now,
                0.85,
                false,
              );
            }
            sfx.play(event.skill === "slash3" ? "heavySlash" : "slash");
          } else {
            sfx.play("slash");
          }
        } else {
          sfx.play("slash");
        }
      }
      if (!isSkill(event.skill)) continue;
      this.skillArt.event(
        event as SkillEvent<SkillId>,
        this.x,
        this.y,
        now,
        this.facing,
      );
      if (event.type === "release") sfx.play("heavySlash");
      if (event.type === "recovery") sfx.play("ui", 370);
    }
    if (skillStep.blink) {
      const fromX = this.x,
        fromY = this.y;
      const inOutB = isInOutland(this.x);
      const townBoundsBlink =
        this.town && (isInTown(this.x) || this.town.plane !== "exterior")
          ? this.town.getBounds(!!save.town?.gateOpened)
          : null;
      let x = Phaser.Math.Clamp(
        this.x + skillStep.blink.dx,
        inOutB
          ? OUTLAND_ORIGIN_X + 36
          : townBoundsBlink
            ? townBoundsBlink.minX
            : save.town?.gateOpened
              ? TOWN_MIN_X + 42
              : 108,
        inOutB
          ? OUTLAND_MAX_X - 36
          : townBoundsBlink
            ? townBoundsBlink.maxX
            : WORLD_WIDTH - 40,
      );
      const arena = this.arena;
      if (arena) x = Phaser.Math.Clamp(x, arena.left + 15, arena.right - 15);
      const seal = this.encounterSeal();
      if (seal) x = Phaser.Math.Clamp(x, seal.left, seal.right);
      // A closed gate stops a blink like any other step.
      if (!inOutB) {
        for (const room of rooms) {
          const roomIndex = rooms.indexOf(room);
          const gate = room.gate - 15;
          if (!gateOpen(roomIndex) && fromX <= gate && x > gate) {
            x = gate;
            this.notifyClosedGate(roomIndex, now);
          }
        }
      }
      this.x = x;
      if (skillStep.blink.dy) {
        this.y += skillStep.blink.dy;
        this.onGround = false;
        this.groundIndex = -1;
        this.lastGround = -999;
      }
      this.vx = 0;
      this.vy = 0;
      this.blinkAt = now;
      this.blinkFrom.x = fromX;
      this.blinkFrom.y = fromY;
      this.skillArt.blink(
        fromX,
        fromY,
        this.x,
        this.y,
        now,
        this.skills.active?.skill === "branch2",
      );
      this.skillArt.flash(now, 0.8);
      this.effects.burst(fromX, fromY - 25, now, "dash", reduced);
      this.punch(0.05);
      sfx.play("dash");
    }
    if (this.skills.active) this.facing = this.skills.active.facing;
    platforms.forEach((p) => {
      p.prevY = p.y;
      if (p.moving && now > (p.frozen ?? 0)) {
        p.motionTime = (p.motionTime ?? 0) + dt;
        p.y =
          p.baseY! +
          (Math.sin(p.motionTime * 0.8 + p.phase!) - Math.sin(p.phase!)) *
            (p.amplitude ?? 20);
      }
    });
    const stepPlatforms = this.activePlatforms();
    if (this.onGround && this.groundIndex >= 0) {
      const p = stepPlatforms[this.groundIndex];
      if (p) this.y += p.y - (p.prevY ?? p.y);
    }
    const moving = this.skills.active
      ? MOVES[this.skills.active.skill]
      : undefined;
    // A sword swing never stops a jump; a skill does until its hit lands.
    const canJump =
      !moving || moving.kind === "attack" || this.skills.allows("jump");
    const inTownDrop = isInTown(this.x) || this.town?.plane !== "exterior";
    const canDropThrough = inTownDrop
      ? !!(stepPlatforms[this.groundIndex] as TownPlatform | undefined)?.oneWay
      : this.y <
        (isInOutland(this.x) ? outlandFloorAt(this.x, this.y) : GROUND_Y) - 10;
    if (
      !locked &&
      !snared &&
      !stunned &&
      !frozen &&
      this.pressed("SPACE") &&
      canJump
    ) {
      if (moving?.kind === "skill") this.skills.cancel();
      if (
        (this.down("S") || this.down("DOWN")) &&
        this.onGround &&
        canDropThrough
      ) {
        this.dropIndex = this.groundIndex;
        this.dropUntil = now + 0.25;
        this.onGround = false;
        this.groundIndex = -1;
        this.vy = 80;
        this.y += 5;
        this.lastGround = -999;
        this.jumpAt = -999;
      } else this.jumpAt = now;
    }
    if (snared && (this.pressed("SPACE") || this.pressed("SHIFT"))) {
      if (this.gardenTrapRt.phase === "trapped") {
        const trapEscape = mashGardenTrapEscape(this.gardenTrapRt, save, now);
        this.snareStruggleAt = now;
        this.effects.burst(this.x, this.y - 26, now, "hit", reduced);
        sfx.play(trapEscape.escaped ? "victory" : "ui", 660);
        if (trapEscape.escaped) {
          this.snaredUntil = -999;
          this.spawnFloatText("💥 扯断缚网 +8 珠币!", this.x, this.y - 74, "#a6f0ff");
          if (trapEscape.line) toast(trapEscape.line);
          persist();
        }
        render();
      } else {
        this.snareStruggleAt = now;
        this.snaredUntil -= 0.38;
        this.effects.burst(this.x, this.y - 26, now, "hit", reduced);
        sfx.play("ui", 620);
        if (this.snaredUntil <= now) {
          this.snaredUntil = -999;
          this.snareBreakUntil = now + 0.35;
          this.snareBreakAt = now;
          this.spawnFloatText("挣脱魔链!", this.x, this.y - 76, "#e8bdff");
        } else {
          this.spawnFloatText("挣脱中!", this.x, this.y - 68, "#d49eff");
        }
      }
    }
    if (
      !locked &&
      !stunned &&
      !frozen &&
      !this.skillPose &&
      this.pressed("V") &&
      now - this.healAt > 0.7
    ) {
      if (this.town?.isWestAssassinActive()) {
        toast("杀意锁喉，此刻无法凝露回春！");
      } else if (this.hp >= this.maxHp) {
        toast("生命已满");
      } else if (this.energy < 45) {
        if ((save.town?.portableAleFlask ?? 0) > 0 && !isInTown(this.x)) {
          save.town!.portableAleFlask -= 1;
          this.hp = Math.min(this.maxHp, this.hp + 1);
          this.energy = 100;
          this.healAt = now;
          this.effects.burst(this.x, this.y - 32, now, "awaken", reduced);
          this.spawnFloatText("+1 ♥ 麦酒壶!", this.x, this.y - 72, "#f3cf7a");
          sfx.play("heal");
          toast("饮下外带麦酒壶：恢复 1 点生命与 100 点光能！");
          persist();
          render();
        } else {
          toast("凝露回春需要 45 光能");
        }
      } else {
        const potionOutcome = rollChaosHealOutcome(this.stats);
        this.healAt = now;
        this.skillSpentAt = now;
        if (potionOutcome.isFakePotion) {
          this.energy = 100;
          this.frenzyUntil = now + potionOutcome.frenzyDurationSec;
          recordTelemetryAction(save, telemetryBuf, "heals", 1);
          this.effects.burst(this.x, this.y - 32, now, "awaken", reduced);
          this.spawnFloatText("💊 假药狂热!", this.x, this.y - 78, "#ff8bc8");
          sfx.play("boon");
          toast(potionOutcome.toast);
        } else {
          this.energy -= 45;
          this.hp = Math.min(this.maxHp, this.hp + potionOutcome.healAmount);
          recordTelemetryAction(save, telemetryBuf, "heals", 1);
          this.effects.burst(this.x, this.y - 32, now, "awaken", reduced);
          this.spawnFloatText("+1 ♥", this.x, this.y - 72, "#9ef5c8");
          sfx.play("heal");
        }
        render();
      }
    }
    const move =
      locked || snared || stunned || frozen || deflected
        ? 0
        : Number(this.down("D") || this.down("RIGHT")) -
          Number(this.down("A") || this.down("LEFT"));
    if (this.onGround && now - this.dashAt > 0.3) {
      if (
        move &&
        move !== this.facing &&
        Math.abs(this.vx) > 70 &&
        now - this.attackAt > 0.23
      )
        this.turnAt = now;
      if (!move && this.previousMove && Math.abs(this.vx) > 100)
        this.brakeAt = now;
    }
    this.previousMove = move;
    if (move && !this.skills.active && now - this.attackAt > 0.23)
      this.facing = move;
    if (
      !locked &&
      !snared &&
      !stunned &&
      !frozen &&
      !deflected &&
      this.pressed("SHIFT")
    )
      this.dashInputAt = now;
    const stats = this.stats;
    if (
      !snared &&
      !stunned &&
      !frozen &&
      !deflected &&
      now - this.dashInputAt < 0.2 &&
      now - this.dashAt > stats.dashCooldown &&
      this.skills.allows("dash")
    ) {
      this.skills.cancel();
      this.dashInputAt = -999;
      this.dashAt = now;
      recordTelemetryAction(save, telemetryBuf, "dashes", 1);
      this.effects.burst(this.x, this.y - 25, now, "dash", reduced);
      sfx.play("dash");
      if (this.xmasRt.active && now - this.xmasRt.lastMoveBellAt >= 1.2) {
        this.xmasRt.lastMoveBellAt = now;
        sfx.play("xmasBell");
      }
    }
    const dash = !locked && !snared && dashing;
    if (dash && isInTown(this.x) && this.town) {
      const winEv = this.town.tryDashWindowBreak(this.x, this.y, save);
      if (winEv && winEv.type === "windowShatter") {
        this.x = winEv.x;
        this.y = winEv.y;
        save.town = { ...(save.town ?? defaultTownOocSave()), plane: winEv.targetPlane };
        this.safe = { x: winEv.x, y: winEv.y };
        this.applyOutlandBounds(true);
        this.effects.burst(-3665, TOWN_SECOND_Y - 36, now, "hit", reduced);
        if (!reduced && preferences.shake) this.cameras.main.shake(160, 0.008);
        sfx.play("shieldBreak");
        toast("纵身冲破雕花彩窗！彩窗碎裂四溅，直入二楼密档间！");
        persist();
        render();
      }
    }
    if (this.wasDashing && !dash) {
      this.postDashUntil = now + 1.2;
      if (stats.dashBurst) this.pulseWaveDamage(this.x, this.y, 135, now);
    }
    this.wasDashing = dash;
    const inCombat = this.inEncounter || !!this.arena;
    const baseWind = inCombat
      ? { x: 0, lift: 0, zone: undefined }
      : sampleWind(this.x, this.y, now, this.windTurns);
    const updraft = sampleChimeUpdrafts(
      this.chimeUpdrafts,
      this.x,
      this.y,
      now,
    );
    const starDraft = inCombat
      ? { lift: 0, active: false }
      : sampleElvenStarDraft(this.x, this.y);
    const wind = {
      x: baseWind.x,
      lift: baseWind.lift + updraft.lift + starDraft.lift,
      zone: baseWind.zone,
    };
    if (!inCombat && wind.zone?.lift && wind.zone.lift > 1000) {
      if (this.windRide?.id !== wind.zone.id)
        this.windRide = { id: wind.zone.id, y: this.y };
      this.windRide.y = Math.max(this.windRide.y, this.y);
      if (this.windRide.y - this.y >= 160)
        this.recordTrial(Math.floor(this.x / ROOM_WIDTH), "rise");
    } else this.windRide = null;
    const resistingWind = this.down("S") || this.down("DOWN");
    if (
      this.onGround &&
      this.y < GROUND_Y - 40 &&
      Math.abs(this.vx) < 25 &&
      resistingWind &&
      !locked
    ) {
      if (this.downHoldAt < 0) this.downHoldAt = now;
    } else {
      this.downHoldAt = -1;
    }
    const windDrift =
      !this.onGround && !resistingWind ? wind.x * stats.windGlideMultiplier : 0;
    const streakActive =
      this.killStreak >= 3 && now - this.lastKillAt < stats.streakDuration;
    const streakBonus = streakActive ? stats.streakMoveBonus : 1;
    const boost = now < this.speedBoostUntil ? 1.22 : 1;
    const xmasHasteMult = now < this.xmasRt.hasteUntil ? 1.18 : 1;
    const labBootsMult = now < this.labRt.causalBootsUntil ? 3.0 : 1;
    const tankSpeedBase = this.tankRt.mounted
      ? now < this.tankRt.modules.trackBrokenUntil
        ? 42
        : 245 * labBootsMult * xmasHasteMult
      : 0;
    const chillScale = now < this.chilledUntil ? 0.7 : 1;
    const targetSpeed =
      (this.tankRt.mounted
        ? move !== 0
          ? move * tankSpeedBase
          : now < this.labRt.causalBootsUntil
            ? this.facing * 540
            : 0
        : (move !== 0
            ? move *
              (this.down("C") ? 115 : 285 * streakBonus * boost * labBootsMult * xmasHasteMult * cMod.moveSpeedMult)
            : now < this.labRt.causalBootsUntil
              ? this.facing * 540
              : 0)) *
        chillScale +
      windDrift;
    if (wind.zone) {
      const entry =
        "风的手记：跳起借蒲苇上升风登高；花信风延长顺风跳跃。按住 S / ↓ 收身下降；Tab 查看可选的风之邀约。";
      if (!save.logs.includes(entry)) {
        save.logs.push(entry);
        toast(entry);
        persist();
      }
    }
    this.vx = locked
      ? this.doll.drag(this.vx, dt, this.onGround)
      : snared || stunned || frozen
        ? this.vx * Math.exp(-dt * 18)
        : now < this.shoveUntil
          ? this.shoveVx
          : deflected
            ? this.vx * Math.exp(-dt * 9)
            : dash
              ? this.facing * 760
              : this.vx +
                Phaser.Math.Clamp(
                  targetSpeed - this.vx,
                  -3200 *
                    dt *
                    (this.onGround && !isInTown(this.x)
                      ? this.activeMutator.groundFrictionScale
                      : 1),
                  3200 *
                    dt *
                    (this.onGround && !isInTown(this.x)
                      ? this.activeMutator.groundFrictionScale
                      : 1),
                );
    if (!locked && !stunned && !frozen && now - this.jumpAt < 0.16) {
      if (this.onGround || now - this.lastGround < 0.15) {
        this.pendingFrameActions += 1;
        this.effects.burst(this.x, this.y, now, "jump", reduced);
        this.launchAt = now;
        this.vy = this.frameMetrics.jumpLaunchBase;
        this.jumpCuttable = true;
        this.onGround = false;
        this.lastGround = -999;
        this.jumpAt = -999;
        sfx.play("jump");
        recordTelemetryAction(save, telemetryBuf, "jumps", 1);
        if (this.xmasRt.active && now - this.xmasRt.lastMoveBellAt >= 1.2) {
          this.xmasRt.lastMoveBellAt = now;
          sfx.play("xmasBell");
        }
      } else if (this.wallContact && !snared) {
        this.pendingFrameActions += 1;
        const pushDir = -this.wallContact.side;
        this.vx = pushDir * 340;
        this.vy = this.frameMetrics.wallJumpBase;
        this.facing = pushDir;
        this.jumpCuttable = true;
        this.onGround = false;
        this.groundIndex = -1;
        this.lastGround = -999;
        this.launchAt = now;
        this.jumpAt = -999;
        this.wallContact = undefined;
        this.effects.burst(this.x, this.y - 24, now, "jump", reduced);
        sfx.play("jump");
        recordTelemetryAction(save, telemetryBuf, "jumps", 1);
        if (this.xmasRt.active && now - this.xmasRt.lastMoveBellAt >= 1.2) {
          this.xmasRt.lastMoveBellAt = now;
          sfx.play("xmasBell");
        }
      } else if (this.airJumps > 0) {
        this.pendingFrameActions += 1;
        this.airJumps--;
        this.airJumpAt = now;
        this.launchAt = now;
        this.vy = stats.doubleJumpSpeed * this.frameMetrics.jumpScale;
        this.jumpCuttable = true;
        this.jumpAt = -999;
        this.effects.burst(this.x, this.y, now, "jump", reduced);
        this.skillArt.wave(this.x, this.y, now, 0.45, false);
        sfx.play("doubleJump");
        recordTelemetryAction(save, telemetryBuf, "jumps", 1);
      }
    }
    if (
      !this.onGround &&
      this.jumpCuttable &&
      !this.down("SPACE") &&
      this.vy < -220 &&
      !dash &&
      !locked
    ) {
      this.vy *= Math.pow(0.24, dt * 8);
    }
    if (!locked && !stunned && !frozen && !deflected && this.pressed("T"))
      this.bindInputAt = now;
    if (
      !stunned &&
      !frozen &&
      !deflected &&
      now - this.bindInputAt < 0.2 &&
      now - this.bindAt > stats.bindCooldown &&
      this.skills.allows("bind")
    ) {
      this.bindInputAt = -999;
      this.skills.cancel();

      const bossCandidates = this.bosses
        .filter(
          (b) =>
            b.hp > 0 &&
            b.phase !== "sleep" &&
            Math.abs(b.x - this.x) < 330 &&
            Math.abs(b.y - this.y) < 160 &&
            (b.x - this.x) * this.facing >= -25,
        )
        .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x));
      let boss: DewGuardianOoc | undefined;
      let shieldBefore = 0;
      if (this.energy >= stats.bindCost) {
        for (const cand of bossCandidates) {
          const prevShield = cand.shield ?? 0;
          if (bindGuardian(cand, now)) {
            boss = cand;
            shieldBefore = prevShield;
            break;
          }
        }
      }
      if (boss) {
        this.energy -= stats.bindCost;
        this.bindAt = now;
        this.bindTarget = { x: boss.x, y: boss.y - 45 };
        this.effects.burst(boss.x, boss.y - 45, now, "bind", reduced);
        cleanseVenomPools(this.venomPools, this.x, this.y, 260);
        if (
          stats.synergyRootQuake &&
          boss.hp > 0 &&
          hitGuardian(boss, now, true)
        ) {
          this.spawnFloatText("根脉震颤 -1", boss.x, boss.y - 85, "#d0f0a8");
          this.finishBoss(boss, false);
        }
        sfx.play(shieldBefore > 0 ? "shieldBreak" : "bind");
        toast(
          shieldBefore > 1
            ? "藤蔓绞碎一层镜盾 · 再用招架反弹晶刃，或继续束缚"
            : shieldBefore === 1
              ? "藤蔓绞碎最后一层镜盾 · 露破绽 1.15 秒！"
              : "藤蔓打开破绽 · 2.1 秒，攻击造成双倍伤害！",
        );
      } else if (
        this.princess &&
        this.princess.hp > 0 &&
        !["dialog", "defeated", "awaken", "blink"].includes(
          this.princess.phase,
        ) &&
        Math.abs(this.princess.x - this.x) < 320 &&
        Math.abs(this.princess.y - this.princess.lift - this.y) < 165 &&
        this.energy >= stats.bindCost
      ) {
        const pr = this.princess;
        this.energy -= stats.bindCost;
        this.bindAt = now;
        this.bindTarget = { x: pr.x, y: pr.y - pr.lift - 45 };
        this.effects.burst(pr.x, pr.y - pr.lift - 45, now, "bind", reduced);
        cleanseVenomPools(this.venomPools, this.x, this.y, 260);
        const bindEvents = bindElvenPrincess(pr, now, 1.8);
        const br = hitElvenPrincess(pr, 2, this.facing, now, { heavy: true });
        this.handlePrincessEvents(pr, [...bindEvents, ...br.events], now);
        sfx.play(
          br.shieldBroken || br.chantInterrupted ? "shieldBreak" : "bind",
        );
        toast(
          br.chantInterrupted
            ? "藤蔓强断双重咏唱 · 王女破绽大开！"
            : br.shieldBroken
              ? "藤蔓震碎一层星穹护盾并束缚王女！"
              : "藤蔓束缚晨星王女 1.8 秒 · 趁机输出！",
        );
        if (br.defeated) this.onPrincessDefeated(pr, now);
      } else if (
        this.energy >= stats.bindCost &&
        isInTown(this.x) &&
        this.town?.bindThroughWindow(this.x, this.y)
      ) {
        this.energy -= stats.bindCost;
        this.bindAt = now;
        this.bindTarget = { x: -3960, y: TOWN_SECOND_Y - 34 };
        this.effects.burst(-3960, TOWN_SECOND_Y - 34, now, "bind", reduced);
        sfx.play("bind");
        toast("微光藤蔓穿过雕花彩窗，无伤束缚了打盹书记官奥尔登！");
      } else if (
        this.energy >= stats.bindCost &&
        isInTown(this.x) &&
        this.town?.tryYankSewerGrate(this.x, this.y, save)
      ) {
        this.energy -= stats.bindCost;
        this.bindAt = now;
        const grateY =
          this.town.plane === "manor" ? TOWN_MANOR_BASEMENT_Y : TOWN_SEWER_Y;
        this.bindTarget = { x: -3950, y: grateY };
        this.effects.burst(-3950, grateY, now, "bind", reduced);
        sfx.play("bind");
        toast(
          this.town.plane === "manor"
            ? "微光藤蔓扯断府邸地底锈铁栅！按 F 可跃入排水暗渠。"
            : "微光藤蔓硬生生扯断府邸地底锈铁栅！按 F 可潜入地下密档室。",
        );
        persist();
      } else if (
        this.energy >= stats.bindCost &&
        isInTown(this.x) &&
        this.town?.hasActiveCombat()
      ) {
        const boundWanted = this.town.bindWantedUnit(
          this.x,
          this.y,
          this.facing >= 0 ? 1 : -1,
        );
        if (boundWanted) {
          this.energy -= stats.bindCost;
          this.bindAt = now;
          this.bindTarget = { x: boundWanted.x, y: boundWanted.y };
          this.effects.burst(boundWanted.x, boundWanted.y, now, "bind", reduced);
          sfx.play("bind");
          this.spawnFloatText("藤蔓破防!", boundWanted.x, boundWanted.y - 42, "#d0f0a8");
          toast(`微光藤蔓缠住并瓦解了「${boundWanted.label}」的霸体架势！`);
        }
      } else if (
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase) &&
        Math.abs(this.morga.x - this.x) < 360 &&
        Math.abs(this.morga.y - this.y) < 190 &&
        this.energy >= stats.bindCost
      ) {
        if (this.morga.phase === "chain-broken") {
          toast("莫尔加正处于断链破核状态（1.5 倍易伤），直接输出即可！");
        } else if (bindMorgaBoss(this.morga, now)) {
          this.energy -= stats.bindCost;
          this.bindAt = now;
          this.bindTarget = { x: this.morga.x, y: this.morga.y - 68 };
          this.effects.burst(this.morga.x, this.morga.y - 68, now, "bind", reduced);
          sfx.play("bind");
          toast("藤蔓短暂扼住莫尔加 · 1.8 秒！");
        }
      } else {
        const targets = [
          ...this.enemies
            .filter((e) => e.hp > 0 && !e.dormant)
            .map((e) => ({
              x: e.x,
              y: e.y,
              enemy: e,
              platform: undefined as Platform | undefined,
            })),
          ...allPlatforms
            .filter((p) => p.moving)
            .map((p) => ({
              x: Phaser.Math.Clamp(this.x, p.x, p.x + p.w),
              y: p.y,
              enemy: undefined as Enemy | undefined,
              platform: p,
            })),
        ]
          .filter(
            (t) =>
              Math.abs(t.x - this.x) < 330 &&
              Math.abs(t.y - this.y) < 200 &&
              (t.x - this.x) * this.facing >= -25,
          )
          .sort(
            (a, b) =>
              Math.hypot(a.x - this.x, a.y - this.y) -
              Math.hypot(b.x - this.x, b.y - this.y),
          );
        const nearbyVenom = this.venomPools.some(
          (p) => Math.hypot(p.x - this.x, p.y - this.y) < 260 + p.radius * 0.5,
        );
        if (this.energy >= stats.bindCost && (targets[0] || nearbyVenom)) {
          this.energy -= stats.bindCost;
          this.bindAt = now;
          recordTelemetryAction(save, telemetryBuf, "binds", 1);
          const t = targets[0];
          const cleansed = cleanseVenomPools(
            this.venomPools,
            this.x,
            this.y,
            260,
          );
          let bindResisted = false;
          let witchAegisDeflected = false;
          if (t) {
            this.bindTarget = { x: t.x, y: t.y - 15 };
            this.effects.burst(t.x, t.y - 15, now, "bind", reduced);
            if (t.enemy) {
              if (isRiftWitch(t.enemy)) {
                const hitDir = t.enemy.x >= this.x ? 1 : -1;
                const aegis = resolveRiftWitchAegisHit(
                  t.enemy,
                  now,
                  hitDir,
                  true,
                );
                if (aegis === "deflected") {
                  witchAegisDeflected = true;
                  bindResisted = true;
                  this.triggerHeroDeflect(t.enemy, now);
                } else if (aegis === "shattered") {
                  sfx.play("shieldBreak");
                  this.effects.burst(
                    t.enemy.x,
                    t.enemy.y - 36,
                    now,
                    "defeat",
                    reduced,
                  );
                  this.spawnFloatText(
                    "破盾 · 失衡!",
                    t.enemy.x,
                    t.enemy.y - 84,
                    "#ffd280",
                  );
                  if (!reduced && preferences.shake)
                    this.cameras.main.shake(150, 0.0085);
                }
              }
              if (t.enemy.elite === "elf-shield") {
                t.enemy.elfShieldBrokenUntil = Math.max(
                  t.enemy.elfShieldBrokenUntil ?? 0,
                  now + 1.8,
                );
              }
              if (
                t.enemy.elite === "elf-chanter" &&
                t.enemy.phase === "windup" &&
                t.enemy.elfChantMode === "buff"
              ) {
                t.enemy.elfChantInterruptedUntil = now + 1.25;
                this.onChantInterrupted(t.enemy, now, this.facing);
                t.enemy.phase = "recover";
                t.enemy.phaseAt = now;
                t.enemy.warn = 0;
                t.enemy.cool = now + 1.4;
                t.enemy.token = false;
                resetEliteCombatState(t.enemy);
              }
              if (!witchAegisDeflected) {
                if (isMajorOrLegionElite(t.enemy.elite)) {
                  if (now < (t.enemy.bindReadyAt ?? -999)) {
                    bindResisted = true;
                    this.spawnFloatText(
                      "藤缚抗性",
                      t.enemy.x,
                      t.enemy.y - 68,
                      "#c6e8a6",
                    );
                  } else {
                    t.enemy.bound = now + 2.0;
                    t.enemy.bindReadyAt = now + 4.5;
                  }
                } else {
                  t.enemy.bound = now + 3;
                }
                if (stats.synergyRootQuake && t.enemy.hp > 0) {
                  hurtCreature(t.enemy, now, this.facing, 12, true);
                  this.spawnFloatText(
                    "根脉震颤!",
                    t.enemy.x,
                    t.enemy.y - 68,
                    "#d0f0a8",
                  );
                  if (t.enemy.hp <= 0) this.onEnemyDefeated(t.enemy, now);
                }
              }
            }
            if (t.platform) t.platform.frozen = now + 5;
          } else {
            this.bindTarget = { x: this.x + this.facing * 80, y: this.y - 10 };
            this.effects.burst(this.x, this.y - 12, now, "bind", reduced);
          }
          sfx.play("bind");
          if (cleansed > 0)
            this.spawnFloatText("净化毒池!", this.x, this.y - 72, "#a8f7dc");
          toast(
            t?.enemy
              ? witchAegisDeflected
                ? "藤缚削减一层固有防卫 · 再用战技或重斩破盾！"
                : bindResisted
                  ? "高阶敌影触发藤缚抗性 · 破盾与打断仍生效"
                  : isMajorOrLegionElite(t.enemy.elite)
                    ? "藤蔓缠住了强敌 · 2 秒"
                    : "藤蔓轻轻缠住了影子 · 3 秒"
              : t?.platform
                ? "藤蔓托住了玻璃平台 · 5 秒"
                : "藤蔓净化了地面毒露 · 恢复安全区",
          );
        } else {
          const resistingBoss = bossCandidates.find((b) => now < b.bindReadyAt);
          toast(
            this.energy < stats.bindCost
              ? "光能正在恢复，请稍等片刻。"
              : this.arena && resistingBoss
                ? `守卫正在挣脱藤蔓，${Math.ceil(resistingBoss.bindReadyAt - now)} 秒后可再次束缚。`
                : "靠近前方的敌人或叶片平台，再施放藤蔓。",
          );
        }
      }
    }
    if (now - Math.max(this.bindAt, this.skillSpentAt) > 1.4) {
      const regenBase = streakActive ? stats.streakEnergyRate : 13;
      const chaosRegenMult =
        (this.chaosPm.activeHotfix?.energyRegenMult ?? 1) *
        (save.chaos?.wheelchairActive ? 1.35 : 1);
      this.energy = Math.min(
        100,
        this.energy + dt * regenBase * stats.energyRegenMultiplier * chaosRegenMult,
      );
    }
    const oldY = this.y;
    const dollArena = locked ? this.arena : undefined;
    const beforeSkillX = this.x;
    // Consume even the last partial substep when .26 falls between 120 Hz ticks.
    const skillMoving = Math.abs(skillStep.dx) > 1e-9;
    const inOutNow = isInOutland(this.x);
    const townActiveNow =
      !!this.town && (isInTown(this.x) || this.town.plane !== "exterior");
    const townBoundsNow = townActiveNow
      ? this.town.getBounds(!!save.town?.gateOpened)
      : null;
    this.x = Phaser.Math.Clamp(
      this.x + (skillMoving ? skillStep.dx : this.vx * dt),
      inOutNow
        ? OUTLAND_ORIGIN_X + 36
        : townBoundsNow
          ? townBoundsNow.minX
          : save.town?.gateOpened
            ? TOWN_MIN_X + 42
            : 108,
      inOutNow
        ? OUTLAND_MAX_X - 36
        : townBoundsNow
          ? townBoundsNow.maxX
          : WORLD_WIDTH - 40,
    );
    if (skillMoving)
      for (const boss of this.bosses)
        if (
          boss.hp > 0 &&
          !["sleep", "defeated"].includes(boss.phase) &&
          Math.abs(this.y - boss.y) < 95
        ) {
          if (beforeSkillX <= boss.x - 48 && this.x > boss.x - 48)
            this.x = boss.x - 48;
          if (beforeSkillX >= boss.x + 48 && this.x < boss.x + 48)
            this.x = boss.x + 48;
        }
    const arena = this.arena;
    let detectedWall: { side: -1 | 1; x: number } | undefined;
    if (!locked && arena) {
      if (this.x <= arena.left + 15) {
        this.x = arena.left + 15;
        if (move < 0) detectedWall = { side: -1, x: arena.left };
      } else if (this.x >= arena.right - 15) {
        this.x = arena.right - 15;
        if (move > 0) detectedWall = { side: 1, x: arena.right };
      }
    }
    if (dollArena) {
      const bounded = Phaser.Math.Clamp(
        this.x,
        dollArena.left + 15,
        dollArena.right - 15,
      );
      if (bounded !== this.x) {
        this.x = bounded;
        this.vx = this.doll.wall(this.vx);
      }
    }
    if (!inOutNow) {
      for (const room of rooms) {
        const roomIndex = rooms.indexOf(room);
        if (
          !gateOpen(roomIndex) &&
          previousX <= room.gate - 15 &&
          this.x > room.gate - 15 &&
          this.x > previousX
        ) {
          this.x = room.gate - 15;
          if (locked) this.vx = 0;
          if (move > 0) detectedWall = { side: 1, x: room.gate };
          this.notifyClosedGate(roomIndex, now);
        }
        if (
          skillMoving &&
          !gateOpen(roomIndex) &&
          previousX >= room.gate + 80 &&
          this.x < room.gate + 80
        )
          this.x = room.gate + 80;
      }
    }
    const seal = this.encounterSeal();
    if (seal) {
      const sealed = Phaser.Math.Clamp(this.x, seal.left, seal.right);
      if (sealed !== this.x) {
        this.x = sealed;
        this.vx = locked ? this.doll.wall(this.vx) : 0;
        if (sealed === seal.left && move < 0)
          detectedWall = { side: -1, x: seal.left - 15 };
        else if (sealed === seal.right && move > 0)
          detectedWall = { side: 1, x: seal.right + 15 };
      }
    }
    if (
      !dash &&
      !frozen &&
      now - this.dashAt >= 0.18 &&
      now - this.blinkAt >= 0.12
    ) {
      for (const fp of this.frostPillars) {
        if (fp.state !== "standing" || Math.abs(this.y - fp.y) >= 52) continue;
        const dist = this.x - fp.x;
        const minSep = 26;
        if (Math.abs(dist) < minSep) {
          const pushDir =
            dist === 0 ? (previousX <= fp.x ? -1 : 1) : Math.sign(dist);
          this.x = fp.x + pushDir * minSep;
          if (this.vx * pushDir < 0) this.vx = 0;
        }
      }
    }
    if (skillStep.launch !== null) {
      this.vy = skillStep.launch * this.frameMetrics.jumpScale;
      this.jumpCuttable = false;
      this.onGround = false;
      this.groundIndex = -1;
      this.lastGround = -999;
      this.launchAt = now;
    }
    const gravOsc =
      !isInTown(this.x) && this.activeMutator.gravityOscillation > 0
        ? 1 + Math.sin(now * 6.5) * this.activeMutator.gravityOscillation
        : 1;
    this.vy +=
      (dash
        ? 160
        : this.frameMetrics.gravityBase *
          getActiveMutatorMods().gravityMult *
          gravOsc *
          skillStep.gravity *
          (this.vy > 0 ? stats.aerialFallScale : 1)) * dt;
    if (wind.lift > 0 && !locked && !dash && !this.onGround && !resistingWind) {
      // Preserve a fresh jump's upward momentum; wind only adds lift below its cruising speed.
      this.vy -= Math.min(wind.lift * dt, Math.max(0, this.vy + 310));
    }
    this.y += this.vy * dt;
    const wasGrounded = this.onGround;
    this.onGround = false;
    this.groundIndex = -1;
    if (this.vy >= 0) {
      let landing = -1;
      let landingY = 0;
      for (let i = 0; i < stepPlatforms.length; i++) {
        const p = stepPlatforms[i];
        if (i === this.dropIndex && now < this.dropUntil) continue;
        const py = p.slope || p.steps ? samplePlatformHeight(p, this.x) : p.y;
        const prevPy =
          p.slope || p.steps
            ? samplePlatformHeight(p, previousX)
            : (p.prevY ?? p.y);
        if (
          this.x + 13 > p.x &&
          this.x - 13 < p.x + p.w &&
          oldY <= Math.max(py, prevPy) + 9 &&
          this.y >= py
        ) {
          if (landing < 0 || py < landingY) {
            landing = i;
            landingY = py;
          }
        }
      }
      if (landing < 0 && wasGrounded && !locked && !dash) {
        const snapReach = Math.max(18, Math.abs(this.vx) * dt * 2.2 + 12);
        for (let i = 0; i < stepPlatforms.length; i++) {
          const p = stepPlatforms[i];
          if (i === this.dropIndex && now < this.dropUntil) continue;
          if (!p.slope && !p.steps) continue;
          if (this.x + 13 <= p.x || this.x - 13 >= p.x + p.w) continue;
          const py = samplePlatformHeight(p, this.x);
          if (py >= oldY - 8 && py <= Math.max(oldY, this.y) + snapReach) {
            if (landing < 0 || py < landingY) {
              landing = i;
              landingY = py;
            }
          }
        }
      }
      if (landing >= 0) {
        const p = stepPlatforms[landing];
        if (!wasGrounded && this.vy > 180)
          this.effects.burst(this.x, landingY, now, "land", reduced);
        if (!wasGrounded) this.landingSpeed = this.vy;
        this.y = landingY;
        const bounceVel = (p as TownPlatform).bounceVel;
        const maxAirJumpsNow =
          stats.maxAirJumps +
          (!isInTown(this.x) ? this.activeMutator.bonusAirJumps : 0);
        if (!locked && bounceVel && !(this.down("S") || this.down("DOWN"))) {
          this.vy = bounceVel;
          this.onGround = false;
          this.groundIndex = -1;
          this.airJumps = maxAirJumpsNow;
          this.lastGround = -999;
          this.town?.noteCanopyBounce();
          sfx.play("canopyBounce");
        } else {
          this.vy = locked ? this.doll.land(this.vy) : 0;
          this.onGround = this.vy >= 0;
          this.groundIndex = this.onGround ? landing : -1;
          this.lastGround = now;
          if (this.onGround) {
            this.airJumps = maxAirJumpsNow;
            if (isInTown(this.x) && this.town?.checkRoofChallenge(this.x, this.y, save)) {
              sfx.play("boon");
              toast("「高处风景确实不错吧？」屋檐跑酷私活条件已达成！");
              persist();
            }
          }
          if (
            !locked &&
            !p.moving &&
            this.x > p.x + 36 &&
            this.x < p.x + p.w - 36
          )
            this.safe = { x: this.x, y: this.y };
        }
      }
    }
    if (isInTown(this.x) && this.town?.plane === "exterior") {
      const surfaceY = townGroundYAt(this.x);
      if (this.y > surfaceY + 12) {
        if (
          save.town?.manholeOpened &&
          this.x >= -3440 &&
          this.x <= -3260
        ) {
          this.x = -3350;
          this.vx *= 0.25;
          this.y = Math.max(this.y, TOWN_STREET_Y + 18);
          this.safe = { x: -3350, y: TOWN_SEWER_Y };
          this.town.plane = "sewer";
          save.town = { ...(save.town ?? defaultTownOocSave()), plane: "sewer" };
          this.applyOutlandBounds(true);
          sfx.play("gateCreak");
          toast("纵身跃入开启的巷口井洞 · 落入排水暗渠！");
          persist();
          render();
        } else {
          this.y = surfaceY;
          this.vy = 0;
          this.onGround = true;
        }
      }
    }
    if (inOutNow) {
      for (const slab of outlandDividerSlabs) {
        if (this.x + 12 > slab.left && this.x - 12 < slab.right) {
          if (this.vy < 0 && oldY - 54 >= slab.bottom && this.y - 54 < slab.bottom) {
            this.y = slab.bottom + 54;
            this.vy = 20;
          }
        }
        if (this.y - 44 < slab.bottom && this.y > slab.top + 28) {
          if (previousX <= slab.left - 13 && this.x > slab.left - 13) {
            this.x = slab.left - 13;
          } else if (previousX >= slab.right + 13 && this.x < slab.right + 13) {
            this.x = slab.right + 13;
          }
        }
      }
      // Ascending Rift Elevator on B2 left after defeating Morga
      if (
        save.outlandSeal &&
        this.x >= OUTLAND_ELEVATOR.left &&
        this.x <= OUTLAND_ELEVATOR.right &&
        this.y > OUTLAND_B1_Y + 6 &&
        this.y <= OUTLAND_B2_Y + 10 &&
        now >= this.elevatorCooldownUntil
      ) {
        this.y = Math.max(OUTLAND_B1_Y, this.y - 540 * dt);
        this.vy = 0;
        this.onGround = false;
        this.groundIndex = -1;
        this.airJumps = stats.maxAirJumps;
        if (this.y <= OUTLAND_B1_Y) {
          this.y = OUTLAND_B1_Y;
          this.onGround = true;
          this.elevatorCooldownUntil = now + 2.5;
          this.safe = { x: this.x, y: OUTLAND_B1_Y };
          sfx.play("boon");
          toast("已搭乘上升裂隙电梯返回地下一层「渊铁前哨」！");
        }
      }
    }
    if (!this.onGround && !locked && !snared && !dash) {
      if (!detectedWall) {
        for (const p of this.activePlatforms()) {
          if (Math.abs(p.y - GROUND_Y) >= 4) continue;
          if (this.y <= p.y + 12 || this.y >= GROUND_Y + 260) continue;
          if (move > 0 && Math.abs(this.x - (p.x - 15)) <= 10) {
            this.x = Math.min(this.x, p.x - 15);
            detectedWall = { side: 1, x: p.x };
            break;
          }
          if (move < 0 && Math.abs(this.x - (p.x + p.w + 15)) <= 10) {
            this.x = Math.max(this.x, p.x + p.w + 15);
            detectedWall = { side: -1, x: p.x + p.w };
            break;
          }
        }
      }
      if (detectedWall && move === detectedWall.side && this.vy > 0) {
        this.wallContact = {
          side: detectedWall.side,
          x: detectedWall.x,
          slideSpeed: 135,
        };
        this.vy = Math.min(this.vy, 135);
      } else {
        this.wallContact = undefined;
      }
    } else {
      this.wallContact = undefined;
    }
    if (!locked) {
      for (const pad of springPads) {
        if (
          Math.abs(this.x - pad.x) < 38 &&
          Math.abs(this.y - pad.y) < 34 &&
          now - (this.springAt.get(pad.id) ?? -999) > 0.28
        ) {
          this.vy = -pad.power;
          this.jumpCuttable = false;
          this.onGround = false;
          this.groundIndex = -1;
          this.lastGround = -999;
          this.airJumps = stats.maxAirJumps;
          this.launchAt = now;
          this.springAt.set(pad.id, now);
          this.effects.burst(pad.x, pad.y - 10, now, "jump", reduced);
          this.skillArt.wave(pad.x, pad.y - 8, now, 0.7, false);
          this.spawnFloatText("↑ 灵泉跃升", pad.x, pad.y - 54, "#b8f4df");
          sfx.play("spring");
          break;
        }
      }
    }
    const falling = this.skills.active;
    if (
      falling?.skill === "rise2" &&
      this.onGround &&
      this.slamFor !== falling.id
    ) {
      // The falling cut reaches the ground.
      this.slamFor = falling.id;
      this.skillArt.wave(this.x + this.facing * 20, this.y, now, 1, true);
      this.effects.burst(this.x, this.y, now, "land", reduced);
      sound(140);
      if (!reduced && preferences.shake) this.cameras.main.shake(140, 0.01);
      this.punch(0.05);
    }
    for (const hit of skillStep.hits) this.resolveSkillHit(hit);
    const fallFloor = isInOutland(this.x)
      ? OUTLAND_B2_Y + 190
      : isInTown(this.x) || this.town?.plane !== "exterior"
        ? TOWN_FLOOR_LIMIT_Y
        : GROUND_Y + 190;
    if (this.y > fallFloor) {
      if (this.clock < this.invulnUntil || this.clock - this.hurtAt < 1.5) {
        this.doll.reset();
        this.art.actor.reset();
        this.vx = 0;
        this.vy = 0;
        this.x = this.safe.x;
        this.y = this.safe.y;
        this.airJumps = this.stats.maxAirJumps;
        this.jumpCuttable = false;
        this.onGround = false;
        this.groundIndex = -1;
        this.spawnFloatText("晨风托回", this.x, this.y - 68, "#b8f4df");
      } else {
        this.damage(true);
      }
    }
    const inCombatChaos = !!(
      this.arena ||
      this.inEncounter ||
      (isInTown(this.x) && this.town?.hasActiveCombat())
    );
    if (!this.freezePreviewAi) {
      this.playElapsedSec += dt;
      if (!this.frame6sSynced && this.playElapsedSec >= 6.0) {
        this.frame6sSynced = true;
        this.syncViewportMetrics("elapsed-6s");
      }
      const inTownNow = isInTown(this.x);
      if (inTownNow !== this.frameWasInTown) {
        this.pendingFrameActions += 1;
        if (inTownNow) {
          this.syncViewportMetrics("enter-town");
          if (this.started && !this.freezePreviewAi) {
            void this.runEdgeTransitCheck("town");
          }
          if (!this.xmasRt.active) {
            const xTown = activateChristmasEasterEgg(this.xmasRt, {
              heroX: this.x,
              heroY: this.y,
              floorYAt: (px) => (isInTown(px) ? townGroundYAt(px) : GROUND_Y),
              now,
              forceOverride: getActiveCloudLiveOps()?.holidays?.christmas ?? "auto",
            });
            if (xTown.activated && xTown.announcement) {
              sfx.play("xmasJingle");
              toast(xTown.announcement);
            }
          }
          const todayCst = getCstDateString();
          const myHandle = ensurePulseHandle(save);
          const mySnitches =
            getWorldPulseSnapshot().cloudState?.snitchesByHandle?.[myHandle] ?? 0;
          const snitchSearch =
            typeof window !== "undefined"
              ? new URLSearchParams(window.location.search).get("snitchTest") === "1"
              : false;
          if (
            (mySnitches > 0 || snitchSearch) &&
            save.chaos?.snitchSettledDate !== todayCst
          ) {
            ensureChaosSave(save).snitchSettledDate = todayCst;
            persist();
            toast(
              `⚖ 全大陆收到 ${Math.max(1, mySnitches)} 份 20 珠币加急匿名举报！大审判官特派空降问候！`,
            );
            sfx.play("bossRoar");
            const ambushX = this.x + (this.facing >= 0 ? 220 : -220);
            if (!this.hasActiveSecretServiceAgent()) {
              this.enemies.push(
                createSecretServiceAgentEnemy({
                  id: `ss-snitch-${Math.floor(now * 100)}`,
                  npcId: "snitch-hit",
                  npcName: "举报执行特勤",
                  x: ambushX,
                  y: this.y,
                  plane: this.town?.plane ?? "exterior",
                  difficulty: save.difficulty ?? selectedDifficulty,
                  now,
                  heroX: this.x,
                }),
              );
            }
            this.royalCavalry.push(
              spawnRoyalCavalry({
                id: `cav-snitch-${++this.cavalrySerial}`,
                source: "debt",
                heroX: this.x,
                heroY: this.y,
                facing: this.facing >= 0 ? -1 : 1,
                now,
              }),
            );
          }
        }
      }
      this.frameWasInTown = inTownNow;
      if (inOutNow !== this.frameWasInOutland) {
        if (inOutNow && this.started && !this.freezePreviewAi) {
          void this.runEdgeTransitCheck("outland");
          if (!this.xmasRt.active) {
            const xOut = activateChristmasEasterEgg(this.xmasRt, {
              heroX: this.x,
              heroY: this.y,
              floorYAt: (px) => (isInTown(px) ? townGroundYAt(px) : GROUND_Y),
              now,
              forceOverride: getActiveCloudLiveOps()?.holidays?.christmas ?? "auto",
            });
            if (xOut.activated && xOut.announcement) {
              sfx.play("xmasJingle");
              toast(xOut.announcement);
            }
          }
        }
        this.frameWasInOutland = inOutNow;
      }
      const xEv = stepChristmasRuntime({
        rt: this.xmasRt,
        heroX: this.x,
        heroY: this.y,
        floorYAt: (px) => (isInTown(px) ? townGroundYAt(px) : GROUND_Y),
        dt,
        now,
      });
      if (xEv.collectedCount > 0) {
        this.hp = Math.min(this.maxHp, this.hp + xEv.healTotal);
        this.energy = Math.min(100, this.energy + xEv.energyTotal);
        if (xEv.coinsTotal > 0) chaosGrantBeadCoins(save, xEv.coinsTotal);
        recordTelemetryAction(
          save,
          telemetryBuf,
          "gingerbreadEaten",
          xEv.collectedCount,
        );
        this.effects.burst(this.x, this.y - 24, now, "collect", reduced);
        persist();
        render();
      }
      if (this.started && !this.freezePreviewAi) {
        tickTelemetryPlaytime(
          save,
          telemetryBuf,
          resolveCurrentTelemetryZone(),
          dt,
        );
        if (now - telemetryLastFlushAt >= TELEMETRY_FLUSH_INTERVAL_SEC) {
          telemetryLastFlushAt = now;
          void flushTelemetryNow();
        }
      }
      if (this.started && now - telemetryLastEvalAt >= 1.5) {
        telemetryLastEvalAt = now;
        maybeNotifyCoreAchievements();
      }
      for (const sKind of xEv.sfx) {
        sfx.play(sKind);
      }
      for (const ft of xEv.floatTexts) {
        this.spawnFloatText(ft.text, ft.x, ft.y, ft.color);
      }
      for (const tMsg of xEv.toasts) {
        toast(tMsg);
      }
      const planeNow: TownPlane = this.town?.plane ?? "exterior";
      if (planeNow !== this.frameLastPlane) {
        if (planeNow === "manor" && this.started && !this.freezePreviewAi) {
          void this.runEdgeTransitCheck("manor");
        }
        this.frameLastPlane = planeNow;
      }
      const fm = stepViewportFrame(dt, this.pendingFrameActions, inTownNow);
      if (fm.hardLocked && this.started && !this.freezePreviewAi) {
        triggerEdgeTamperLock("核心校准参数异常");
        render();
        return;
      }
      this.pendingFrameActions = 0;
      this.frameMetrics = fm;
      this.stepGhostRace(now);
      if (this.started && !this.freezePreviewAi) {
        astralClient.syncZone(
          resolveCurrentPresenceZone(),
          ensurePulseHandle(save),
          preferences.astralPresence !== false,
        );
        astralClient.tick(
          Date.now(),
          this.x,
          this.y,
          this.facing >= 0 ? 1 : -1,
          this.resolveGhostActionCode(now),
        );
      }
      if (fm.wantedBump > 0 && this.town && inTownNow) {
        const nextLv = Math.min(5, this.town.wanted.level + 1) as
          | 0
          | 1
          | 2
          | 3
          | 4
          | 5;
        if (nextLv > this.town.wanted.level) {
          this.town.setWantedPreview(nextLv, this.x, save);
        }
      }
      if (
        fm.summonPulse > 0 &&
        !this.hasActiveSecretServiceAgent() &&
        this.enemies.filter((e) => e.hp > 0).length < 10
      ) {
        const sx = this.x + (this.facing >= 0 ? 220 : -220);
        const agent = createSecretServiceAgentEnemy({
          id: `ss-patrol-${Math.floor(now * 100)}`,
          npcId: "miller",
          npcName: "果干摊主 · 米拉",
          x: sx,
          y: this.y,
          plane: inTownNow ? this.town?.plane ?? "exterior" : "exterior",
          difficulty: save.difficulty ?? selectedDifficulty,
          now,
          heroX: this.x,
        });
        this.enemies.push(agent);
        this.effects.burst(sx, this.y - 34, now, "defeat", reduced);
        sfx.play("blink");
      }
      if (
        shouldTriggerDecreeRepeal(
          save,
          this.playElapsedSec,
          isInTown(this.x),
          !!this.princess,
        )
      ) {
        markDecreeRepealed(save);
        this.decreePopupVisible = true;
        sfx.play("bossWarn", 360);
        persist();
        this.clearInput();
        render();
      }
      const hfTick = stepChaosHotfix(
        this.chaosPm,
        save,
        dt,
        now,
        inCombatChaos,
        this.killStreak,
      );
      if (hfTick.triggered) {
        if (hfTick.triggered.shieldGrant) {
          this.dewShield = Math.max(this.dewShield, hfTick.triggered.shieldGrant);
        }
        sfx.play("bossWarn", 420);
        toast(`${hfTick.triggered.tag} · ${hfTick.triggered.title}`);
        render();
      }
      const loanTick = stepDewLoan(this.chaosPm, save, now);
      if (loanTick.collectorStrikeNow) {
        sfx.play("bossRoar");
        if (!reduced && preferences.shake) this.cameras.main.shake(320, 0.015);
        this.effects.burst(this.x, this.y - 24, now, "hit", reduced);
        this.spawnFloatText("🐎 高利贷讨债撞飞!", this.x, this.y - 84, "#ff4d6d");
        toast(
          loanTick.defaultedNow
            ? "💸 露珠高利贷逾期！西维王国重骑兵跨区破门追债！"
            : "🐎 债主重骑兵再度破门讨债冲锋！",
        );
        this.royalCavalry.push(
          spawnRoyalCavalry({
            id: `debt-${++this.cavalrySerial}`,
            source: "debt",
            heroX: this.x,
            heroY: this.y,
            facing: this.x % 2 < 1 ? 1 : -1,
            now,
          }),
        );
      }
      if (isInTown(this.x) && this.town) {
        if (!this.wasInTownForSecretService) {
          this.wasInTownForSecretService = true;
          this.bourneRt.npcIdentities = rollTownNpcIdentities();
          this.bourneRt.tavernBrawlTriggeredThisVisit = false;
          if (isSecretServiceActive(save) && this.secretService.phase === "idle") {
            armSecretServiceForTownVisit(
              this.secretService,
              save,
              now,
              this.town.getExcludedNpcIds(),
            );
          }
        } else if (
          isSecretServiceActive(save) &&
          this.secretService.phase === "idle" &&
          !this.secretService.clearedThisVisit
        ) {
          armSecretServiceForTownVisit(
            this.secretService,
            save,
            now,
            this.town.getExcludedNpcIds(),
          );
        }
        const ssEvents = stepSecretServiceDisguise(
          this.secretService,
          dt * getActiveFactionMods().secretServiceRateMult,
          now,
          this.x,
          this.y,
          this.town.plane,
          save,
          this.freezePreviewAi,
        );
        for (const ssEv of ssEvents) {
          if (ssEv.kind === "unmask-start") {
            sfx.play("moonScan");
            this.effects.burst(ssEv.x, ssEv.y - 36, now, "awaken", reduced);
            toast(`⚡ 伪装识破！『${ssEv.npcName}』颈侧亮起传讯星纹——${ssEv.line}`);
          } else if (ssEv.kind === "spawn-agent") {
            forceDrawSword(this.town.etiquette, now);
            const agent = createSecretServiceAgentEnemy({
              id: ssEv.agentId,
              npcId: ssEv.npcId,
              npcName: ssEv.npcName,
              x: ssEv.x,
              y: ssEv.y,
              plane: ssEv.plane,
              difficulty: save.difficulty ?? selectedDifficulty,
              now,
              heroX: this.x,
            });
            this.enemies.push(agent);
            this.effects.burst(ssEv.x, ssEv.y - 34, now, "defeat", reduced);
            sfx.play("blink");
            sfx.play("thunderSlash");
            this.spawnFloatText("⚡ 王庭特勤 HIT!", ssEv.x, ssEv.y - 84, "#ff5a76");
            toast(
              `⚔ 精灵王庭特勤撕下『${ssEv.npcName}』的伪装，瞬步突袭！（0.28s 极限可弹起手）`,
            );
          }
        }
        const ssOverlay = buildSecretServiceArtOverlay(this.secretService, now);
        this.town.setSecretServiceVisualState(
          ssOverlay?.hiddenNpcId ?? null,
          ssOverlay,
        );
        this.town.westAssassin.chaosExtensionEnabled = true;
        this.town.wanted.chaosBallistaTriple = true;
        this.town.wanted.chaosSuperArmor = true;
        this.town.wanted.chaosCrossBorderEnabled = true;
        if (
          this.town.etiquette.swordDrawn &&
          !this.town.wanted.duelActive &&
          !this.town.isWestAssassinActive() &&
          !this.hasActiveSecretServiceAgent() &&
          this.x < -80
        ) {
          this.townSwordDrawnSec += dt;
          if (this.townSwordDrawnSec >= 1.0 && this.town.wanted.level < 3) {
            const maxEv = escalateTownImmediateMax(
              this.town.wanted,
              this.x,
              now,
              save,
            );
            if (maxEv.length > 0) this.applyTownCombatEvents(maxEv);
          } else if (
            this.townSwordDrawnSec >= 6.0 &&
            this.town.wanted.level === 3
          ) {
            const cbEv = escalateToCrossBorder(
              this.town.wanted,
              4,
              this.x,
              now,
              save,
            );
            if (cbEv.length > 0) this.applyTownCombatEvents(cbEv);
          }
        } else {
          this.townSwordDrawnSec = 0;
        }
        if (
          this.town.wanted.level >= 2 &&
          this.town.plane === "exterior" &&
          now >= this.townCavalrySpawnAt &&
          !this.royalCavalry.some(
            (c) => c.source === "town" && c.phase !== "defeated",
          )
        ) {
          this.townCavalrySpawnAt = now + 10.0;
          this.royalCavalry.push(
            spawnRoyalCavalry({
              id: `towncav-${++this.cavalrySerial}`,
              source: "town",
              heroX: this.x,
              heroY: this.y,
              facing: this.x < -2500 ? 1 : -1,
              now,
            }),
          );
          toast("🐎 西维王国重骑兵增援已冲入街区！");
        }
      } else {
        this.wasInTownForSecretService = false;
        this.secretService.clearedThisVisit = false;
        this.townSwordDrawnSec = 0;
        this.town?.setSecretServiceVisualState(null, null);
      }
      if (this.town && this.town.wanted.level >= 4) {
        this.town.wanted.chaosCrossBorderEnabled = true;
        const wl: 4 | 5 = this.town.wanted.level >= 5 ? 5 : 4;
        if (!this.airshipRt.active || this.airshipRt.wantedLevel < wl) {
          const wasAirActive = this.airshipRt.active;
          const msg = activateAirshipSupport(
            this.airshipRt,
            wl,
            this.x,
            this.y,
            now,
          );
          if (!wasAirActive) {
            recordTelemetryAction(save, telemetryBuf, "airshipSummons", 1);
          }
          toast(msg);
        }
        const aliveTroopers = this.enemies.filter(
          (e) => e.airforceTrooper && e.hp > 0,
        ).length;
        const airMinX = isInTown(this.x)
          ? TOWN_MIN_X + 60
          : isInOutland(this.x)
            ? 40100
            : 80;
        const airMaxX = isInTown(this.x)
          ? -60
          : isInOutland(this.x)
            ? 43900
            : WORLD_WIDTH - 80;
        const nearbyAirTargets: { x: number; y: number }[] = [];
        for (const e of this.enemies) {
          if (e.hp > 0 && !e.airforceTrooper && Math.abs(e.x - this.x) <= 480) {
            nearbyAirTargets.push({ x: e.x, y: e.y });
          }
        }
        if (this.town) {
          for (const u of this.town.wanted.units) {
            if (u.hp > 0 && u.phase !== "defeated" && Math.abs(u.x - this.x) <= 480) {
              nearbyAirTargets.push({ x: u.x, y: u.y });
            }
          }
        }
        for (const cav of this.royalCavalry) {
          if (cav.phase !== "defeated" && cav.hp > 0 && Math.abs(cav.x - this.x) <= 480) {
            nearbyAirTargets.push({ x: cav.x, y: cav.y });
          }
        }
        const airEv = stepAirshipRuntime({
          rt: this.airshipRt,
          wantedLevel: wl,
          heroX: this.x,
          heroY: this.y,
          floorYAt: (px) => (isInTown(px) ? townGroundYAt(px) : GROUND_Y),
          aliveTrooperCount: aliveTroopers,
          dt,
          now,
          minX: airMinX,
          maxX: airMaxX,
          nearbyTargets: nearbyAirTargets,
        });
        for (const sp of airEv.spawnTroopers) {
          const unit = createAirforceTrooperEnemy({
            role: sp.role,
            id: `air-trooper-${++this.airshipTrooperSerial}`,
            x: sp.x,
            floorY: sp.floorY,
            difficulty: save.difficulty ?? selectedDifficulty,
            now,
            heroX: this.x,
          });
          this.enemies.push(unit);
          this.effects?.burst(sp.x, sp.floorY - 24, now, "awaken", reduced);
        }
        for (const sKind of airEv.sfx) {
          sfx.play(sKind);
        }
        for (const bMsg of airEv.broadcasts) {
          toast(bMsg);
        }
        for (const d of airEv.detonations) {
          if (!reduced && preferences.shake) this.cameras.main.shake(170, 0.008);
          this.effects?.burst(d.x, d.y - 16, now, "awaken", reduced);

          // Player AOE impact (right-click parryable; hits even mounted tank hull)
          const hDist = Math.hypot(this.x - d.x, this.y - 28 - d.y);
          if (hDist <= d.radius) {
            const prevCause = this.lastDamageCause;
            this.lastDamageCause = {
              cause: "airforce-mana-barrage",
              killer: "星露领浮空艇魔力主炮",
            };
            const parried = this.damage(
              false,
              this.x - d.x,
              {
                kind: "wave",
                sourceX: d.x,
                sourceY: d.y,
                direction: this.x >= d.x ? 1 : -1,
                instance: `airship:shell:${d.shellId}`,
              },
              true,
              2,
            );
            if (parried) {
              this.lastDamageCause = prevCause;
              const lastBlast =
                this.airshipRt.blasts[this.airshipRt.blasts.length - 1];
              if (lastBlast) lastBlast.parried = true;
              this.invulnUntil = Math.max(this.invulnUntil, now + 0.55);
              this.spawnFloatText(
                "✦ 极限弹反舰载魔力炮!",
                this.x,
                this.y - 84,
                "#9ef7ff",
              );
              toast("✦ 极限弹反！偏转了星露领浮空艇魔力主炮冲击！");
            }
          }

          // Indiscriminate AOE across ALL active enemies (Elven squads, wild mobs, troopers)
          for (const e of this.enemies) {
            if (e.hp <= 0) continue;
            if (Math.hypot(e.x - d.x, e.y - d.y) <= d.radius) {
              const dir = e.x >= d.x ? 1 : -1;
              hurtCreature(e, now, dir, 95, true);
              e.hp = Math.max(0, e.hp - 12);
              liftCreature(e);
              if (e.crossBorderSquad) {
                this.airshipRt.elfHits += 1;
                this.spawnFloatText(
                  "💥 误炸精灵 -12!",
                  e.x,
                  e.y - 72,
                  "#ffd07b",
                );
                const quip = pickAirshipCollateralBroadcast(
                  "elf",
                  this.airshipRt,
                  now,
                );
                if (quip) toast(quip);
              } else {
                this.spawnFloatText(
                  "💥 舰炮轰飞 -12!",
                  e.x,
                  e.y - 72,
                  "#ff8e72",
                );
              }
              if (e.hp <= 0) this.onEnemyDefeated(e, now);
            }
          }

          // Indiscriminate AOE friendly-fire across Sivi town guards
          if (this.town) {
            for (const u of this.town.wanted.units) {
              if (u.hp <= 0 || u.phase === "defeated") continue;
              if (Math.hypot(u.x - d.x, u.y - d.y) <= d.radius) {
                const dmgU = Math.min(u.lockHp ? u.hp - 1 : u.hp, 6);
                u.hp = Math.max(u.lockHp ? 1 : 0, u.hp - Math.max(0, dmgU));
                u.flashUntil = now + 0.25;
                u.vy = -380;
                u.vx = (u.x >= d.x ? 1 : -1) * 260;
                u.staggerUntil = Math.max(u.staggerUntil, now + 0.9);
                if (u.hp > 0) u.phase = "stagger";
                this.airshipRt.friendlyFireHits += 1;
                this.spawnFloatText("💥 友军误伤 -6!", u.x, u.y - 72, "#ff758f");
                this.spawnFloatText(
                  "「舰长我是自己人啊!!」",
                  u.x,
                  u.y - 96,
                  "#ffe28a",
                );
                if (u.hp <= 0 && !u.lockHp) {
                  u.phase = "defeated";
                  u.defeatedAt = now;
                  u.deathDir = u.x >= d.x ? 1 : -1;
                }
                const quip = pickAirshipCollateralBroadcast(
                  "guard",
                  this.airshipRt,
                  now,
                );
                if (quip) toast(quip);
              }
            }
          }

          // Indiscriminate AOE across Sivi Royal Cavalry
          for (const cav of this.royalCavalry) {
            if (cav.phase === "defeated" || cav.hp <= 0) continue;
            if (Math.hypot(cav.x - d.x, cav.y - d.y) <= d.radius) {
              cav.hp = Math.max(0, cav.hp - 6);
              cav.vx = (cav.x >= d.x ? 1 : -1) * 260;
              cav.flashUntil = now + 0.25;
              if (cav.hp <= 0) cav.phase = "defeated";
              this.airshipRt.friendlyFireHits += 1;
              this.spawnFloatText(
                "💥 误炸重骑 -6!",
                cav.x,
                cav.y - 72,
                "#ff9e64",
              );
            }
          }

          if (isInTown(d.x)) {
            this.airshipRt.roofCollateral += 1;
            const quip = pickAirshipCollateralBroadcast(
              "tavern",
              this.airshipRt,
              now,
            );
            if (quip) toast(quip);
          }
        }

        // ★5 keeps both Stardew Airship + Elven Cross-Border squads fighting in parallel
        if (wl >= 5) {
          const cap = targetCrossBorderCount(5);
          if (now >= this.crossBorderReinforceAt) {
            const prevAlive = this.enemies.filter(
              (e) => e.crossBorderSquad && e.hp > 0,
            ).length;
            this.spawnCrossBorderSquad(cap, now);
            const nowAlive = this.enemies.filter(
              (e) => e.crossBorderSquad && e.hp > 0,
            ).length;
            if (nowAlive > prevAlive) {
              toast(`✦ ★5 跨界增援抵达！精灵军团：${nowAlive}/${cap}（浮空艇持续锁定中）`);
            }
            this.crossBorderReinforceAt = now + 5.0;
          }
        }
      } else {
        if (this.airshipRt.active) resetAirshipRuntime(this.airshipRt);
        if (
          save.chaos?.decreeRepealed &&
          !isInTown(this.x) &&
          !isInOutland(this.x) &&
          !this.arena &&
          !this.lockedEncounter &&
          now >= this.decreePatrolNextAt
        ) {
          this.decreePatrolNextAt = now + 38.0;
          const alivePatrol = this.enemies.filter(
            (e) => e.crossBorderSquad && e.hp > 0,
          ).length;
          if (alivePatrol < 2) {
            this.spawnCrossBorderSquad(2, now);
            toast("⚡ 律令已废！精灵军团 2 人巡逻小队无视界约空降庭院！");
          }
        }
      }
      const airTargetZoom = this.airshipRt.active ? 0.86 : 1;
      this.airshipZoom +=
        (airTargetZoom - this.airshipZoom) * Math.min(1, dt * 4.5);
      for (const cav of this.royalCavalry) {
        const cavStep = stepRoyalCavalry(
          cav,
          dt * getActiveMutatorMods().cavalrySpeedMult,
          now,
          this.x,
          this.y,
          this.clock < this.invulnUntil || this.clock < this.parryAt + 0.35,
        );
        if (cavStep.struckHero && cavStep.impact) {
          const parriedCav = this.damage(
            false,
            cav.facing,
            cavStep.impact,
            true,
            1,
          );
          if (parriedCav && parryRoyalCavalry(cav, now)) {
            this.effects.burst(cav.x, cav.y - 36, now, "awaken", reduced);
            sfx.play("shieldBreak");
            this.spawnFloatText(
              "🐎 弹反坠马!! 2×破甲",
              cav.x,
              cav.y - 88,
              "#ffe488",
            );
            toast("完美招架！重骑兵被震下马背，造成双倍伤害！");
          } else if (!parriedCav && cavStep.launchVy) {
            this.vy = cavStep.launchVy;
            this.onGround = false;
            this.spawnFloatText("🐎 重骑挑飞!", this.x, this.y - 84, "#ff5c72");
          }
        }
      }
      this.royalCavalry = this.royalCavalry.filter(
        (c) => c.phase !== "defeated",
      );
      const sg = stepSerenaGrudge(
        this.serenaGrudgeRt,
        save,
        now,
        inCombatChaos,
      );
      if (sg.boundHero) {
        this.snaredUntil = Math.max(this.snaredUntil, now + 0.14);
      }
      if (sg.phaseChanged) {
        sfx.play(sg.boundHero ? "moonScan" : "tone", sg.boundHero ? 480 : 720);
        if (sg.boundHero) {
          recordTelemetryAction(save, telemetryBuf, "serenaGrudges", 1);
        }
        render();
      }
      const eligibleInGarden =
        !isInTown(this.x) &&
        !isInOutland(this.x) &&
        !this.arena &&
        !this.inEncounter &&
        this.x > 260 &&
        this.x < 5400 &&
        this.etiquetteRt.phase === "idle";
      if (
        eligibleInGarden &&
        Math.abs(this.x - ELVEN_SKY_GATE.x) < 42 &&
        Math.abs(this.y - ELVEN_SKY_GATE.platformY) < 28 &&
        !this.onGround &&
        this.vy > 120 &&
        now - this.lastPhysicalGateOffenseAt > 14
      ) {
        this.lastPhysicalGateOffenseAt = now;
        const stomp = recordSerenaOffense(save, "physical-disrespect");
        sfx.play("moonScan");
        toast(stomp.line);
        persist();
      }
      if (this.gardenTrapRt.phase === "trapped") {
        this.snaredUntil = Math.max(this.snaredUntil, now + 0.14);
      }
      const trapTick = stepGardenTrap(
        this.gardenTrapRt,
        save,
        now,
        this.x,
        this.y,
        eligibleInGarden,
        this.facing,
      );
      if (trapTick.kind === "bait-spawned") {
        sfx.play("boon");
        if (trapTick.line) toast(trapTick.line);
        render();
      } else if (trapTick.kind === "sprung") {
        this.snaredUntil = Math.max(this.snaredUntil, this.gardenTrapRt.executeAt);
        sfx.play("moonBind");
        recordTelemetryAction(save, telemetryBuf, "gardenTraps", 1);
        if (trapTick.line) toast(trapTick.line);
        render();
      } else if (trapTick.kind === "executed") {
        sfx.play("bossRoar");
        this.executeHeroDefeat(null, "garden-hit-team");
        return;
      }
      const patrolTick = stepRoyalPatrol(
        this.patrolRt,
        save,
        now,
        this.x,
        this.y,
        eligibleInGarden,
      );
      if (
        this.patrolRt.phase === "demand-salute" &&
        ui.dataset.uiModal !== "1" &&
        Math.floor(now * 4) !== Math.floor((now - dt) * 4)
      ) {
        render();
      }
      if (patrolTick.violated) {
        if (patrolTick.line) toast(patrolTick.line);
        triggerGardenTrapImmediate(this.gardenTrapRt, this.x, this.y, now);
        this.snaredUntil = Math.max(this.snaredUntil, this.gardenTrapRt.executeAt);
        sfx.play("moonBind");
        persist();
        render();
        const bTick = stepBourneRuntime(
          save,
          this.bourneRt,
          now,
          isInTown(this.x),
        );
        for (const fRes of bTick.fallouts) {
          sfx.play("bossWarn");
          toast(`${fRes.headline} ${fRes.detail}`);
          persist();
          render();
        }
        if (bTick.newEvent) {
          sfx.play("moonScan");
          toast(
            `📡 晨雾情报动态【${bTick.newEvent.title}】：${bTick.newEvent.effectSummary}`,
          );
          render();
        }
        if (bTick.shouldOpenPolygraph) {
          this.clearInput();
          sfx.play("bossWarn");
          render();
        }
        if (bTick.unlocked.length > 0) {
          sfx.play("boon");
          toast(`🏆 解锁谍报成就：${bTick.unlocked.map((a) => a.title).join(" ")}`);
          persist();
          render();
        }
      }
      if (!isInTown(this.x) && this.activeMutator.periodicCoinSec > 0) {
        this.mutatorCoinTimer += dt;
        if (this.mutatorCoinTimer >= this.activeMutator.periodicCoinSec) {
          this.mutatorCoinTimer -= this.activeMutator.periodicCoinSec;
          chaosGrantBeadCoins(save, 1);
          this.spawnFloatText("+1 躺平低保", this.x, this.y - 68, "#ffd972");
          persist();
        }
      }
    }
    if (now < this.drunkUntil && !reduced) {
      this.cameras.main.setZoom(1 + Math.sin(now * 2.6) * 0.018);
    } else if (this.cameras.main.zoom !== 1) {
      this.cameras.main.setZoom(1);
    }
    const labTick = stepLabRuntime(
      save,
      this.labRt,
      now,
      this.x,
      this.y,
      this.energy,
      (cost) => {
        this.energy = Math.max(0, this.energy - cost);
      },
      this.bourneRt,
    );
    if (labTick.timeDebtTriggered) {
      this.frozenUntil = Math.max(this.frozenUntil, now + 3.0);
      sfx.play("moonBind");
      toast("⏱ 怀表时间债务清算！持灯者自身冻结 3 秒！");
      render();
    }
    if (labTick.immortalitySettledDamage > 0) {
      this.lastDamageCause = { cause: "lab-immortality-debt" };
      this.hp = Math.max(0, this.hp - labTick.immortalitySettledDamage);
      this.spawnFloatText(
        `🧪 生命债务 -${labTick.immortalitySettledDamage}`,
        this.x,
        this.y - 84,
        "#ff7a98",
      );
      if (this.hp <= 0) {
        this.executeHeroDefeat(null, "lab-immortality-debt");
        return;
      }
      render();
    }
    if (labTick.autoActivated) {
      this.applyRelicActivationSideEffects(labTick.autoActivated);
    }
    if (labTick.timestopDpsBurstChains > 0) {
      const burstDmg = Math.min(24, 4 + labTick.timestopDpsBurstChains * 2);
      this.damageEnemiesInRadius(this.x, this.y - 26, 460, burstDmg, 140, now);
      this.labRt.annihilationFlashUntil = Math.max(
        this.labRt.annihilationFlashUntil,
        now + 0.75,
      );
      sfx.play("explode");
      if (!reduced && preferences.shake) this.cameras.main.shake(300, 0.012);
      this.spawnFloatText(
        `⏱⚡ 时停刷DPS结算 ×${labTick.timestopDpsBurstChains}!`,
        this.x,
        this.y - 98,
        "#7cf7ff",
      );
      toast(this.labRt.lastBroadcast);
    }
    const aiDt =
      now < this.labRt.timeWatchUntil
        ? 0
        : dt *
          (this.chaosPm.activeHotfix?.enemySpeedMult ?? 1) *
          (now < this.labRt.statsConsoleUntil ? 3.0 : 1) *
          (now < this.labRt.enemyMacroUntil ? this.labRt.enemyMacroRate : 1);
    if (
      this.tankRt.mounted &&
      now < this.tankGravityUntil &&
      this.down("SPACE") &&
      !locked &&
      !stunned &&
      !frozen
    ) {
      this.vy = Math.max(-420, this.vy - 2800 * dt);
      this.onGround = false;
    }
    if (aiDt > 0) {
      this.stepBosses(now, aiDt);
    }
    this.stepArmoredTankSystems(now, aiDt > 0 ? aiDt : dt * 0.15);
    this.stepInquisitionSystems(now, aiDt > 0 ? aiDt : dt * 0.15);
    if (this.onGround && !dash)
      this.stride +=
        Math.abs(this.x - previousX) / (Math.abs(this.vx) > 180 ? 78 : 58);
    // What the creatures can read of the player this step.
    const swing = this.skills.active;
    const view = this.enemyView;
    view.x = this.x;
    view.y = this.y;
    view.vx = this.vx;
    view.onGround = this.onGround;
    view.hp = this.hp;
    view.attacking = !!swing && swing.phase !== "recovery";
    view.casting =
      swing && swing.phase === "anticipation" && isSkill(swing.skill)
        ? swing.id
        : undefined;
    view.snared = this.snared;
    view.frozen = this.frozen;
    view.chilled = this.chilled;
    view.parrying =
      !this.doll.state.active &&
      swing?.skill === "parry" &&
      swing.age < this.frameMetrics.parryWindowSec;
    view.facing = this.facing;
    this.tickEncounters(now);
    this.tickRespawns(now);
    if (this.town && (isInTown(this.x) || this.town.hasActiveCombat())) {
      const heroParryWhiffing =
        this.skills.active?.skill === "parry" &&
        this.skills.active.age >= WEST_ASSASSIN_PARRY_WINDOW;
      const townTick = this.town.stepAllSystems(
        dt,
        now,
        this.x,
        this.y,
        this.down("ATTACK"),
        this.attackAt,
        this.down("C"),
        this.down("S") || this.down("DOWN"),
        save,
        this.freezePreviewAi,
        heroParryWhiffing,
      );
      if (townTick.etiquetteToast) {
        toast(townTick.etiquetteToast);
      }
      if (townTick.combatEvents.length > 0) {
        this.applyTownCombatEvents(townTick.combatEvents);
      }
      if (townTick.cellarEvents.length > 0) {
        this.applyTownCellarEvents(townTick.cellarEvents);
      }
      if (townTick.stealthEvents.length > 0) {
        this.applyTownStealthEvents(townTick.stealthEvents);
      }
      if (townTick.assistEvents.length > 0) {
        this.applyTownAssistEvents(townTick.assistEvents);
      }
      if (townTick.westAssassinEvents.length > 0) {
        this.applyWestAssassinEvents(townTick.westAssassinEvents, now);
      }
    }
    this.applyEliteAuras(now);
    const events: CreatureEvent[] = [];
    if (!this.freezePreviewAi) {
      coordinateChaosCreatures(
        this.enemies.filter((e) => !e.dormant),
        now,
        view,
      );
      this.enemies.forEach((e, idx) => {
        if (
          e.secretServicePlane &&
          this.town &&
          e.secretServicePlane !== this.town.plane
        ) {
          return;
        }
        if (e.secretServiceAgent && e.hp > 0) {
          if (e.secretServicePlane === "exterior") {
            e.floor = townGroundYAt(e.x);
          }
          if (
            now >= (e.secretServiceNextBlinkAt ?? Infinity) &&
            (e.phase === "engage" || e.phase === "recover") &&
            e.bound <= now &&
            Math.abs(e.x - this.x) < 420
          ) {
            const minX = (e.edgeMin ?? e.minX) + 28;
            const maxX = (e.edgeMax ?? e.maxX) - 28;
            const behindX = Math.max(
              minX,
              Math.min(maxX, this.x - this.facing * 92),
            );
            e.blinkFromX = e.x;
            e.x = behindX;
            e.floor =
              e.secretServicePlane === "exterior"
                ? townGroundYAt(behindX)
                : e.floor;
            e.y = e.floor;
            e.blinkAt = now;
            e.dir = this.x >= e.x ? 1 : -1;
            e.secretServiceNextBlinkAt = now + 4.6;
            sfx.play("blink");
            this.spawnFloatText("⚡ 瞬步切背!", e.x, e.y - 78, "#94e8ff");
          }
          if (now >= (e.secretServiceQuipAt ?? Infinity)) {
            e.secretServiceQuipAt = now + 7.5;
            const quipIdx =
              Math.floor(now * 3) % SECRET_SERVICE_COMBAT_LINES.length;
            toast(SECRET_SERVICE_COMBAT_LINES[quipIdx]!);
          }
        }
        if ((e.crossBorderSquad || e.airforceTrooper) && e.hp > 0) {
          const tetherDist = e.airforceTrooper ? 920 : 1050;
          const redeployOffset = e.airforceTrooper ? 360 : 420;
          if (this.town && this.town.wanted.level >= 4) {
            e.home = this.x;
            if (Math.abs(e.x - this.x) > tetherDist) {
              const inTownNow = isInTown(this.x);
              const minBound = inTownNow ? TOWN_MIN_X + 120 : 90;
              const maxBound = inTownNow ? -90 : WORLD_WIDTH - 90;
              e.x = Math.max(
                minBound,
                Math.min(
                  maxBound,
                  this.x + (idx % 2 === 0 ? -redeployOffset : redeployOffset),
                ),
              );
              e.floor = isInTown(e.x) ? townGroundYAt(e.x) : GROUND_Y;
              e.y = e.elite === "elf-chanter" ? e.floor - 62 : e.floor;
              e.phase = "engage";
            } else {
              e.floor = isInTown(e.x) ? townGroundYAt(e.x) : GROUND_Y;
            }
          } else {
            e.floor = isInTown(e.x) ? townGroundYAt(e.x) : GROUND_Y;
          }
        }
        if (Math.abs(e.x - this.x) > 1300) {
          // Out of the fight: forget it and head home.
          if (e.phase !== "patrol") e.phase = "return";
          e.warn = 0;
          e.token = e.go = undefined;
          e.cool = Math.max(e.cool, now + 0.3);
          return;
        }
        const before = e.phase;
        const isKnightCleave =
          e.elite === "knight" && e.knightSkill === "cleave";
        const isFrostSlam =
          isFrostWarden(e) &&
          (e.frostSkill === "slam" || e.frostLastSkill === "slam");
        const wasHeroFrozen = this.frozen;
        const prevHurtAt = this.hurtAt;
        if (now < this.labRt.enemyMacroUntil && e.hp > 0) {
          e.cool = Math.min(e.cool, now);
        }
        const hitConnected = stepChaosCreature(
          e,
          now,
          e.secretServiceAgent ? aiDt * 1.18 : aiDt,
          view,
          events,
        );
        if (hitConnected && e.crossBorderSquad) {
          this.lastDamageCause = {
            cause: "elf-crossborder",
            killer: e.eliteName,
          };
        }
        if (hitConnected && e.airforceTrooper) {
          this.lastDamageCause = {
            cause: "airforce-trooper",
            killer: e.eliteName ?? "星露空突兵",
          };
        }
        if (hitConnected && e.secretServiceAgent) {
          this.lastDamageCause = {
            cause: "secret-service",
            killer: e.secretServiceNpcName ?? "晨雾镇居民",
          };
        }
        if (hitConnected && now < this.labRt.enemyMacroUntil) {
          this.lastDamageCause = {
            cause: "lab-combo-macro",
            killer: e.eliteName ?? "蹭网零CD敌人",
          };
        }
        const parried =
          hitConnected &&
          this.damage(
            false,
            this.x - e.x,
            {
              kind: chaosCreatureTuning(e).flying ? "flying" : "ground",
              sourceX: e.x,
              sourceY: e.y,
              direction: e.attackDir,
              instance: `${e.id}:strike:${e.phaseAt}`,
            },
            !isFrostSlam,
            isKnightCleave || (isFrostSlam && wasHeroFrozen) ? 2 : 1,
          );
        if (
          hitConnected &&
          !parried &&
          isFrostWarden(e) &&
          this.hurtAt !== prevHurtAt
        ) {
          if (isFrostSlam && wasHeroFrozen) {
            this.frozenUntil = -999;
            this.freezeBreakAt = now;
            this.freezeImmuneUntil = now + 2.5;
            this.freezeStruggleCount = 0;
            this.spawnFloatText("碎冰重创 -2!", this.x, this.y - 88, "#ff9eb0");
          } else {
            this.applyHeroFrost(now);
          }
        }
        if (parried) {
          const parriedThunder = e.elite === "thunder" && !!e.thunderSlash;
          staggerCreature(e, now, e.x < this.x ? -1 : 1);
          if (isKnightCleave) {
            for (let wi = this.groundWaves.length - 1; wi >= 0; wi--) {
              if (this.groundWaves[wi].knight) this.groundWaves.splice(wi, 1);
            }
            if (now < this.snaredUntil) {
              this.snaredUntil = -999;
              this.snareBreakUntil = now + 0.8;
              this.energy = Math.min(100, this.energy + 15);
              this.effects.burst(this.x, this.y - 30, now, "awaken", reduced);
              this.spawnFloatText("破链反制!", this.x, this.y - 82, "#f2d4ff");
            } else {
              this.energy = Math.min(100, this.energy + 12);
              this.spawnFloatText("魔剑弹破!", e.x, e.y - 82, "#d88cff");
            }
            sfx.play("shieldBreak");
          } else if (parriedThunder) {
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText("雷斩弹破!", e.x, e.y - 78, "#9ef6ff");
            sfx.play("shieldBreak");
          } else if (e.elite === "elf-shield") {
            e.elfShieldBrokenUntil = now + 2.0;
            e.elfBash = false;
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText("破盾弹反!", e.x, e.y - 78, "#9ef5c8");
            sfx.play("shieldBreak");
          } else if (e.elite === "rift-sword" || e.elite === "rift-saber") {
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText(
              e.elite === "rift-sword" ? "暗渊破势!" : "居合弹破!",
              e.x,
              e.y - 80,
              e.elite === "rift-sword" ? "#d8a8ff" : "#ff8da8",
            );
            sfx.play("shieldBreak");
          } else if (isFrostWarden(e)) {
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText("寒戟弹破!", e.x, e.y - 82, "#9ef6ff");
            sfx.play("shieldBreak");
          } else if (isChimeSylph(e)) {
            this.energy = Math.min(100, this.energy + 12);
            this.spawnFloatText("破翼弹反!", e.x, e.y - 82, "#9efad4");
            sfx.play("shieldBreak");
          }
        }
        if (e.phase === "windup" && before !== "windup") {
          sound(chaosCreatureTuning(e).flying ? 330 : 210);
          if (creatureKind(e.type) === "stalker") sfx.play("blink");
        }
      });
    } else {
      this.stepPreviewLotusPose(now);
    }
    for (const bowl of stepCorpseCollisions(this.enemies, now)) {
      this.effects.burst(
        bowl.target.x,
        bowl.target.y - 24,
        now,
        "hit",
        reduced,
        bowl.direction,
      );
      this.skillArt.impact(
        bowl.target.x,
        bowl.target.y - 24,
        now,
        bowl.direction,
        0.85,
      );
      if (bowl.result === "blocked") {
        sfx.play("shieldBreak");
      } else {
        sfx.play("hit");
        this.spawnFloatText(
          "撞击!",
          bowl.target.x,
          bowl.target.y - 64,
          "#ffe49c",
        );
        if (bowl.target.hp <= 0) this.onEnemyDefeated(bowl.target, now);
      }
    }
    for (const ev of events) {
      if (ev.kind === "projectile") {
        this.projectiles.push({
          id: `proj-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 8,
          born: now,
          life: 2.6,
          damage: 1,
          color: 0x9ef5b9,
        });
        sfx.play("spit");
      } else if (ev.kind === "shockwave") {
        for (const dir of [-1, 1]) {
          this.groundWaves.push({
            id: `wave-${++this.projSerial}`,
            x: ev.x + dir * 24,
            y: ev.y,
            vx: dir * 340,
            radius: 26,
            height: 36,
            born: now,
            life: 0.95,
          });
        }
        this.effects.burst(ev.x, ev.y, now, "land", reduced);
        this.skillArt.wave(ev.x, ev.y, now, 0.9, true);
        sfx.play("bossSlam");
        if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.008);
      } else if (ev.kind === "explode") {
        if (!ev.enemy.mirageOf)
          recordBestiary(save, creatureKind(ev.enemy.type));
        if (ev.enemy.ambient) ev.enemy.respawnAt = now + 40;
        this.explodeAt(ev.x, ev.y, ev.radius, now, ev.enemy.id, true);
      } else if (ev.kind === "venom") {
        this.venomPools.push({
          id: `venom-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          radius: 72,
          born: now,
          until: now + 4,
          lastTick: -999,
        });
      } else if (ev.kind === "mirage-split") {
        this.spawnMirageClone(ev.enemy, now);
      } else if (ev.kind === "thunder-charge") {
        sfx.play("thunderCharge");
      } else if (ev.kind === "thunder-slash") {
        sfx.play("thunderSlash");
        this.effects.burst(
          (ev.fromX + ev.toX) * 0.5,
          ev.y,
          now,
          "hit",
          reduced,
          Math.sign(ev.toX - ev.fromX) || 1,
        );
        this.skillArt.wave(ev.fromX, ev.y + 20, now, 0.75, false);
        if (!reduced && preferences.shake) this.cameras.main.shake(110, 0.006);
      } else if (ev.kind === "thunder-aftershock") {
        this.thunderBolts.push({
          id: `tbolt-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now + 0.42,
          end: now + 0.62,
          hit: false,
        });
      } else if (ev.kind === "lotus-charge") {
        sfx.play("lotusDraw");
      } else if (ev.kind === "lotus-shot") {
        this.projectiles.push({
          id: `lotus-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: ev.snipe ? 10 : 7,
          born: now,
          life: 2.2,
          lotus: true,
          snipe: ev.snipe,
          damage: 1,
          color: ev.snipe ? 0xff5a4f : 0xff7b66,
        });
        if (!ev.snipe || ev.enemy.lotusShotCount !== undefined)
          sfx.play("lotusShot");
      } else if (ev.kind === "lotus-mine") {
        this.lotusMines.push({
          id: `lmine-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now + 0.85,
          end: now + 1.15,
          hit: false,
        });
      } else if (ev.kind === "knight-snare-cast") {
        sfx.play("knightChain");
        this.knightSnares.push({
          id: `ksnare-${++this.projSerial}`,
          x: ev.targetX,
          y: ev.enemy.floor,
          radius: ev.radius,
          born: now,
          at: now + 0.62,
          end: now + 0.92,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "knight-cleave-charge") {
        sfx.play("knightCharge");
      } else if (ev.kind === "knight-cleave") {
        sfx.play("knightCleave");
        if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.008);
        this.effects.burst(ev.x, ev.y - 28, now, "hit", reduced, ev.dir);
        this.skillArt.wave(ev.x, ev.y - 20, now, 0.9, false);
        this.groundWaves.push({
          id: `kwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 460,
          radius: 34,
          height: 48,
          born: now,
          life: 0.9,
          color: 0xb774ff,
          knight: true,
        });
      } else if (ev.kind === "elf-shield-bash") {
        sfx.play("elfShieldClang");
      } else if (ev.kind === "elf-arrow") {
        this.projectiles.push({
          id: `earrow-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 7,
          born: now,
          life: 2.2,
          elfArrow: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0x8ef5c8,
        });
        sfx.play("lotusShot");
      } else if (ev.kind === "elf-arrow-rain") {
        sfx.play("elfArrowRain");
        for (const tx of ev.targets) {
          this.elfHazards.push({
            id: `erain-${++this.projSerial}`,
            kind: "arrow-rain",
            x: tx,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + 0.68,
            end: now + 1.02,
            hit: false,
            sourceId: ev.enemy.id,
          });
        }
      } else if (ev.kind === "elf-chant-start") {
        sfx.play("elfChant");
      } else if (ev.kind === "elf-chant-buff") {
        const allies = this.enemies
          .filter(
            (a) =>
              a.id !== ev.enemy.id &&
              !a.dormant &&
              a.hp > 0 &&
              isElfLegion(a) &&
              Math.hypot(a.x - ev.enemy.x, a.y - ev.enemy.y) <= 480,
          )
          .sort(
            (a, b) =>
              Math.hypot(a.x - ev.enemy.x, a.y - ev.enemy.y) -
              Math.hypot(b.x - ev.enemy.x, b.y - ev.enemy.y),
          )
          .slice(0, 2);
        for (const a of allies) {
          a.wardShield = 1;
          a.elfBuffUntil = now + 3.5;
          if (!a.elfHealedOnce && a.hp < (a.maxHp ?? a.hp)) {
            const max = a.maxHp ?? a.hp;
            const heal = Math.max(2, Math.round(max * 0.2));
            a.hp = Math.min(max, a.hp + heal);
            a.elfHealedOnce = true;
            this.spawnFloatText(`+${heal} ♥ 星辉`, a.x, a.y - 72, "#ffe694");
          } else {
            this.spawnFloatText("星辉祝福!", a.x, a.y - 72, "#f3d67a");
          }
          this.effects.burst(a.x, a.y - 34, now, "collect", reduced);
        }
        sfx.play("boon");
      } else if (ev.kind === "elf-arcane-orb") {
        this.projectiles.push({
          id: `eorb-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 9,
          born: now,
          life: 3.2,
          arcaneOrb: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0xf3d67a,
        });
        sfx.play("spit");
      } else if (ev.kind === "elf-blade-enchant") {
        sfx.play("elfEnchant");
        const label =
          ev.enchant === "flame"
            ? "炎刃附魔!"
            : ev.enchant === "frost"
              ? "霜刃附魔!"
              : "奥刃附魔!";
        const col =
          ev.enchant === "flame"
            ? "#ff9058"
            : ev.enchant === "frost"
              ? "#78dcff"
              : "#f3d67a";
        this.spawnFloatText(label, ev.x, ev.y - 60, col);
        this.effects.burst(ev.x, ev.y - 16, now, "collect", reduced);
      } else if (ev.kind === "elf-blade-wave") {
        const col =
          ev.enchant === "flame"
            ? 0xff7b42
            : ev.enchant === "frost"
              ? 0x78dcff
              : 0xf3d67a;
        if (ev.ground) {
          this.groundWaves.push({
            id: `ebwave-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.vx,
            radius: 30,
            height: 42,
            born: now,
            life: 0.85,
            color: col,
          });
        } else {
          this.projectiles.push({
            id: `ebproj-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.vx,
            vy: ev.vy,
            radius: 22,
            born: now,
            life: 1.5,
            elfBladeWave: true,
            enchant: ev.enchant,
            facing: Math.sign(ev.vx) || 1,
            sourceId: ev.enemy.id,
            damage: 1,
            color: col,
          });
        }
        sfx.play("heavySlash");
      } else if (ev.kind === "elf-flame-trail") {
        this.elfHazards.push({
          id: `eflame-${++this.projSerial}`,
          kind: "flame-trail",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now + 0.52,
          end: now + 1.0,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "elf-frost-pulse") {
        this.elfHazards.push({
          id: `efrost-${++this.projSerial}`,
          kind: "frost-pulse",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now,
          end: now + 0.45,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "rift-wave") {
        this.projectiles.push({
          id: `rwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: !ev.fast ? 18 : 22,
          born: now,
          life: !ev.fast ? 1.15 : 1.55,
          elfBladeWave: true,
          facing: Math.sign(ev.vx) || 1,
          sourceId: ev.enemy.id,
          damage: 1,
          color: !ev.fast ? 0xff4d73 : 0xa855f7,
        });
        sfx.play("heavySlash");
      } else if (ev.kind === "rift-iai") {
        sfx.play("thunderSlash");
        this.effects.burst(
          (ev.fromX + ev.toX) * 0.5,
          ev.y,
          now,
          "hit",
          reduced,
          Math.sign(ev.toX - ev.fromX) || 1,
        );
        this.skillArt.wave(ev.fromX, ev.y + 18, now, 0.85, false);
        if (!reduced && preferences.shake) this.cameras.main.shake(95, 0.0055);
      } else if (ev.kind === "rift-leap-wave") {
        sfx.play("knightCleave");
        if (!reduced && preferences.shake) this.cameras.main.shake(120, 0.0065);
        this.effects.burst(ev.x, ev.y - 24, now, "hit", reduced, ev.dir);
        this.skillArt.wave(ev.x, ev.y - 16, now, 0.85, false);
        this.groundWaves.push({
          id: `rlwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 420,
          radius: 30,
          height: 44,
          born: now,
          life: 0.85,
          color: 0xf43f5e,
        });
      } else if (ev.kind === "rift-guard-counter") {
        const dir = ev.enemy.dir || 1;
        sfx.play("elfShieldClang");
        this.effects.burst(ev.x, ev.y, now, "hit", reduced, dir);
        this.spawnFloatText("暗渊反刺!", ev.x, ev.y - 46, "#d8a8ff");
      } else if (ev.kind === "witch-fireball") {
        sfx.play("lotusShot");
        this.effects.burst(
          ev.x,
          ev.y,
          now,
          "hit",
          reduced,
          Math.sign(ev.vx) || 1,
        );
        this.projectiles.push({
          id: `wfire-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 13,
          born: now,
          life: 3.2,
          damage: 1,
          fireball: true,
          color: 0xff8c42,
        });
      } else if (ev.kind === "witch-bind") {
        sfx.play("knightChain");
        this.witchHazards.push({
          id: `wbind-${++this.projSerial}`,
          kind: "witch-bind",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now,
          end: now + 0.55,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "witch-explosion") {
        sfx.play("explode");
        if (!reduced && preferences.shake) this.cameras.main.shake(190, 0.011);
        this.witchHazards.push({
          id: `wexp-${++this.projSerial}`,
          kind: "witch-explosion",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now,
          end: now + 0.65,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "frost-pillar-summon") {
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX),
        };
        sfx.play("bossSlam");
        const created = spawnFrostPillars(
          this.frostPillars,
          ev.x,
          ev.y,
          ev.dir,
          ev.count,
          now,
          ev.enemy.id,
          sealBounds,
          () => `fp-${++this.projSerial}`,
        );
        for (const fp of created) {
          this.effects.burst(fp.x, fp.y - 24, now, "hit", reduced);
        }
      } else if (ev.kind === "frost-slam-wave") {
        sfx.play("knightCleave");
        if (!reduced && preferences.shake) this.cameras.main.shake(150, 0.008);
        this.effects.burst(ev.x, ev.y - 24, now, "hit", reduced, ev.dir);
        this.groundWaves.push({
          id: `fwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 380,
          radius: 32,
          height: 46,
          born: now,
          life: 0.72,
          color: 0x7ee8ff,
          frostWave: true,
        });
        for (let fi = this.frostPillars.length - 1; fi >= 0; fi--) {
          const fp = this.frostPillars[fi];
          if (fp.state !== "standing" || Math.abs(fp.x - ev.x) > 360) continue;
          this.effects.burst(fp.x, fp.y - 28, now, "defeat", reduced);
          for (const wdir of [-1, 1] as const) {
            this.groundWaves.push({
              id: `fpwave-${++this.projSerial}`,
              x: fp.x + wdir * 16,
              y: fp.y,
              vx: wdir * 360,
              radius: 26,
              height: 42,
              born: now,
              life: 0.65,
              color: 0x7ee8ff,
              frostWave: true,
            });
          }
          this.frostPillars.splice(fi, 1);
        }
      } else if (ev.kind === "chime-bell-summon") {
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        sfx.play("bead", 880);
        const created = spawnChimeBells(
          this.chimeBells,
          ev.x,
          ev.floor,
          now,
          ev.enemy.id,
          sealBounds,
          () => `cb-${++this.projSerial}`,
        );
        for (const cb of created) {
          this.effects.burst(cb.x, cb.y, now, "collect", reduced);
        }
      } else if (ev.kind === "chime-wind-fan") {
        this.projectiles.push({
          id: `cwn-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 10,
          born: now,
          life: 2.8,
          chimeNote: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0x9efad4,
        });
      } else if (ev.kind === "chime-updraft") {
        spawnChimeUpdraft(
          this.chimeUpdrafts,
          ev.x,
          ev.floor,
          now,
          () => `cu-${++this.projSerial}`,
        );
        this.effects.burst(ev.x, ev.floor - 28, now, "jump", reduced);
        sfx.play("jump");
      } else if (ev.kind === "chime-chord-burst") {
        sfx.play("bossSlam");
        this.effects.burst(ev.x, ev.y, now, "hit", reduced);
        this.skillArt.wave(ev.x, ev.y, now, 1.05, false);
        if (!reduced && preferences.shake) this.cameras.main.shake(125, 0.007);
        const dist = Math.hypot(this.x - ev.x, this.y - 28 - ev.y);
        if (dist <= ev.radius) {
          const dir = this.x < ev.x ? -1 : 1;
          this.damage(
            false,
            dir,
            {
              kind: "flying",
              sourceX: ev.x,
              sourceY: ev.y,
              direction: dir,
              instance: `cchord:${ev.enemy.id}:${Math.floor(now * 100)}`,
            },
            false,
            1,
          );
        }
        const bursts = detonateHostileChimeBells(this.chimeBells, now);
        for (const b of bursts) {
          this.effects.burst(b.x, b.y, now, "hit", reduced);
          if (Math.hypot(this.x - b.x, this.y - 28 - b.y) <= b.radius) {
            const dir = this.x < b.x ? -1 : 1;
            this.damage(
              false,
              dir,
              {
                kind: "flying",
                sourceX: b.x,
                sourceY: b.y,
                direction: dir,
                instance: `cbellburst:${Math.floor(b.x)}:${Math.floor(now * 100)}`,
              },
              false,
              1,
            );
          }
        }
      } else if (ev.kind === "prism-mirror-deploy") {
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        sfx.play("bead", 940);
        const created = spawnPrismMirrors(
          this.prismMirrors,
          ev.x,
          ev.floor,
          ev.count,
          now,
          ev.enemy.id,
          sealBounds,
          () => `pm-${++this.projSerial}`,
        );
        for (const pm of created) {
          this.effects.burst(pm.x, pm.y, now, "collect", reduced);
        }
      } else if (ev.kind === "prism-needle") {
        this.projectiles.push({
          id: `pn-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 8,
          born: now,
          life: 2.6,
          prismNeedle: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0x9ef4ff,
        });
      } else if (ev.kind === "prism-blink") {
        sfx.play("blink");
        this.effects.burst(ev.fromX, ev.y, now, "collect", reduced);
        this.effects.burst(ev.toX, ev.y, now, "collect", reduced);
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        spawnPrismMirrors(
          this.prismMirrors,
          ev.fromX,
          ev.floor,
          1,
          now,
          ev.enemy.id,
          sealBounds,
          () => `pm-${++this.projSerial}`,
        );
      } else if (ev.kind === "prism-beam-fire") {
        const sourceMirrors = this.prismMirrors.filter(
          (m) => m.sourceId === ev.enemy.id && now < m.expiresAt,
        );
        const path = computePrismBeamPath(
          { x: ev.fromX, y: ev.fromY },
          sourceMirrors,
          { x: ev.targetX, y: ev.targetY },
        );
        if (path.hitsWeaver) {
          const double = path.reflectedCount >= 2;
          this.prismBeams.push({
            id: `pbeam-${++this.projSerial}`,
            points: path.points,
            born: now,
            expiresAt: now + 0.36,
            kind: double ? "double-reflect" : "single-reflect",
          });
          for (const m of sourceMirrors) {
            if (m.state === "reflected") m.expiresAt = now + 0.35;
          }
          const e = ev.enemy;
          const dmg = double ? 4 : 2;
          const dir = Math.sign(e.x - this.x) || 1;
          for (let k = 0; k < dmg && e.hp > 0; k++) {
            hurtCreature(e, now, dir, k === 0 ? 45 : 10, true);
          }
          if (e.hp > 0) {
            overheatPrismWeaver(
              e,
              now,
              double ? PRISM_OVERHEAT_DOUBLE : PRISM_OVERHEAT_SINGLE,
              dir,
            );
          }
          this.effects.burst(e.x, e.y - 32, now, "hit", reduced, dir);
          this.skillArt.impact(e.x, e.y - 32, now, dir, 1);
          sfx.play("shieldBreak");
          if (!reduced) {
            this.hitPause = Math.max(this.hitPause, double ? 0.095 : 0.065);
            if (preferences.shake)
              this.cameras.main.shake(
                double ? 170 : 120,
                double ? 0.01 : 0.007,
              );
          }
          this.spawnFloatText(
            double ? "双镜回光 -4!" : "折镜回光 -2!",
            e.x,
            e.y - 88,
            "#ffe48a",
          );
          if (e.hp <= 0) this.onEnemyDefeated(e, now);
        } else {
          sfx.play("thunderSlash");
          this.prismBeams.push({
            id: `pbeam-${++this.projSerial}`,
            points: path.points,
            born: now,
            expiresAt: now + 0.28,
            kind: "hostile",
          });
          if (beamHitsPoint(path.points, this.x, this.y - 28, 28)) {
            const dir = this.x < ev.fromX ? -1 : 1;
            const parried = this.damage(
              false,
              dir,
              {
                kind: "flying",
                sourceX: ev.fromX,
                sourceY: ev.fromY,
                direction: dir,
                instance: `pbeam:${ev.enemy.id}:${Math.floor(now * 100)}`,
              },
              true,
              1,
            );
            if (parried) {
              const e = ev.enemy;
              this.prismBeams.push({
                id: `pbeam-parry-${++this.projSerial}`,
                points: [
                  { x: this.x, y: this.y - 28 },
                  { x: e.x, y: e.y - 32 },
                ],
                born: now,
                expiresAt: now + 0.34,
                kind: "parry-reflect",
              });
              const rdir = Math.sign(e.x - this.x) || 1;
              for (let k = 0; k < 2 && e.hp > 0; k++) {
                hurtCreature(e, now, rdir, k === 0 ? 40 : 10, true);
              }
              if (e.hp > 0) {
                overheatPrismWeaver(e, now, PRISM_PARRY_STAGGER, rdir);
              }
              this.energy = Math.min(100, this.energy + 15);
              sfx.play("shieldBreak");
              this.effects.burst(e.x, e.y - 32, now, "hit", reduced, rdir);
              this.spawnFloatText("极限弹光 -2!", e.x, e.y - 88, "#9ef8ff");
              if (e.hp <= 0) this.onEnemyDefeated(e, now);
            }
          }
        }
      } else if (ev.kind === "abyss-fireball" || ev.kind === "abyss-bolt") {
        const snipe = ev.kind === "abyss-bolt";
        this.projectiles.push({
          id: `abyss-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: snipe ? 10 : 9,
          born: now,
          life: snipe ? 2.4 : 2.8,
          sourceId: ev.enemy.id,
          damage: 1,
          color: snipe ? 0xf28aff : 0xff6e54,
        });
        sfx.play(snipe ? "heavySlash" : "spit");
      } else if (ev.kind === "abyss-magma-wave") {
        sfx.play("bossSlam");
        if (!reduced && preferences.shake) this.cameras.main.shake(155, 0.0085);
        this.effects.burst(ev.x, ev.y - 24, now, "hit", reduced, ev.dir);
        for (const wdir of [-1, 1] as const) {
          this.groundWaves.push({
            id: `awave-${++this.projSerial}`,
            x: ev.x + wdir * 18,
            y: ev.y,
            vx: wdir * 380,
            radius: 30,
            height: 46,
            born: now,
            life: 0.9,
            color: 0xff6e54,
          });
        }
      } else if (ev.kind === "abyss-prism-summon") {
        spawnAbyssPrism(this.abyssPrisms, {
          x: ev.x,
          y: ev.floor,
          clock: now,
          source: "forgemaster",
          ownerId: ev.enemy.id,
        });
        sfx.play("bead", 900);
        this.effects.burst(ev.x, ev.floor - 54, now, "collect", reduced);
        this.spawnFloatText("黑化棱镜! 挥剑斩爆", ev.x, ev.floor - 92, "#ffb3f6");
      }
    }
    stepAbyssPrisms(this.abyssPrisms, now);
    this.stepPrincess(now, aiDt);
    this.stepCombatSystems(now, dt);

    this.beads.forEach((b) => {
      if (Math.abs(this.x - b.x) > 100) return;
      if (!this.collected.has(b.id) && attractPickup(b, this, dt)) {
        const beforeTier = Math.floor(save.beads.length / 20);
        collect(save, b.id);
        this.effects.burst(b.x, b.y, now, "collect", reduced);
        this.pickupCount = now - this.pickupAt < 1.2 ? this.pickupCount + 1 : 1;
        this.pickupAt = now;
        if (Math.floor(save.beads.length / 20) > beforeTier) {
          this.energy = 100;
          this.spawnFloatText("晨露共鸣!", this.x, this.y - 82, "#ffeaa7");
          toast("玻璃珠共鸣 · 满光能，光能恢复永久加快");
          sfx.play("boon");
        } else if (now - this.pickupSoundAt > 0.12) {
          sfx.play("bead", 760 + Math.min(8, this.pickupCount) * 35);
          this.pickupSoundAt = now;
        }
      }
    });
    const prism = prisms.find(
      (p) => Math.abs(this.x - p.x) < 70 && Math.abs(this.y - p.y) < 65,
    );
    const interact = stones.findIndex(
      (s) => Math.abs(this.x - s.x) < 85 && Math.abs(this.y - s.y) < 90,
    );
    const memory = [...memories, ...outlandMemories].find(
      (m) => Math.abs(this.x - m.x) < 90 && Math.abs(this.y - m.y) < 85,
    );
    const nearSurfaceRiftGate =
      !!save.outlandGateUnlocked &&
      Math.abs(this.x - RIFT_GATE_SURFACE.x) < 95 &&
      Math.abs(this.y - RIFT_GATE_SURFACE.y) < 90;
    const nearOutlandReturn =
      Math.abs(this.x - OUTLAND_ENTRY.x) < 95 &&
      Math.abs(this.y - OUTLAND_ENTRY.y) < 90;
    const nearElvenGround = isNearElvenGroundWaystone(this.x, this.y);
    const nearElvenSummit = isNearElvenAstrolabeConsole(this.x, this.y);
    const vaneNearby = windZones.find(
      (z) =>
        z.push !== 0 &&
        Math.abs(this.x - z.x - z.w / 2) < 85 &&
        Math.abs(this.y - z.y - z.h) < 110,
    );
    this.label.setVisible(interact >= 0 || !!memory || !!prism || !!vaneNearby);
    if (interact >= 0) {
      const s = stones[interact];
      this.label
        .setPosition(s.x, s.y - 165)
        .setText(
          save.stones.includes(interact)
            ? `F · 在${names[interact]}休憩`
            : `F · 唤醒${names[interact]}`,
        );
    } else if (prism) {
      this.label
        .setPosition(
          prism.x,
          prism.y -
            (this.enemies.some(
              (e) =>
                e.hp > 0 &&
                !e.dormant &&
                Math.abs(e.x - prism.x) < 200 &&
                Math.abs(e.floor - prism.y) < 70,
            )
              ? 165
              : 110),
        )
        .setText(this.prismHint(prism));
    } else if (memory)
      this.label
        .setPosition(memory.x, memory.y - 96)
        .setText("F · 读取微光记忆");
    else if (vaneNearby) {
      this.label
        .setPosition(
          vaneNearby.x + vaneNearby.w / 2,
          vaneNearby.y + vaneNearby.h - 135,
        )
        .setText("F · 反转花信风");
    }
    const act1Ready = bossCleared("dew-crown");
    if (act1Ready && this.x > 3480 && this.x < 3720) {
      this.label
        .setVisible(true)
        .setPosition(3600, 918)
        .setText("F · 第一关完成，前往玻璃阶地");
    }
    if (
      act1Ready &&
      Math.abs(this.x - 12080) < 85 &&
      Math.abs(this.y - 1100) < 60
    ) {
      this.label
        .setVisible(true)
        .setPosition(12080, 948)
        .setText("F · 回访晨露庭院（可选探索）");
    }
    if (nearSurfaceRiftGate) {
      this.label
        .setVisible(true)
        .setPosition(RIFT_GATE_SURFACE.x, RIFT_GATE_SURFACE.y - 120)
        .setText("F · 踏入极渊裂隙门（魔王先遣外域）");
    }
    if (nearOutlandReturn) {
      this.label
        .setVisible(true)
        .setPosition(OUTLAND_ENTRY.x, OUTLAND_ENTRY.y - 120)
        .setText("F · 返回碎镜长桥");
    }
    if (!this.label.visible && nearElvenSummit) {
      this.label
        .setVisible(true)
        .setPosition(ELVEN_SKY_GATE.x, ELVEN_SKY_GATE.platformY - 122)
        .setText(
          isSecretServiceActive(save)
            ? "F · 向塞蕾娜诚恳道歉（解除月环记仇与王庭特勤追杀）"
            : "F · 查验星盘昇空仪（封停中）",
        );
    } else if (!this.label.visible && nearElvenGround) {
      this.label
        .setVisible(true)
        .setPosition(ELVEN_SKY_GATE.waystoneX, ELVEN_SKY_GATE.groundY - 126)
        .setText("F · 仰望垂星界关");
    }
    const nearRoom0Banner =
      !inOutNow &&
      !isInTown(this.x) &&
      save.town?.intelStance === "honest" &&
      Math.abs(this.x - 500) < 105 &&
      Math.abs(this.y - GROUND_Y) < 90;
    const nearOutlandScoutOrb =
      inOutNow &&
      save.town?.intelStance === "misdirect" &&
      Math.abs(this.x - 40380) < 85 &&
      Math.abs(this.y - OUTLAND_B1_Y) < 90;
    if (!this.label.visible && nearRoom0Banner) {
      this.label
        .setVisible(true)
        .setPosition(500, GROUND_Y - 122)
        .setText("F · 查验西维北境勘探旗");
    } else if (!this.label.visible && nearOutlandScoutOrb) {
      this.label
        .setVisible(true)
        .setPosition(40380, OUTLAND_B1_Y - 122)
        .setText("F · 查验极渊暗斥警戒法球");
    }
    const discovery = isInTown(this.x) ? this.town?.trackDiscovery(this.x, save) : null;
    if (discovery?.completedAll) {
      sfx.play("boon");
      if (discovery.signetGranted) {
        this.hp = Math.min(this.maxHp, this.hp + 1);
      }
      toast(
        discovery.signetGranted
          ? "✦ 晨雾驿镇全境踏破(6/6)！获赏 5 珠币 · 西维声望 +5 · 获颁「西维北境星徽」！"
          : "✦ 晨雾驿镇全境踏破(6/6)！获赏 5 珠币 · 西维声望 +5",
      );
      persist();
    }
    const townPrompt = this.town
      ? this.town.getInteractPrompt(this.x, this.y, save)
      : null;
    const gatePriority = !save.town?.gateOpened && this.x < 145 && !!townPrompt;
    if (townPrompt && (gatePriority || !this.label.visible)) {
      this.label
        .setVisible(true)
        .setPosition(gatePriority ? 100 : this.x, gatePriority ? 985 : this.y - 112)
        .setText(townPrompt);
    }
    if (!locked && !this.skillPose && this.pressed("F")) {
      this.pendingFrameActions += 1;
      const townInteract = this.town?.tryInteract(this.x, this.y, save);
      if (townInteract) {
        if (townInteract.type === "open-gate") {
          save.town = { ...(save.town ?? defaultTownOocSave()), gateOpened: true };
          sfx.play(townInteract.sfx);
          this.applyOutlandBounds(true);
          toast(townInteract.message);
          persist();
          render();
          return;
        }
        if (townInteract.type === "npc") {
          if (
            this.secretService.phase === "disguised" &&
            this.secretService.targetNpcId === townInteract.npcId
          ) {
            const ssEv = triggerSecretServiceUnmask(
              this.secretService,
              "talk",
              now,
            );
            if (ssEv && ssEv.kind === "unmask-start") {
              sfx.play("moonScan");
              this.effects.burst(ssEv.x, ssEv.y - 36, now, "awaken", reduced);
              const ssOverlay = buildSecretServiceArtOverlay(
                this.secretService,
                now,
              );
              this.town?.setSecretServiceVisualState(null, ssOverlay);
              toast(ssEv.line);
            }
            persist();
            return;
          }
          if (townInteract.npcId === "scib-officer") {
            const joined = joinScibNetwork(save, this.bourneRt);
            if (joined.firstTime) {
              toast(`🕵 接入西维反情报局！🌙 塞蕾娜：${joined.serenaLine}`);
            }
          }
          sfx.play("ui", 480);
          openTownNpcDialog(townInteract.npcId);
          persist();
          return;
        }
        if (townInteract.type === "scry") {
          this.effects.burst(
            townInteract.spot.targetX,
            townInteract.spot.targetY,
            now,
            "collect",
            reduced,
          );
          openTownScryDialog(townInteract.spot, townInteract.intelAdded);
          persist();
          return;
        }
        if (townInteract.type === "open-bounties") {
          sfx.play("ui", 520);
          openTownBounties();
          return;
        }
        if (townInteract.type === "portal") {
          if (
            this.bourneRt.activeEvent?.def.locksManorFrontDoor &&
            this.town.plane === "exterior" &&
            townInteract.plane === "manor" &&
            Math.abs(this.x + 4030) < 120
          ) {
            sfx.play("ui", 220);
            toast("⚠ 执政官遭到误认！府邸正门暂封 30 秒核查户籍（二楼彩窗或暗渠锈栅可潜入）");
            return;
          }
          this.lockedEncounter = undefined;
          this.clearTransientCombat();
          if (this.hasActiveSecretServiceAgent()) {
            this.enemies = this.enemies.filter((e) => !e.secretServiceAgent);
            resetSecretServiceCombatOnPlaneChange(this.secretService);
            this.town?.setSecretServiceVisualState(null, null);
          }
          this.x = townInteract.x;
          this.y = townInteract.y;
          this.vx = 0;
          this.vy = 0;
          this.onGround = true;
          this.groundIndex = -1;
          this.safe = { x: townInteract.x, y: townInteract.y };
          save.town = {
            ...(save.town ?? defaultTownOocSave()),
            plane: townInteract.plane,
          };
          this.applyOutlandBounds(true);
          this.resetAnimations();
          this.framing.reset();
          if (!reduced) this.cameras.main.fadeIn(220, 12, 22, 26);
          sfx.play(townInteract.sfx);
          toast(`进入 · ${townInteract.message}`);
          if (
            townInteract.plane === "tavern" &&
            !this.bourneRt.tavernBrawlTriggeredThisVisit
          ) {
            const brawl = triggerTavernIntelBrawl(save, this.bourneRt, now);
            toast(brawl.bartenderLine);
          }
          persist();
          render();
          return;
        }
        if (townInteract.type === "wanted-fine") {
          handlePayTownFine(townInteract);
          return;
        }
        if (townInteract.type === "landmark") {
          if (townInteract.healHero) {
            this.hp = this.maxHp;
            this.energy = 100;
          }
          if (townInteract.sfx) {
            sfx.play(townInteract.sfx);
            this.effects.burst(this.x, this.y - 48, now, "awaken", reduced);
          }
          toast(`${townInteract.title}：${townInteract.message}`);
          persist();
          render();
          return;
        }
      } else if (nearSurfaceRiftGate) {
        this.lockedEncounter = undefined;
        this.clearTransientCombat();
        this.x = OUTLAND_ENTRY.x;
        this.y = OUTLAND_ENTRY.y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.groundIndex = -1;
        this.safe = { x: OUTLAND_ENTRY.x, y: OUTLAND_ENTRY.y };
        this.applyOutlandBounds(true);
        this.resetAnimations();
        this.framing.reset();
        persist();
        syncBgm(0);
        sfx.play("blink");
        toast("踏入魔王先遣外域 · 地下一层「渊铁前哨」");
        return;
      }
      if (nearOutlandReturn) {
        this.lockedEncounter = undefined;
        this.clearTransientCombat();
        this.x = RIFT_GATE_SURFACE.x;
        this.y = RIFT_GATE_SURFACE.y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = true;
        this.groundIndex = -1;
        this.safe = { x: RIFT_GATE_SURFACE.x, y: RIFT_GATE_SURFACE.y };
        this.applyOutlandBounds(true);
        this.resetAnimations();
        this.framing.reset();
        persist();
        syncBgm(0);
        sfx.play("blink");
        toast("穿过裂隙锚点 · 归返碎镜长桥");
        return;
      }
      if (
        act1Ready &&
        Math.abs(this.x - 12080) < 85 &&
        Math.abs(this.y - 1100) < 60
      ) {
        this.x = 3760;
        this.resetAnimations();
        this.y = 1100;
        this.vx = 0;
        this.vy = 0;
        this.safe = { x: this.x, y: this.y };
        this.framing.reset();
        persist();
        toast("回到晨露庭院。向右可以探索可选浅溪，返回晨光之门可继续主线。");
        return;
      }
      if (this.x > 3480 && this.x < 3720 && act1Ready) {
        this.x = 12080;
        this.resetAnimations();
        this.y = 1100;
        this.vx = 0;
        this.vy = 0;
        this.safe = { x: this.x, y: this.y };
        this.framing.reset();
        persist();
        toast("第一关完成。穿过守卫打开的晨光之门，玻璃阶地就在前方。");
        return;
      }
      const vane = windZones.find(
        (z) =>
          z.push !== 0 &&
          Math.abs(this.x - z.x - z.w / 2) < 85 &&
          Math.abs(this.y - z.y - z.h) < 110,
      );
      if (vane && interact < 0 && !prism && !memory) {
        this.windTurns[vane.id] =
          now < (this.windTurns[vane.id] ?? -1) ? -1 : now + 8;
        this.effects.burst(
          vane.x + vane.w / 2,
          vane.y + vane.h - 60,
          now,
          "collect",
          reduced,
        );
        toast("玻璃风花转向了：花信风反向 8 秒，再次交互可提前复原。");
        sound(540);
        this.recordTrial(Math.floor(this.x / ROOM_WIDTH), "turn");
      } else if (interact >= 0) {
        if (interact === 0 && this.guardian.hp > 0) {
          toast("晨露碑仍被荆壳封住。先帮助露冠守卫醒来。");
          return;
        }
        if (!save.stones.includes(interact)) {
          save.stones.push(interact);
          this.framing.awaken(stones[interact].x, stones[interact].y, now);
          this.effects.burst(
            stones[interact].x,
            stones[interact].y - 87,
            now,
            "awaken",
            reduced,
          );
          save.checkpoint = interact + 1;
          save.checkpointAt = {
            x: stones[interact].x - 65,
            y: stones[interact].y,
          };
          this.safe = { ...save.checkpointAt };
          save.logs.push(`${names[interact]}：${stories[interact]}`);
          this.hp = this.maxHp;
          this.energy = 100;
          sfx.play("heal");
          persist();
          toast(stories[interact]);
        } else {
          this.hp = this.maxHp;
          this.energy = 100;
          save.checkpoint = interact + 1;
          save.checkpointAt = {
            x: stones[interact].x - 65,
            y: stones[interact].y,
          };
          this.safe = { ...save.checkpointAt };
          this.chilledUntil = -999;
          this.snaredUntil = -999;
          this.frozenUntil = -999;
          this.freezeStruggleCount = 0;
          this.effects.burst(this.x, this.y - 32, now, "collect", reduced);
          persist();
          sfx.play("heal");
          toast(
            `${names[interact]}的微光让你恢复了生命与光能。${stories[interact]}`,
          );
        }
      } else if (prism) {
        this.activatePrism(prism);
      } else if (memory) {
        if (!save.logs.includes(memory.text)) save.logs.push(memory.text);
        toast(memory.text);
        persist();
      } else if (nearElvenSummit) {
        if (isSecretServiceActive(save)) {
          const apol = apologizeToSerena(save);
          resetSerenaGrudgeForFight(this.serenaGrudgeRt, now);
          disarmSecretServiceOnApology(this.secretService);
          this.enemies = this.enemies.filter((e) => !e.secretServiceAgent);
          this.town?.setSecretServiceVisualState(null, null);
          sfx.play("victory");
          this.effects.burst(
            ELVEN_SKY_GATE.x,
            ELVEN_SKY_GATE.platformY - 62,
            now,
            "awaken",
            reduced,
          );
          toast(apol.toast);
          persist();
          render();
        } else {
          const info = elvenGateInspectionText(save);
          this.elvenGatePulseAt = now;
          sfx.play(info.royalResonance ? "victory" : "boon");
          this.effects.burst(
            ELVEN_SKY_GATE.x,
            ELVEN_SKY_GATE.platformY - 62,
            now,
            info.royalResonance ? "awaken" : "collect",
            reduced,
          );
          if (!save.logs.includes(info.log)) save.logs.push(info.log);
          toast(
            save.chaos?.decreeRepealed
              ? "《星穹敕令·封关律》早已被塞蕾娜拿去垫桌脚、界约彻底作废——但这座星盘门锁生锈了，硬是打不开！"
              : info.body,
          );
          persist();
        }
      } else if (nearElvenGround) {
        this.elvenGazeUntil = now + 2.8;
        this.elvenGatePulseAt = now;
        sfx.play("boon");
        this.effects.burst(
          ELVEN_SKY_GATE.waystoneX,
          ELVEN_SKY_GATE.groundY - 64,
          now,
          "collect",
          reduced,
        );
        if (!save.logs.includes(ELVEN_GROUND_GAZE_TEXT.log))
          save.logs.push(ELVEN_GROUND_GAZE_TEXT.log);
        toast(ELVEN_GROUND_GAZE_TEXT.toast);
        persist();
      } else if (nearRoom0Banner) {
        sfx.play("boon");
        this.effects.burst(500, GROUND_Y - 64, now, "collect", reduced);
        toast("西维北境蓝银勘探旗：执政官已按你的如实密报记录星穹实情，暂缓盲目发兵。");
      } else if (nearOutlandScoutOrb) {
        sfx.play("moonScan");
        this.effects.burst(40380, OUTLAND_B1_Y - 64, now, "collect", reduced);
        toast("极渊暗斥警戒法球：因你此前祸水东引，外域通道入口增布了双倍预警结界。");
      } else if (
        this.xmasRt.active &&
        findNearbyChristmasTree(this.xmasRt, this.x, this.y, now)
      ) {
        const sh = shakeNearbyChristmasTree(this.xmasRt, this.x, this.y, now);
        sfx.play(sh.ok ? "xmasBell" : "ui", sh.ok ? 680 : 280);
        if (sh.ok && sh.spot) {
          recordTelemetryAction(save, telemetryBuf, "xmasTreeShakes", 1);
          this.effects.burst(sh.spot.x, sh.spot.floorY - 90, now, "collect", reduced);
          this.spawnFloatText(
            "🎄 晃落姜饼!",
            sh.spot.x,
            sh.spot.floorY - 115,
            "#ffe484",
          );
        }
        if (sh.toast) toast(sh.toast);
        render();
      } else if (this.nearbyGravestone) {
        const ep = this.nearbyGravestone.epitaph;
        if (!worldPulseRt.mournedIds[ep.id]) {
          worldPulseRt.mournedIds[ep.id] = true;
          ep.mourns += 1;
          sfx.play("boon");
          this.effects.burst(
            this.nearbyGravestone.anchorX,
            this.nearbyGravestone.anchorY - 22,
            now,
            "collect",
            reduced,
          );
          this.spawnFloatText(
            "🕯 默哀 +1",
            this.nearbyGravestone.anchorX,
            this.nearbyGravestone.anchorY - 48,
            "#a8e6ff",
          );
          toast(`已向 ${ep.handle} 献上一朵露珠默哀（🕯 ${ep.mourns}）`);
          void mournMistEpitaph(ep.id);
          render();
        } else {
          toast(`已向 ${ep.handle} 献上过默哀（🕯 ${ep.mourns}）`);
        }
      }
    }
    if (!isInOutland(this.x) && !isInTown(this.x)) {
      const roomIndex = Math.min(
        rooms.length - 1,
        Math.max(0, Math.floor(this.x / ROOM_WIDTH)),
      );
      if (roomIndex !== this.lastRoom) {
        this.lastRoom = roomIndex;
        this.roomBannerIndex = roomIndex;
        this.roomBannerAt = now;
        this.activeMutator = rollRoomMutator(roomIndex, ++this.chaosMutatorSeed);
        this.mutatorCoinTimer = 0;
      }
    } else if (isInOutland(this.x)) {
      const outRoom = this.y >= 1520 ? 7 : 6;
      if (outRoom !== this.lastRoom) {
        this.lastRoom = outRoom;
        this.roomBannerIndex = outRoom;
        this.roomBannerAt = now;
        this.activeMutator = rollRoomMutator(outRoom, ++this.chaosMutatorSeed);
        this.mutatorCoinTimer = 0;
      }
    }
    for (const b of this.bosses) {
      const target = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
      const key = String(b.id);
      const cur = this.bossTrail.get(key) ?? target;
      this.bossTrail.set(
        key,
        cur > target ? Math.max(target, cur - dt * 28) : target,
      );
    }
    if (!isInOutland(this.x) && !isInTown(this.x)) {
      const region = Math.min(
        2,
        Math.max(0, Math.floor(this.x / (ROOM_WIDTH * ROOMS_PER_REGION))),
      );
      if (region !== this.region) {
        this.region = region;
        if (!this.regionSeen.has(region)) {
          this.regionSeen.add(region);
          const REGION_TIPS = [
            "晨露庭院：踏着微光与露珠，重返最初的门廊。",
            "玻璃阶地：左键攻击，Shift 冲刺；留意敌人的金红色预警。",
            "藤冠高台：用T 键束缚影子，也能固定带叶片的平台。",
          ] as const;
          const t = REGION_TIPS[region] ?? REGION_TIPS[0];
          if (!save.logs.includes(t)) save.logs.push(t);
          toast(t);
        }
      }
    }
    if (
      !moonDeerDialog &&
      !this.freezePreviewAi &&
      !isInOutland(this.x) &&
      shouldTriggerMoonDeerCutscene(save, this.x, this.y, this.onGround)
    ) {
      startMoonDeerCutscene(this);
    }
  }
  returnToCheckpoint() {
    resetFightChaosFlags(this.chaosPm);
    this.chaosPm.popup = null;
    this.lockedEncounter = undefined;
    for (const a of encounters) {
      if (this.encounterCleared.has(a.id)) continue;
      this.encountered.delete(a.id);
      this.secondWave.delete(a.id);
      for (const e of this.enemies) {
        if (e.arena !== a.id) continue;
        reviveCreature(e, this.clock);
        e.dormant = true;
      }
    }
    this.spawnBosses();
    const cp =
      save.checkpointAt ??
      (save.checkpoint ? stones[save.checkpoint - 1] : { x: 130, y: GROUND_Y });
    this.x = cp.x - (save.checkpointAt ? 0 : save.checkpoint ? 65 : 0);
    this.y = cp.y;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.groundIndex = -1;
    this.safe = { x: this.x, y: this.y };
    if (!isInTown(this.x)) {
      if (this.town) {
        this.town.plane = "exterior";
        resetWestAssassin(this.town.westAssassin, this.clock, 0);
      }
      if (save.town) save.town.plane = "exterior";
      this.applyOutlandBounds(true);
      syncBgm(0);
    }
    this.hp = this.maxHp;
    this.energy = 100;
    this.hurtAt = -999;
    this.blinkAt = -999;
    this.parryAt = -999;
    this.invulnUntil = this.clock + 1.5;
    this.attackAt = -999;
    this.bindAt = -999;
    this.dashAt = -999;
    this.pickupAt = -999;
    this.airJumps = this.stats.maxAirJumps;
    this.airJumpAt = -999;
    this.dashLungeAt = -999;
    this.healAt = -999;
    this.riposteUntil = -999;
    this.riposteSwingAt = -999;
    this.riposteSwingId = undefined;
    this.speedBoostUntil = -999;
    this.dewShield = 0;
    this.postDashUntil = -999;
    this.wasDashing = false;
    this.springAt.clear();
    this.clearFloats();
    this.clearTransientCombat();
    this.princessTriggered.clear();
    this.brokenProps.clear();
    this.encounterMetrics = undefined;
    this.activeRematch = undefined;
    this.purgeMirageClones();
    this.bossTrail.clear();
    const cpRoom = Math.min(
      rooms.length - 1,
      Math.max(
        0,
        Math.floor(
          (save.checkpointAt?.x ??
            (save.checkpoint ? stones[save.checkpoint - 1].x : 130)) /
            ROOM_WIDTH,
        ),
      ),
    );
    this.lastRoom = cpRoom;
    this.roomBannerIndex = cpRoom;
    this.roomBannerAt = -999;
    this.windRide = null;
    this.guideCacheAt = -999;
    this.clearInput();
    this.effects.reset();
    this.resetAnimations();
    this.framing.reset();
    persist();
    toast("已回到检查点并恢复生命与光能。已击败的守关者与收集进度全部保留。");
  }
  private encounterSeal() {
    const a = this.lockedEncounter;
    if (a) return encounterBounds(a);
    if (
      this.princess &&
      !["dialog", "defeated"].includes(this.princess.phase)
    ) {
      return this.princess.arena;
    }
    if (
      this.inqRt.boss.active &&
      this.inqRt.boss.phase !== "defeated"
    ) {
      return {
        left: this.inqRt.boss.barrierLeft,
        right: this.inqRt.boss.barrierRight,
      };
    }
    return undefined;
  }

  private handlePrincessEvents(
    p: ElvenPrincessOoc,
    events: readonly PrincessEvent[],
    now: number,
  ) {
    for (const ev of events) {
      switch (ev.kind) {
        case "chaos-overtier-nuke":
          sfx.play("bossRoar");
          if (!reduced && preferences.shake) this.cameras.main.shake(450, 0.018);
          this.effects.burst(ev.x, ev.y - 60, now, "awaken", reduced);
          this.spawnFloatText("✦ 超位魔法·星穹湮灭!!", ev.x, ev.y - 124, "#ffffff");
          toast(ev.chantLine);
          this.overtierNukeActive = true;
          this.overtierNukeAt = now;
          this.hp = Math.min(this.hp, 1);
          astralClient.broadcastDisaster(
            "elenora-nuke",
            ensurePulseHandle(save),
            resolveCurrentPresenceZone(),
            "刚刚在庭院把树冠炸塌了（艾蕾诺亚超位核爆）！",
          );
          this.clearInput();
          render();
          break;
        case "chant-start":
          sfx.play("princessChant");
          this.spawnFloatText(
            ev.mode === "dual-enchant"
              ? "✦ 双重附魔!"
              : ev.mode === "hybrid"
                ? "✦ 魔武共咏!"
                : "✦ 双重法阵!",
            p.x,
            p.y - p.lift - 108,
            "#ffe49c",
          );
          break;
        case "chant-complete":
          sfx.play("elfEnchant");
          break;
        case "chant-interrupted":
          this.princessArt?.addBurst({
            kind: "chant-interrupted",
            x: ev.x,
            y: ev.y,
            born: now,
            dur: 0.45,
            color: 0xc292ff,
          });
          this.spawnFloatText("咏唱打断!", ev.x, ev.y - p.lift - 96, "#ffe49c");
          sfx.play("shieldBreak");
          break;
        case "shield-up":
          sfx.play("elfChant");
          this.spawnFloatText(
            "◈ 星穹护盾!",
            ev.x,
            ev.y - p.lift - 92,
            "#f9b8e6",
          );
          break;
        case "shield-break":
          sfx.play("shieldBreak");
          this.spawnFloatText("✦ 破盾!", ev.x, ev.y - p.lift - 92, "#fff2b8");
          break;
        case "heal":
          this.princessArt?.addBurst({
            kind: "heal",
            x: ev.x,
            y: ev.y,
            born: now,
            dur: 0.55,
            color: 0xffe8a6,
          });
          this.spawnFloatText(
            `+${ev.amount} ♥ 星穹愈合`,
            ev.x,
            ev.y - p.lift - 112,
            "#ffe8a6",
          );
          sfx.play("heal");
          break;
        case "melee":
        case "verdict-slash": {
          if (ev.kind === "verdict-slash") {
            this.princessArt?.addBurst({
              kind: "verdict-slash",
              x: ev.x,
              y: ev.y,
              dir: ev.dir,
              born: now,
              dur: 0.36,
              color: 0xf9a4d8,
            });
            sfx.play("princessVerdict");
          } else {
            sfx.play("heavySlash");
          }
          const reach = ev.kind === "verdict-slash" ? 132 : ev.range;
          if (
            Math.abs(this.x - ev.x) <= reach &&
            Math.abs(this.y - ev.y) <= 105
          ) {
            const prevHurtAt = this.hurtAt;
            const parried = this.damage(
              false,
              ev.dir,
              {
                kind: "ground",
                sourceX: ev.x,
                sourceY: ev.y,
                direction: ev.dir,
                instance: `princess:${ev.kind}:${now.toFixed(3)}`,
              },
              ev.kind === "melee",
              ev.damage,
            );
            if (parried && ev.kind === "melee") {
              const pe = parryElvenPrincess(p, now);
              if (pe) {
                this.handlePrincessEvents(p, pe, now);
                this.princessArt?.addBurst({
                  kind: "parried",
                  x: p.x,
                  y: p.y - p.lift,
                  born: now,
                  dur: 0.45,
                  color: 0xfff0b2,
                });
                this.energy = Math.min(100, this.energy + 18);
                sfx.play("parry");
                toast("完美弹反王女！2.2 秒硬直破绽！");
              }
            } else if (
              !parried &&
              ev.kind === "melee" &&
              ev.enchanted.frost &&
              this.hurtAt !== prevHurtAt
            ) {
              this.chilledUntil = Math.max(this.chilledUntil, now + 2.0);
              this.spawnFloatText("❄ 霜寒", this.x, this.y - 76, "#80e8ff");
            }
          }
          break;
        }
        case "parried":
          this.spawnFloatText(
            "弹反破势!",
            ev.x,
            ev.y - p.lift - 102,
            "#fff2b2",
          );
          break;
        case "flame-trail": {
          const d = ev.delay ?? 0;
          this.elfHazards.push({
            id: `pflame-${++this.projSerial}`,
            kind: "flame-trail",
            x: ev.x,
            y: ev.y,
            radius: 32,
            born: now,
            at: now + 0.5 + d,
            end: now + 1.0 + d,
            hit: false,
            sourceId: p.id,
          });
          break;
        }
        case "frost-nova": {
          const d = ev.delay ?? 0;
          this.elfHazards.push({
            id: `pfrost-${++this.projSerial}`,
            kind: "frost-pulse",
            x: ev.x,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + d,
            end: now + 0.45 + d,
            hit: false,
            sourceId: p.id,
          });
          break;
        }
        case "storm-bolt": {
          const d = ev.delay ?? 0;
          this.thunderBolts.push({
            id: `pbolt-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            radius: 46,
            born: now,
            at: now + 0.58 + d,
            end: now + 0.86 + d,
            hit: false,
            damage: ev.damage,
          });
          sfx.play("thunderCharge");
          break;
        }
        case "star-prison":
          this.knightSnares.push({
            id: `psnare-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + 0.58,
            end: now + 0.92,
            hit: false,
            sourceId: p.id,
          });
          sfx.play("knightChain");
          break;
        case "star-orb":
          this.projectiles.push({
            id: `porb-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.vx,
            vy: ev.vy,
            radius: 10,
            born: now,
            life: 2.8,
            arcaneOrb: true,
            sourceId: p.id,
            damage: ev.damage,
            color: 0xf7b0e0,
          });
          sfx.play("spit");
          break;
        case "blade-wave":
          this.projectiles.push({
            id: `pwave-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.dir * ev.speed,
            vy: 0,
            radius: 24,
            born: now,
            life: 1.5,
            elfBladeWave: true,
            enchant: ev.frost ? "frost" : "arcane",
            facing: ev.dir,
            sourceId: p.id,
            damage: ev.damage,
            color: ev.frost ? 0x80e8ff : 0xffe596,
          });
          sfx.play("heavySlash");
          break;
        case "star-pull":
          this.princessArt?.addBurst({
            kind: "star-pull",
            x: ev.x,
            y: ev.y,
            born: now,
            dur: 0.45,
            color: 0xc792ff,
          });
          sfx.play("bind");
          if (
            Math.abs(this.x - ev.x) <= ev.radius &&
            now - this.dashAt >= 0.22 &&
            !this.doll.state.active
          ) {
            this.vx += Math.sign(ev.x - this.x) * 280;
            this.spawnFloatText("✦ 星穹牵引", this.x, this.y - 76, "#e4bdff");
          }
          break;
        case "arrow-rain": {
          const d = ev.delay ?? 0;
          this.elfHazards.push({
            id: `prain-${++this.projSerial}`,
            kind: "arrow-rain",
            x: ev.x,
            y: ev.y,
            radius: 44,
            born: now,
            at: now + 0.65 + d,
            end: now + 1.05 + d,
            hit: false,
            sourceId: p.id,
            damage: ev.damage,
          });
          sfx.play("elfArrowRain");
          break;
        }
        case "tactic-callout": {
          const color =
            ev.tag === "parry-read"
              ? "#ff9cc8"
              : ev.tag === "shield-poise"
                ? "#d8b4ff"
                : "#ffe7a3";
          this.spawnFloatText(ev.text, ev.x, ev.y - p.lift - 122, color);
          sfx.play("ui", ev.tag === "parry-read" ? 760 : 660);
          break;
        }
        case "blink-flash":
          this.princessArt?.addBurst({
            kind: "blink-flash",
            fromX: ev.fromX,
            x: ev.toX,
            y: ev.y,
            born: now,
            dur: 0.32,
            color: 0xf7b0e0,
          });
          sfx.play("blink");
          break;
        case "awaken":
          sfx.play("bossRoar");
          sfx.play("princessVerdict");
          this.spawnFloatText(
            "✧ 晨星觉醒!",
            ev.x,
            ev.y - p.lift - 115,
            "#f9a4d8",
          );
          toast("晨星王女进入第二阶段 · 绝技「晨星裁决」解锁！");
          if (!reduced) {
            this.hitPause = Math.max(this.hitPause, 0.18);
            this.slowLeft = Math.max(this.slowLeft, 0.3);
            this.skillArt.flash(now, 1);
            if (preferences.shake) this.cameras.main.shake(380, 0.011);
          }
          break;
        case "defeated":
          this.onPrincessDefeated(p, now);
          break;
      }
    }
  }

  private onPrincessDefeated(p: ElvenPrincessOoc, now: number) {
    if (this.princessDefeatOfferAt > 0) return;
    recordBestiary(save, "boss:elf-princess");
    recordTelemetryBossKill(save, telemetryBuf, "princess");
    this.completeGhostArenaRun("princess", now);
    void flushTelemetryNow({ force: true });
    let addedBeads = 0;
    for (let k = 0; k < 10; k++) {
      if (collect(save, `princess-bead-${k}`)) addedBeads++;
    }
    const entry =
      "晨星王女 · 艾蕾诺亚：双槽共鸣在晨露剑舞前崩散，王女收起巡庭细剑轻叹：「未借宝具、亦未逾界约之限，单以剑与双咏而论，今夜是你胜了——他日若登云巅王城，再见我真正之锋。」";
    if (!save.logs.includes(entry)) save.logs.push(entry);
    this.hp = this.maxHp;
    this.energy = 100;
    this.effects.burst(p.x, p.y - 45, now, "awaken", reduced);
    sfx.play("victory");
    if (!reduced) {
      this.slowLeft = Math.max(this.slowLeft, 0.45);
      this.skillArt.flash(now, 1);
    }
    ensureChaosSave(save).consecutiveDeaths = 0;
    const princessLoan = clearDewLoanOnVictory(this.chaosPm);
    this.princessDefeatOfferAt = now + 1.1;
    persist();
    syncBgm(0);
    toast(
      princessLoan.forgiven && princessLoan.toast
        ? `击败晨星王女 · ${princessLoan.toast}`
        : addedBeads > 0
          ? `✧ 击败隐藏首领 · 晨星王女艾蕾诺亚！玻璃珠 +${addedBeads} · 图鉴已解锁`
          : "✧ 再次击败隐藏首领 · 晨星王女艾蕾诺亚！剑意精进更胜往昔",
    );
    render();
  }

  private previewPrincessPose?: string;
  private princessCycleAt = -999;

  private stepPreviewLotusPose(now: number) {
    const pose = this.previewLotusPose;
    if (!pose) return;
    const e = this.enemies.find((m) => m.elite === "lotus");
    if (!e) return;
    e.dir = -1;
    e.attackDir = -1;
    if (
      pose === "idle" ||
      pose === "volley-warn" ||
      pose === "snipe-warn" ||
      pose === "snipe-up" ||
      pose === "stagger"
    ) {
      e.y = GROUND_Y;
      e.vx = 0;
      e.vy = 0;
      if (
        pose === "volley-warn" ||
        pose === "snipe-warn" ||
        pose === "snipe-up"
      ) {
        e.phase = "windup";
        e.phaseAt = now - 0.56;
        e.warn = 0.08;
        e.lotusMode = pose === "volley-warn" ? "volley" : "snipe";
        e.lotusAimX = this.x;
        e.lotusAimY = pose === "snipe-up" ? GROUND_Y - 195 : this.y - 34;
      } else if (pose === "stagger") {
        e.phase = "recover";
        e.lotusStaggerUntil = now + 99;
      } else {
        e.phase = "engage";
      }
      return;
    }
    const cycleMap: Record<string, number> = {
      alert: 0.45,
      volley: 0.2,
      snipe: 0.22,
      hop: 0.38,
      pass: 0.48,
      recover: 0.5,
    };
    const cycle = cycleMap[pose];
    if (!cycle) return;
    if (now - this.previewLotusCycleAt >= cycle) {
      this.previewLotusCycleAt = now;
      e.phaseAt = now;
    }
    const u = Math.max(
      0,
      Math.min(1, (now - this.previewLotusCycleAt) / cycle),
    );
    if (pose === "volley" || pose === "snipe") {
      e.phase = "strike";
      e.lotusLastMode = pose;
      e.vx = pose === "snipe" ? 130 : 80;
      e.vy = 0;
      e.y = GROUND_Y;
    } else if (pose === "hop") {
      e.phase = "hop";
      e.y = GROUND_Y - Math.sin(u * Math.PI) * 34;
      e.vx = 280;
      e.vy = u < 0.5 ? -140 : 120;
    } else if (pose === "pass") {
      e.phase = "pass";
      e.y = GROUND_Y - Math.sin(u * Math.PI) * 46;
      e.vx = -290;
      e.vy = u < 0.5 ? -160 : 140;
    } else if (pose === "alert") {
      e.phase = "alert";
      e.vx = 0;
      e.vy = 0;
      e.y = GROUND_Y;
    } else if (pose === "recover") {
      e.phase = "recover";
      e.lotusStaggerUntil = undefined;
      e.vx = 0;
      e.vy = 0;
      e.y = GROUND_Y;
    }
  }

  private stepPreviewPrincessPose(now: number) {
    const p = this.princess;
    const pose = this.previewPrincessPose;
    if (!p || !pose) return;
    const cx = (p.arena.left + p.arena.right) / 2;
    p.x = cx + 70;
    p.facing = -1;
    p.vx = 0;
    p.vy = 0;
    if (pose === "dialog") {
      p.phase = "dialog";
      p.lift = 24;
      return;
    }
    if (
      pose === "chant" ||
      pose === "chant-enchant" ||
      pose === "chant-hybrid" ||
      pose === "chant-spell"
    ) {
      p.phase = "chant";
      p.phaseAt = now - 0.5;
      p.until = now + 99;
      p.lastChantMode = undefined;
      p.chantReleaseAt = -10;
      p.pendingChant =
        pose === "chant-enchant"
          ? {
              mode: "dual-enchant",
              slots: [
                { mode: "enchant", element: "flame", expiresAt: now + 99 },
                { mode: "enchant", element: "storm", expiresAt: now + 99 },
              ],
            }
          : pose === "chant-spell"
            ? {
                mode: "dual-spell",
                slots: [
                  { mode: "spell", element: "starlight", expiresAt: now + 99 },
                  { mode: "spell", element: "storm", expiresAt: now + 99 },
                ],
              }
            : {
                mode: "hybrid",
                slots: [
                  { mode: "enchant", element: "frost", expiresAt: now + 99 },
                  { mode: "spell", element: "flame", expiresAt: now + 99 },
                ],
              };
      p.slots =
        pose === "chant-enchant"
          ? [
              { mode: "enchant", element: "flame", expiresAt: now + 99 },
              { mode: "enchant", element: "storm", expiresAt: now + 99 },
            ]
          : pose === "chant-hybrid" || pose === "chant"
            ? [{ mode: "enchant", element: "frost", expiresAt: now + 99 }, null]
            : [null, null];
      p.lift = pose === "chant-spell" ? 30 : 28;
      return;
    }
    if (
      pose === "enchant-release" ||
      pose === "hybrid-release" ||
      pose === "spell-release"
    ) {
      const mode =
        pose === "enchant-release"
          ? "dual-enchant"
          : pose === "hybrid-release"
            ? "hybrid"
            : "dual-spell";
      p.phase = "stalk";
      p.lastChantMode = mode;
      const pulse = 0.05 + (now % 0.22);
      p.chantReleaseAt = now - pulse;
      p.phaseAt = p.chantReleaseAt;
      if (pose === "enchant-release") {
        p.slots = [
          { mode: "enchant", element: "flame", expiresAt: now + 99 },
          { mode: "enchant", element: "storm", expiresAt: now + 99 },
        ];
        p.chantReleaseColors = [
          PRINCESS_ELEMENTS.flame.tint,
          PRINCESS_ELEMENTS.storm.tint,
        ];
      } else if (pose === "hybrid-release") {
        p.slots = [
          { mode: "enchant", element: "frost", expiresAt: now + 99 },
          null,
        ];
        p.chantReleaseColors = [
          PRINCESS_ELEMENTS.frost.tint,
          PRINCESS_ELEMENTS.flame.tint,
        ];
      } else {
        p.slots = [null, null];
        p.chantReleaseColors = [
          PRINCESS_ELEMENTS.starlight.tint,
          PRINCESS_ELEMENTS.storm.tint,
        ];
      }
      p.lift = pose === "spell-release" ? 26 : 24;
      return;
    }
    if (pose === "bound") {
      p.phase = "bound";
      p.parryStagger = false;
      p.chantInterrupted = false;
      p.until = now + 1.2;
      p.lift = 4;
      return;
    }
    if (pose === "stagger") {
      p.phase = "recover";
      p.parryStagger = true;
      p.chantInterrupted = true;
      p.chantInterruptedAt = now - 0.25;
      p.until = now + 99;
      p.lift = 4;
      return;
    }
    const cycleMap: Record<string, number> = {
      flurry1: 0.28,
      flurry2: 0.28,
      flurry3: 0.3,
      dash: 0.34,
      rise: 0.34,
      awaken: 1.08,
      verdict1: 0.4,
      verdict2: 0.4,
      verdict3: 0.42,
    };
    const cycle = cycleMap[pose];
    if (!cycle) return;
    if (now - this.princessCycleAt >= cycle) {
      this.princessCycleAt = now;
      p.phaseAt = now;
      p.verdictStepAt = now;
    }
    const elapsed = now - this.princessCycleAt;
    if (pose === "flurry1" || pose === "flurry2" || pose === "flurry3") {
      p.phase = "flurry";
      p.comboStep = pose === "flurry1" ? 0 : pose === "flurry2" ? 1 : 2;
      p.vx = p.facing * 260;
      p.lift = 10;
    } else if (pose === "dash") {
      p.phase = "dash";
      p.vx = p.facing * 580;
      p.lift = 10;
    } else if (pose === "rise") {
      p.phase = "rise";
      p.lift = 16 + Math.min(1, elapsed / 0.28) * 58;
      p.vy = -260;
    } else if (pose === "awaken") {
      p.phase = "awaken";
      p.phase2 = true;
      p.lift = 46;
      p.vy = -120;
    } else if (
      pose === "verdict1" ||
      pose === "verdict2" ||
      pose === "verdict3"
    ) {
      p.phase = "verdict";
      p.phase2 = true;
      p.verdictStep = pose === "verdict1" ? 1 : pose === "verdict2" ? 2 : 3;
      p.vx = p.facing * 440;
      p.lift = 22;
    }
  }

  private stepPrincess(now: number, dt: number) {
    const p = this.princess;
    if (!p) return;
    const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    this.princessTrail = Math.max(pct, this.princessTrail - dt * 18);
    if (p.phase === "defeated") {
      stepChaosOocPrincess(p, { x: this.x, y: this.y }, dt, now);
      if (this.princessDefeatOfferAt > 0 && now >= this.princessDefeatOfferAt) {
        const seed = pendingPrincessBoonSeed;
        this.princessDefeatOfferAt = -999;
        this.princess = null;
        this.princessArt?.hide();
        pendingPrincessBoonSeed = null;
        syncBgm(0);
        if (seed !== null) offerBoon(seed);
        else render();
      }
      return;
    }
    if (this.freezePreviewAi) {
      this.stepPreviewPrincessPose(now);
      return;
    }
    const events = stepChaosOocPrincess(
      p,
      {
        x: this.x,
        y: this.y,
        vx: this.vx,
        vy: this.vy,
        onGround: this.onGround,
      },
      dt,
      now,
    );
    this.handlePrincessEvents(p, events, now);
  }

  private onChantInterrupted(e: Enemy, now: number, dir: number) {
    this.drops.push(createDrop("sun-orb", e.x, e.y - 20, e.floor, now, dir));
    this.spawnFloatText("咏唱打断!", e.x, e.y - 76, "#ffe494");
    sfx.play("shieldBreak");
  }

  private stepCombatSystems(now: number, dt: number) {
    const stats = this.stats;
    const seal = this.encounterSeal();
    let bounds: { left: number; right: number };
    if (seal) {
      bounds = seal;
    } else if (isInOutland(this.x)) {
      bounds = { left: OUTLAND_ORIGIN_X + 20, right: OUTLAND_MAX_X - 20 };
    } else if (
      this.town &&
      (isInTown(this.x) || this.town.plane !== "exterior")
    ) {
      const tb = this.town.getBounds(!!save.town?.gateOpened);
      bounds = { left: tb.minX, right: WORLD_WIDTH - 20 };
    } else {
      bounds = { left: 20, right: WORLD_WIDTH - 20 };
    }
    const targets = this.enemies.filter((e) => !e.dormant && e.hp > 0);
    stepProjectiles(this.projectiles, dt, now, bounds, targets, {
      x: this.x,
      y: this.y,
    });
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const propHit = combatProps.find(
        (cp) =>
          !this.brokenProps.has(cp.id) &&
          (!this.lockedEncounter || cp.arenaId === this.lockedEncounter.id) &&
          Math.hypot(p.x - cp.x, p.y - (cp.y - 26)) < p.radius + 24,
      );
      if (propHit) {
        this.triggerProp(propHit.id, now);
        this.projectiles.splice(i, 1);
        continue;
      }
      if (p.reflected) {
        let hitSomething = false;
        for (const e of targets) {
          if (p.hitIds?.includes(e.id)) continue;
          if (Math.hypot(p.x - e.x, p.y - (e.y - 28)) < p.radius + 26) {
            (p.hitIds ??= []).push(e.id);
            const dir = Math.sign(p.vx) || 1;
            const wasChanting =
              e.elite === "elf-chanter" &&
              e.phase === "windup" &&
              e.elfChantMode === "buff";
            const breaksShield =
              e.elite === "elf-shield" || isRiftWitch(e)
                ? !!p.armorBreak
                : true;
            let blocked = false;
            let deflected = false;
            for (let k = 0; k < p.damage && e.hp > 0; k++) {
              const r = hurtCreature(
                e,
                now,
                dir,
                k === 0 ? 45 : 12,
                breaksShield,
              );
              if (r === "blocked" || r === "deflected") {
                blocked = k === 0;
                deflected = r === "deflected" && k === 0;
                break;
              }
            }
            this.effects.burst(e.x, e.y - 24, now, "hit", reduced, dir);
            this.skillArt.impact(
              e.x,
              e.y - 24,
              now,
              dir,
              p.crescent ? 0.9 : 0.6,
            );
            if (
              isRiftWitch(e) &&
              e.witchAegisShatterAt !== undefined &&
              Math.abs(e.witchAegisShatterAt - now) < 0.01
            ) {
              sfx.play("shieldBreak");
              this.effects.burst(e.x, e.y - 36, now, "defeat", reduced);
              this.spawnFloatText("破盾 · 失衡!", e.x, e.y - 84, "#ffd280");
              if (!reduced && preferences.shake)
                this.cameras.main.shake(150, 0.0085);
            }
            if (deflected) {
              sfx.play("elfShieldClang");
              this.spawnFloatText("固有防卫削减!", e.x, e.y - 76, "#e8bdff");
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
              continue;
            }
            if (blocked && e.elite === "elf-shield") {
              sfx.play("elfShieldClang");
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
              continue;
            }
            if (wasChanting && !blocked) {
              this.onChantInterrupted(e, now, dir);
            }
            const brokenLotus =
              !p.crescent && p.lotus && e.elite === "lotus" && e.hp > 0;
            if (brokenLotus) {
              e.cool = Math.max(e.cool, now + 1.6);
              e.lotusMode = undefined;
              e.lotusStaggerUntil = now + 1.15;
              e.phase = "recover";
              e.phaseAt = now;
              sfx.play("shieldBreak");
            }
            this.spawnFloatText(
              p.crescent
                ? "反击破势!"
                : brokenLotus
                  ? "破弓反弹!"
                  : `反弹 -${p.damage}`,
              e.x,
              e.y - 68,
              "#fff0b5",
            );
            if (e.hp <= 0) this.onEnemyDefeated(e, now);
            if (stats.reflectSplash) {
              this.damageEnemiesInRadius(e.x, e.y - 24, 115, 1, 30, now, e.id);
            }
            if (!p.pierce) {
              hitSomething = true;
              break;
            }
          }
        }
        if (!hitSomething) {
          for (const b of this.bosses) {
            const bossWaveId = `boss:${b.id}`;
            if (p.hitIds?.includes(bossWaveId)) continue;
            if (
              b.hp > 0 &&
              !["sleep", "intro", "defeated"].includes(b.phase) &&
              Math.hypot(p.x - b.x, p.y - (b.y - 55)) < p.radius + 44
            ) {
              (p.hitIds ??= []).push(bossWaveId);
              if (hitGuardian(b, now, true)) {
                this.effects.burst(
                  b.x,
                  b.y - 55,
                  now,
                  "hit",
                  reduced,
                  Math.sign(p.vx) || 1,
                );
                this.finishBoss(b, false);
              }
              if (!p.pierce) {
                hitSomething = true;
                break;
              }
            }
          }
        }
        if (
          !hitSomething &&
          this.princess &&
          this.princess.hp > 0 &&
          !["dialog", "defeated", "awaken", "blink"].includes(
            this.princess.phase,
          ) &&
          !p.hitIds?.includes(`princess:${this.princess.id}`) &&
          Math.hypot(
            p.x - this.princess.x,
            p.y - (this.princess.y - this.princess.lift - 48),
          ) <
            p.radius + 42
        ) {
          const pr = this.princess;
          (p.hitIds ??= []).push(`princess:${pr.id}`);
          const dir = Math.sign(p.vx) || 1;
          const res = hitElvenPrincess(pr, Math.max(1, p.damage), dir, now, {
            heavy: true,
          });
          this.handlePrincessEvents(pr, res.events, now);
          this.effects.burst(
            pr.x,
            pr.y - pr.lift - 48,
            now,
            "hit",
            reduced,
            dir,
          );
          if (res.defeated) this.onPrincessDefeated(pr, now);
          if (!p.pierce) hitSomething = true;
        }
        if (
          p.id.startsWith("riposte-") &&
          isInTown(p.x) &&
          this.town?.plane === "exterior" &&
          !p.hitIds?.includes("town-bell") &&
          this.town.tryStrikeBell(p.x, p.y, save)
        ) {
          (p.hitIds ??= []).push("town-bell");
          sfx.play("bellToll");
          this.effects.burst(-4230, 505, now, "awaken", reduced);
          toast("「咚——！」剑气遥击望风钟楼大铜钟，音波震荡全镇。");
          persist();
        }
        if (hitSomething) {
          this.projectiles.splice(i, 1);
          continue;
        }
      } else if (
        Math.abs(p.x - this.x) < p.radius + 18 &&
        Math.abs(p.y - (this.y - 32)) < p.radius + 28
      ) {
        const dir = Math.sign(p.vx) || (this.x < p.x ? -1 : 1);
        const parried = this.damage(
          false,
          dir,
          {
            kind: "flying",
            sourceX: p.x,
            sourceY: p.y,
            direction: dir,
            instance: `proj:${p.id}`,
          },
          true,
          p.damage ?? 1,
        );
        if (parried) {
          reflectProjectile(p, now, stats.reflectBonusDamage);
          this.spawnFloatText("反弹!", p.x, p.y - 26, "#fff2b2");
        } else {
          this.projectiles.splice(i, 1);
        }
      }
    }
    stepGroundWaves(this.groundWaves, dt, now, bounds);
    for (const w of this.groundWaves) {
      if (
        !w.hitPlayer &&
        Math.abs(this.x - w.x) < w.radius &&
        this.y >= w.y - w.height &&
        this.y <= w.y + 36
      ) {
        w.hitPlayer = true;
        const dir = Math.sign(w.vx) || 1;
        const prevHurtAt = this.hurtAt;
        this.damage(
          false,
          dir,
          {
            kind: "ground",
            sourceX: w.x,
            sourceY: w.y,
            direction: dir,
            instance: `wave:${w.id}`,
          },
          false,
        );
        if (w.frostWave && this.hurtAt !== prevHurtAt) {
          this.applyHeroFrost(now);
        }
      }
    }
    stepVenomPools(this.venomPools, now);
    for (const bolt of this.thunderBolts) {
      if (bolt.hit || now < bolt.at || now > bolt.end) continue;
      if (
        Math.abs(this.x - bolt.x) < bolt.radius &&
        this.y > bolt.y - 220 &&
        this.y <= bolt.y + 30
      ) {
        bolt.hit = true;
        this.damage(
          false,
          this.x < bolt.x ? -1 : 1,
          {
            kind: "wave",
            sourceX: bolt.x,
            sourceY: bolt.y,
            direction: this.x < bolt.x ? -1 : 1,
            instance: bolt.id,
          },
          false,
          bolt.damage ?? 1,
        );
      }
    }
    this.thunderBolts = this.thunderBolts.filter((b) => b.end >= now);
    for (const mine of this.lotusMines) {
      if (mine.hit || now < mine.at || now > mine.end) continue;
      mine.hit = true;
      sfx.play("lotusBloom");
      this.effects.burst(mine.x, mine.y - 24, now, "hit", reduced);
      if (!reduced && preferences.shake) this.cameras.main.shake(120, 0.007);
      if (
        Math.abs(this.x - mine.x) < mine.radius &&
        Math.abs(this.y - mine.y) < 88
      ) {
        this.damage(
          false,
          this.x < mine.x ? -1 : 1,
          {
            kind: "wave",
            sourceX: mine.x,
            sourceY: mine.y,
            direction: this.x < mine.x ? -1 : 1,
            instance: mine.id,
          },
          false,
        );
      }
    }
    this.lotusMines = this.lotusMines.filter((m) => m.end >= now);
    for (const s of this.knightSnares) {
      if (s.hit || now < s.at || now > s.end) continue;
      s.hit = true;
      sfx.play("knightChain");
      if (
        !this.doll.state.active &&
        now >= this.snareBreakUntil &&
        now - this.dashAt >= 0.22 &&
        now - this.blinkAt >= 0.12 &&
        Math.abs(this.x - s.x) < s.radius &&
        Math.abs(this.y - s.y) < 78
      ) {
        this.snaredUntil = now + 1.75;
        this.vx = 0;
        this.effects.burst(this.x, this.y - 26, now, "hit", reduced);
        this.spawnFloatText("⛓ 魔链禁锢!", this.x, this.y - 80, "#e5b8ff");
        const caster = this.enemies.find(
          (e) => e.id === s.sourceId && e.hp > 0,
        );
        if (caster) {
          caster.cool = Math.min(caster.cool, now + 0.12);
        }
        render();
      }
    }
    this.knightSnares = this.knightSnares.filter((s) => s.end >= now);
    for (const h of this.elfHazards) {
      if (h.hit || now < h.at || now > h.end) continue;
      h.hit = true;
      if (h.kind === "arrow-rain") {
        sfx.play("lotusShot");
        this.effects.burst(h.x, h.y - 12, now, "hit", reduced);
      }
      if (
        Math.abs(this.x - h.x) < h.radius &&
        Math.abs(this.y - h.y) < (h.kind === "arrow-rain" ? 130 : 72)
      ) {
        const dir = this.x < h.x ? -1 : 1;
        const prevHurtAt = this.hurtAt;
        this.damage(
          false,
          dir,
          {
            kind: h.kind === "arrow-rain" ? "flying" : "ground",
            sourceX: h.x,
            sourceY: h.y,
            direction: dir,
            instance: h.id,
          },
          false,
          h.damage ?? 1,
        );
        if (
          h.kind === "frost-pulse" &&
          this.hurtAt !== prevHurtAt &&
          !this.doll.state.active &&
          now - this.dashAt >= 0.22 &&
          now - this.blinkAt >= 0.12
        ) {
          this.chilledUntil = Math.max(this.chilledUntil, now + 1.8);
          this.spawnFloatText("❄ 霜缓!", this.x, this.y - 76, "#9eeeff");
        }
      }
    }
    this.elfHazards = this.elfHazards.filter((h) => h.end >= now);
    for (const h of this.witchHazards) {
      if (h.hit || now < h.at || now > h.end) continue;
      h.hit = true;
      if (h.kind === "witch-bind") {
        if (
          !this.doll.state.active &&
          now >= this.stunImmuneUntil &&
          now - this.dashAt >= 0.22 &&
          now - this.blinkAt >= 0.12 &&
          Math.abs(this.x - h.x) <= h.radius &&
          Math.abs(this.y - h.y) <= 84
        ) {
          this.stunnedUntil = now + WITCH_BIND_DURATION;
          this.stunImmuneUntil = now + WITCH_BIND_DURATION + 3.5;
          this.skills.cancel();
          this.dashAt = -999;
          this.vx = 0;
          this.effects.burst(this.x, this.y - 30, now, "bind", reduced);
          this.spawnFloatText("禁锢 3s!", this.x, this.y - 84, "#e8bdff");
          toast("被星渊禁锢定身 3 秒！");
          render();
        }
      } else {
        this.effects.burst(h.x, h.y - 24, now, "defeat", reduced);
        this.skillArt.wave(h.x, h.y - 16, now, 1.15, false);
        if (
          Math.abs(this.x - h.x) <= h.radius &&
          Math.abs(this.y - h.y) <= 98
        ) {
          const dir = this.x < h.x ? -1 : 1;
          this.damage(
            false,
            dir,
            {
              kind: "ground",
              sourceX: h.x,
              sourceY: h.y,
              direction: dir,
              instance: h.id,
            },
            false,
            2,
          );
        }
      }
    }
    this.witchHazards = this.witchHazards.filter((h) => h.end >= now);
    const pillarStep = stepFrostPillars(
      this.frostPillars,
      dt,
      now,
      bounds,
      targets,
      { x: this.x, y: this.y },
    );
    for (const ph of pillarStep.hits) {
      const e = ph.enemy;
      for (let k = 0; k < 2 && e.hp > 0; k++) {
        hurtCreature(e, now, ph.dir, k === 0 ? 65 : 14, true);
      }
      this.effects.burst(e.x, e.y - 30, now, "hit", reduced, ph.dir);
      this.skillArt.impact(e.x, e.y - 30, now, ph.dir, 1);
      if (isFrostWarden(e) && e.hp > 0) {
        e.frostSkill = undefined;
        e.windupDur = undefined;
        e.warn = 0;
        e.token = false;
        e.phase = "recover";
        e.phaseAt = now;
        e.frostStaggerUntil = now + FROST_IMPACT_STAGGER;
        e.cool = Math.max(e.cool, now + FROST_IMPACT_STAGGER);
        this.spawnFloatText("冰块反撞 · 破核!", e.x, e.y - 84, "#9ef6ff");
        sfx.play("shieldBreak");
        if (!reduced) {
          this.hitPause = Math.max(this.hitPause, 0.08);
          if (preferences.shake) this.cameras.main.shake(150, 0.008);
        }
      } else {
        sfx.play("heavyHit");
        this.spawnFloatText("碎冰撞击 -2!", e.x, e.y - 74, "#bfefff");
      }
      if (e.hp <= 0) this.onEnemyDefeated(e, now);
    }
    for (const exp of pillarStep.expired) {
      sfx.play("explode");
      this.effects.burst(exp.x, exp.y - 24, now, "hit", reduced);
      if (
        exp.heroInRange &&
        !this.doll.state.active &&
        now - this.dashAt >= 0.22 &&
        now - this.blinkAt >= 0.12
      ) {
        this.applyHeroFrost(now);
      }
    }
    stepChimeEntities(
      this.chimeBells,
      this.chimeUpdrafts,
      this.chimePulses,
      now,
    );
    stepPrismEntities(this.prismMirrors, this.prismBeams, now);
    for (const pool of this.venomPools) {
      if (
        this.onGround &&
        Math.abs(this.x - pool.x) < pool.radius &&
        Math.abs(this.y - pool.y) < 28 &&
        now - pool.lastTick >= 1.25
      ) {
        pool.lastTick = now;
        this.damage(
          false,
          this.x < pool.x ? -1 : 1,
          {
            kind: "ground",
            sourceX: pool.x,
            sourceY: pool.y,
            direction: this.x < pool.x ? -1 : 1,
            instance: `venom:${pool.id}:${Math.floor(now)}`,
          },
          false,
        );
      }
    }
    const picked = stepDrops(this.drops, { x: this.x, y: this.y }, dt, now);
    for (const d of picked) {
      if (d.kind === "dew-heart") {
        if (this.hp < this.maxHp) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
          this.spawnFloatText("+1 ♥ 露滴", d.x, d.y - 30, "#9ef5c8");
          sfx.play("heal");
        } else if (stats.synergyEternalDew && this.dewShield < 1) {
          this.dewShield = 1;
          this.spawnFloatText("◈ 晨露护盾", d.x, d.y - 30, "#a8f7dc");
          sfx.play("shieldBreak");
        } else {
          this.energy = Math.min(100, this.energy + 20);
          this.spawnFloatText("+20 光能", d.x, d.y - 30, "#e6f5c2");
          sfx.play("drop");
        }
      } else {
        this.energy = Math.min(100, this.energy + 25);
        this.spawnFloatText("+25 光能", d.x, d.y - 30, "#ffeaa7");
        sfx.play("drop");
      }
    }
  }

  private wakeEncounterWave(a: Encounter, wave: number, now: number) {
    let woke = 0;
    for (const e of this.enemies)
      if (e.arena === a.id && e.wave === wave && e.dormant) {
        e.dormant = false;
        e.phase = "alert";
        e.phaseAt = now;
        e.seenAt = now;
        e.dir = this.x < e.x ? -1 : 1;
        woke++;
      }
    if (woke) sound(300);
  }

  private tickEncounters(now: number) {
    if (this.freezePreviewAi) return;
    const encounterRoomTitle = (room: number) =>
      room === 6 ? "渊铁前哨" : room === 7 ? "极渊铸心殿" : rooms[room].name;
    for (const a of allEncounters) {
      const inside =
        Math.abs(this.x - a.x) <= a.width / 2 && Math.abs(this.y - a.y) <= 160;
      if (!this.encountered.has(a.id)) {
        if (!inside) continue;
        this.encountered.add(a.id);
        this.lockedEncounter = a;
        for (const cp of combatProps) {
          if (cp.arenaId === a.id) this.brokenProps.delete(cp.id);
        }
        if (this.encounterMetrics?.id !== a.id) {
          this.encounterMetrics = {
            id: a.id,
            startedAt: now,
            hits: 0,
            parries: 0,
            maxStreak: this.killStreak,
          };
        }
        this.wakeEncounterWave(a, 1, now);
        toast(
          a.room >= 6
            ? `敌人来袭 · ${encounterRoomTitle(a.room)} · 裂隙封锁`
            : `敌人来袭 · ${encounterRoomTitle(a.room)} · 藤蔓封路`,
        );
      } else if (
        inside &&
        !this.encounterCleared.has(a.id) &&
        !this.lockedEncounter
      ) {
        // A fall or death released the vines; stepping back in seals it again.
        this.lockedEncounter = a;
        for (const cp of combatProps) {
          if (cp.arenaId === a.id) this.brokenProps.delete(cp.id);
        }
        if (this.encounterMetrics?.id !== a.id) {
          this.encounterMetrics = {
            id: a.id,
            startedAt: now,
            hits: 0,
            parries: 0,
            maxStreak: this.killStreak,
          };
        }
      }
      const awake = this.enemies.filter((e) => e.arena === a.id && !e.dormant);
      if (!awake.length || awake.some((e) => e.hp > 0)) continue;
      if (!this.secondWave.has(a.id)) {
        this.secondWave.add(a.id);
        this.wakeEncounterWave(a, 2, now);
        toast(`第二波 · ${encounterRoomTitle(a.room)}`);
        continue;
      }
      if (this.encounterCleared.has(a.id)) continue;
      this.encounterCleared.add(a.id);
      this.energy = Math.min(100, this.energy + 20);
      if (this.lockedEncounter?.id === a.id) this.lockedEncounter = undefined;
      this.projectiles = this.projectiles.filter((p) => p.reflected);
      this.groundWaves = [];
      const metrics =
        this.encounterMetrics?.id === a.id
          ? this.encounterMetrics
          : {
              id: a.id,
              startedAt: now - 25,
              hits: 0,
              parries: 0,
              maxStreak: 0,
            };
      this.encounterMetrics = undefined;
      const elapsed = Math.max(1, now - metrics.startedAt);
      const grade: EncounterGrade =
        metrics.hits === 0 ||
        (metrics.hits <= 1 && (metrics.parries >= 2 || elapsed < 26))
          ? "S"
          : metrics.hits <= 2
            ? "A"
            : "B";
      const isNewBest = recordGrade(save, a.id, grade);
      let sBonusText = `耗时 ${elapsed.toFixed(1)}s · 受击 ${metrics.hits} · 弹反 ${metrics.parries}`;
      if (grade === "S") {
        this.energy = Math.min(100, this.energy + 15);
        let addedBeads = 0;
        for (let k = 0; k < 3; k++) {
          if (collect(save, `grade-${a.id}-${k}`)) addedBeads++;
        }
        sBonusText =
          addedBeads > 0
            ? `无伤/速攻嘉奖 · 光能 +15 · 玻璃珠 +${addedBeads}`
            : "无伤/速攻嘉奖 · 光能 +15（首通玻璃珠已领取）";
      }
      gradeBanner = {
        room: encounterRoomTitle(a.room),
        grade,
        isNewBest,
        detail: sBonusText,
        until: performance.now() + 4200,
      };
      if (
        a.id === RIFT_GATE_SURFACE.unlockEncounterId &&
        !save.outlandGateUnlocked
      ) {
        save.outlandGateUnlocked = true;
        const gateLog =
          "碎镜长桥暗蚀裂隙：击败维尔与鸦影后，桥心撕开了一道通往魔王先遣外域的隐蔽裂隙门。";
        if (!save.logs.includes(gateLog)) save.logs.push(gateLog);
        toast("✦ 碎镜长桥的暗蚀裂隙被撕开了——按 F 可踏入魔王先遣外域！");
      }
      persist();
      sfx.play("grade");
      ensureChaosSave(save).consecutiveDeaths = 0;
      const encLoan = clearDewLoanOnVictory(this.chaosPm);
      const isLegion = a.wave2.some((w) => w.elite?.startsWith("elf-"));
      if (
        isLegion &&
        !this.princessTriggered.has(a.id) &&
        shouldTriggerPrincess()
      ) {
        this.princessTriggered.add(a.id);
        this.spawnPrincess(
          a.id,
          encounterBounds(a),
          true,
          allEncounters.indexOf(a) * 19 + 7,
        );
        toast("✦ 星辉垂落！晨星王女艾蕾诺亚降临庭院");
        continue;
      }
      toast(
        encLoan.forgiven && encLoan.toast
          ? encLoan.toast
          : a.room >= 6
            ? `${encounterRoomTitle(a.room)} · 裂隙肃清 [RANK ${grade}] · 裂隙消散`
            : `${encounterRoomTitle(a.room)} · 庭院肃清 [RANK ${grade}] · 藤蔓退去`,
      );
      offerBoon(allEncounters.indexOf(a) * 19 + 7);
    }
    if (this.lockedEncounter) {
      const bounds = encounterBounds(this.lockedEncounter);
      for (const e of this.enemies) {
        if (e.arena === this.lockedEncounter.id && !e.dormant && e.hp > 0) {
          e.x = Phaser.Math.Clamp(e.x, bounds.left + 16, bounds.right - 16);
          e.seenAt = Math.max(e.seenAt ?? -Infinity, now);
        }
      }
    }
  }

  private applyTownCombatEvents(events: TownCombatEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "heroHit") {
        const parried = this.damage(
          false,
          ev.direction,
          {
            kind: "ground",
            sourceX: ev.x,
            sourceY: ev.y,
            direction: ev.direction,
            instance: ev.instance,
          },
          true,
          ev.damage,
        );
        if (parried && ev.projId) {
          const reflected = this.town.reflectProjectile(ev.projId);
          if (reflected && ev.projId.startsWith("tballista-")) {
            this.spawnFloatText("✦ 弹反巨弩巨矢!", this.x, this.y - 84, "#ffe89c");
          }
        } else if (ev.projId) {
          this.town.consumeProjectile(ev.projId);
        } else if (parried && ev.instance) {
          const parryRes = this.town.parryUnit(ev.instance);
          if (parryRes) {
            this.effects.burst(parryRes.x, parryRes.y - 36, this.clock, "awaken", reduced);
            sfx.play("shieldBreak");
            this.spawnFloatText("招架破招!", parryRes.x, parryRes.y - 86, "#ffe494");
            if (!reduced && preferences.shake) this.cameras.main.shake(145, 0.0075);
          }
        }
      } else if (ev.type === "ballistaDestroyed") {
        this.effects.burst(ev.x, ev.y, this.clock, "awaken", reduced);
        this.effects.burst(ev.x, ev.y, this.clock, "hit", reduced);
        if (!reduced && preferences.shake) this.cameras.main.shake(210, 0.01);
        this.spawnFloatText("✦ 摧毁巨弩!", ev.x, ev.y - 42, "#ffd98a");
        dirty = true;
      } else if (ev.type === "gateSlam") {
        save.town = { ...(save.town ?? defaultTownOocSave()), gateOpened: false };
        if (this.x < 108) {
          this.x = 108;
          if (this.safe.x < 108) this.safe = { x: 108, y: GROUND_Y };
          this.vx = Math.max(0, this.vx);
        }
        this.applyOutlandBounds(true);
        syncBgm(0);
        if (!reduced && preferences.shake) this.cameras.main.shake(170, 0.007);
        dirty = true;
      } else if (ev.type === "wantedEscalated") {
        if (ev.level >= 5) {
          const airMsg = activateAirshipSupport(
            this.airshipRt,
            5,
            this.x,
            this.y,
            this.clock,
          );
          this.spawnCrossBorderSquad(targetCrossBorderCount(5), this.clock);
          this.crossBorderReinforceAt = this.clock + 5.0;
          sfx.play("bossRoar");
          toast(airMsg);
        } else if (ev.level === 4) {
          const airMsg = activateAirshipSupport(
            this.airshipRt,
            4,
            this.x,
            this.y,
            this.clock,
          );
          sfx.play("bossRoar");
          toast(airMsg);
        }
        dirty = true;
      } else if (ev.type === "gateShattered") {
        sfx.play("bossRoar");
        if (!reduced && preferences.shake) this.cameras.main.shake(320, 0.015);
        this.spawnFloatText("💥 铁门被踹飞!!", this.x, this.y - 96, "#ff4d6d");
        toast("💥 铁门被踹飞：星露领浮空艇已锁定全空域，关门无效！");
        if (this.town) {
          const wl: 4 | 5 = this.town.wanted.level >= 5 ? 5 : 4;
          activateAirshipSupport(this.airshipRt, wl, this.x, this.y, this.clock);
          if (wl >= 5) {
            this.spawnCrossBorderSquad(targetCrossBorderCount(5), this.clock);
            this.crossBorderReinforceAt = this.clock + 5.0;
          }
        }
        dirty = true;
      } else if (
        ev.type === "wantedCleared" ||
        ev.type === "captainRepelled"
      ) {
        dirty = true;
      } else if (ev.type === "duelWon") {
        if (ev.signetGranted) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
        }
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      syncBgm(0);
      render();
    }
  }

  triggerAiVerdictForDeath(cause: string) {
    this.aiDeathVerdict = null;
    void requestAiVerdict(
      buildAiVerdictRequest("serena-death", "serena", cause),
    ).then((res) => {
      if (res && this.deathScreen?.active) {
        this.aiDeathVerdict = { text: res.text, source: res.source };
        render();
      }
    });
  }

  triggerAiVerdictForTrial() {
    this.aiTrialVerdict = null;
    if (!this.inqRt.activeTrial) return;
    void requestAiVerdict(
      buildAiVerdictRequest("inquisitor-trial", "inquisitor"),
    ).then((res) => {
      if (res && this.inqRt.activeTrial) {
        this.aiTrialVerdict = { text: res.text, source: res.source };
        render();
      }
    });
  }

  private resolveActiveGhostArena(): GhostArenaId | null {
    if (this.inqRt.boss.active && this.inqRt.boss.phase !== "defeated") {
      return "lord-inquisitor";
    }
    if (this.princess && this.princess.hp > 0 && this.princess.phase !== "dialog" && !this.princessDefeatOfferAt) {
      return "princess";
    }
    if (this.town?.getWestAssassinHud()?.phase === "active") {
      return "west-assassin";
    }
    if (this.arenaBoss && this.arenaBoss.hp > 0) {
      return "guardian";
    }
    return null;
  }

  syncGhostMode() {
    const modePref = preferences.ghostMode ?? "top";
    if (modePref === "off") {
      this.rivalGhost = null;
      this.currentGhostRaceHud = null;
      return;
    }
    const arena = this.prevGhostArena;
    if (!arena) return;
    const seq = ++this.ghostFetchSeq;
    const localBest = loadLocalBestGhost(arena);
    if (modePref === "self") {
      this.rivalGhost = localBest;
      return;
    }
    this.rivalGhost = localBest;
    void fetchTopGhostReplay(arena).then((remote) => {
      if (seq !== this.ghostFetchSeq || this.prevGhostArena !== arena) return;
      if ((preferences.ghostMode ?? "top") === "top" && remote) {
        this.rivalGhost = remote;
      }
    });
  }

  private resolveGhostActionCode(now: number): number {
    if (now - this.hurtAt < 0.25) return 5;
    const sk = this.skills.active?.skill;
    if (sk === "parry") return 2;
    if (now - this.dashAt < 0.25) return 3;
    if (sk) return 1;
    if (now - this.attackAt < 0.25) return 1;
    if (!this.onGround) return 4;
    return 0;
  }

  private stepGhostRace(now: number) {
    if (!this.started || this.freezePreviewAi) {
      this.currentGhostRaceHud = null;
      return;
    }
    const dir: 1 | -1 = this.facing >= 0 ? 1 : -1;
    const arena = this.resolveActiveGhostArena();
    if (arena !== this.prevGhostArena) {
      this.prevGhostArena = arena;
      if (arena) {
        startGhostRecording(this.ghostRec, arena, now, this.x, this.y, dir);
        this.syncGhostMode();
      } else {
        this.ghostRec.active = false;
        this.rivalGhost = null;
        this.currentGhostRaceHud = null;
      }
    }
    if (!arena || !this.ghostRec.active) {
      this.currentGhostRaceHud = null;
      return;
    }
    const actionCode = this.resolveGhostActionCode(now);
    noteGhostActionCode(this.ghostRec, actionCode);
    sampleGhostRecording(this.ghostRec, now, this.x, this.y, dir);
    if (this.rivalGhost && (preferences.ghostMode ?? "top") !== "off") {
      const elapsedMs = Math.max(0, Math.round((now - this.ghostRec.startedClock) * 1000));
      const pose = sampleGhostPoseAt(this.rivalGhost, elapsedMs);
      const deltaSec = (elapsedMs - this.rivalGhost.durationMs) / 1000;
      const modeLabel = (preferences.ghostMode ?? "top") === "self" ? "个人最佳" : "全服榜一";
      this.currentGhostRaceHud = {
        arenaLabel: GHOST_ARENA_LABELS[arena],
        rivalHandle: this.rivalGhost.handle,
        deltaSec,
        icon: GHOST_ACTION_ICONS[pose?.actionCode ?? 0] ?? "✦",
        modeLabel,
      };
    } else {
      this.currentGhostRaceHud = null;
    }
  }

  private completeGhostArenaRun(arena: GhostArenaId, now: number) {
    if (!this.ghostRec.active || this.ghostRec.arena !== arena) return;
    const rec = finishGhostRecording(
      this.ghostRec,
      now,
      ensurePulseHandle(save),
      save.chaos?.telemetry?.counters?.parrySuccesses ?? 0,
    );
    if (rec) {
      saveLocalBestGhost(rec);
      void uploadGhostReplay(rec);
    }
  }

  private settleActiveCalamityContract(cause: string) {
    const active = getExchangeSnapshot()?.activeContract;
    if (!active || active.status !== "active") return;
    const handle = ensurePulseHandle(save);
    void settleCalamityContract({
      handle,
      contractId: active.id,
      deathCause: cause,
    }).then((res) => {
      if (!res.ok) return;
      if (res.won && (res.payout ?? 0) > 0) {
        sfx.play("victory");
        toast(`🎲 灾难对赌爆赚！！精准死于「${cause}」，净赔付 +${res.payout} ✦ 星痕！`);
        astralClient.broadcastDisaster(
          "contract-win",
          handle,
          resolveCurrentPresenceZone(),
          `做空自己成功爆赚 +${res.payout} ✦ 星痕！`,
        );
      } else {
        toast("🎲 「噗嗤，对赌标的没踩准？你的星痕保证金本殿下代为收下了。」");
      }
      render();
    });
  }

  private applyWestAssassinEvents(events: WestAssassinEvent[], now: number) {
    let dirty = false;
    let needsRender = false;
    for (const ev of events) {
      if (ev.type === "chaosExtend") {
        sfx.play("bossWarn", 680);
        this.spawnFloatText("⚡ 策划加更 30 连!", this.x, this.y - 104, "#ffcf4d");
        toast(ev.message);
        needsRender = true;
      } else if (ev.type === "ambushStart") {
        sfx.play("thunderCharge");
        syncBgm(0);
        this.spawnFloatText(
          "✦ 雾中有杀意！谨防快慢变拍！",
          this.x,
          this.y - 84,
          "#ff6e8a",
        );
        toast("？？？ · 雾隙无影客现身！见纯白真闪再弹反 · 红线与虚晃均为诱招！");
        dirty = true;
      } else if (ev.type === "delayHold") {
        sfx.play("lotusDraw");
        if (ev.lethal) {
          this.spawnFloatText(
            "✦ 终末绝命慢刀…忍住！",
            this.x,
            this.y - 88,
            "#ff486c",
          );
          needsRender = true;
        }
      } else if (ev.type === "feintFlash") {
        sfx.play("tone", 640);
        this.effects.burst(
          ev.x - ev.fakeDir * 110,
          ev.y - 34,
          now,
          "dash",
          reduced,
        );
      } else if (ev.type === "telegraph") {
        sfx.play("tone", ev.lethal ? 1320 : 1140);
      } else if (ev.type === "strike") {
        const guard = this.skills.active;
        const parried =
          !this.doll.state.active &&
          guard?.skill === "parry" &&
          guard.age < WEST_ASSASSIN_PARRY_WINDOW;
        if (parried) {
          this.parried(true);
          sfx.play("tone", 680 + ev.slashNo * 42);
          const parryNum = this.town.westAssassin.parryCount + 1;
          this.spawnFloatText(
            ev.slashNo === ev.total && parryNum === ev.total
              ? `✦ 完美${ev.total}连弹！`
              : `✦ 叮！连弹 ${parryNum}/${ev.total}`,
            this.x,
            this.y - 82,
            "#ffe89c",
          );
          const retreatEv = this.town.recordWestAssassinSlash(true, save);
          needsRender = true;
          if (retreatEv && retreatEv.type === "retreat") {
            sfx.play("victory");
            this.effects.burst(this.x, this.y - 34, now, "awaken", reduced);
            this.completeGhostArenaRun("west-assassin", now);
            toast(retreatEv.message);
            dirty = true;
          }
        } else {
          if (now - this.assassinHurtAt >= 0.08) {
            this.skills.cancel();
            this.attackAt = -999;
            this.lastDamageCause = { cause: "west-assassin" };
            this.hp = Math.max(0, this.hp - ev.damage);
            this.assassinHurtAt = this.hurtAt = now;
            this.hitDirection = ev.dir;
            this.effects.burst(this.x, this.y - 30, now, "hurt", reduced);
            this.skillArt.impact(this.x, this.y - 32, now, ev.dir, 1);
            sfx.play("hurt");
            this.spawnFloatText(
              ev.lethal
                ? "✖ 绝命断喉！"
                : ev.baitedWhiff
                  ? "✦ 看破空挥 -3！"
                  : `✖ 穿身重斩 -${ev.damage} (${ev.slashNo}/${ev.total})`,
              this.x,
              this.y - 80,
              ev.baitedWhiff || ev.lethal ? "#ff264e" : "#ff4a6a",
            );
            if (!reduced && preferences.shake) {
              this.cameras.main.shake(
                ev.baitedWhiff || ev.lethal ? 220 : 155,
                ev.baitedWhiff || ev.lethal ? 0.012 : 0.0085,
              );
            }
          }
          if (this.hp <= 0) {
            this.deathScreen = buildMcDeathScreen({
              cause: "west-assassin",
              townAssassinReset: true,
              serenaGrudgeActive: !!(
                save.chaos?.serenaGrudge && !save.chaos?.serenaApologized
              ),
            });
            this.triggerAiVerdictForDeath("west-assassin");
            this.settleActiveCalamityContract("west-assassin");
            this.clearInput();
            render();
            return;
          }
          const retreatEv = this.town.recordWestAssassinSlash(false, save);
          needsRender = true;
          if (retreatEv && retreatEv.type === "retreat") {
            sfx.play("victory");
            this.effects.burst(this.x, this.y - 34, now, "awaken", reduced);
            this.completeGhostArenaRun("west-assassin", now);
            toast(retreatEv.message);
            dirty = true;
          }
        }
      }
    }
    if (dirty) {
      persist();
      syncBgm(0);
      render();
    } else if (needsRender) {
      render();
    }
  }

  private applyTownCellarEvents(events: CellarEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "heroHit") {
        this.damage(
          false,
          ev.direction,
          {
            kind: "ground",
            sourceX: ev.x,
            sourceY: ev.y,
            direction: ev.direction,
            instance: ev.instance,
          },
          true,
          ev.damage,
        );
      } else if (ev.type === "cleared") {
        sfx.play("boon");
        toast("地下酒窖蚀苔鼠群清剿完毕！布伦悬赏条件已达成！");
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      render();
    }
  }

  private applyTownStealthEvents(events: StealthEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "suspicionAlarm") {
        sfx.play("bossWarn");
        dirty = true;
      } else if (ev.type === "scryComplete") {
        this.effects.burst(
          ev.spot.targetX,
          ev.spot.targetY,
          this.clock,
          "collect",
          reduced,
        );
        openTownScryDialog(ev.spot, ev.intelAdded);
        dirty = true;
      } else if (ev.type === "missingMirrorHint") {
        toast("钟楼栏杆处可借『月之镜』远眺偷听酒馆庭院动静……（需先取得月之镜）");
      }
    }
    if (dirty) {
      persist();
      syncBgm(0);
      render();
    }
  }

  private applyTownAssistEvents(events: AssistEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "eastAssistWon") {
        sfx.play("boon");
        this.hp = Math.min(this.maxHp, this.hp + 1);
        toast(
          ev.signetGranted
            ? `东坡外溢裂隙虫肃清！获赏 ${ev.coins} 珠币 · 西维声望 +${ev.rep} · ✦ 获颁「西维北境星徽」：最大生命 +1！`
            : `东坡外溢裂隙虫肃清！先遣队致谢并赠予 ${ev.coins} 珠币 · 西维声望 +${ev.rep}`,
        );
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      render();
    }
  }

  private tickRespawns(now: number) {
    let nearby = this.enemies.filter(
      (e) => e.wild && e.hp > 0 && !e.dormant && Math.abs(e.x - this.x) < 1200,
    ).length;
    for (const e of this.enemies) {
      if (!e.ambient || e.hp > 0 || e.dormant) continue;
      if (e.respawnAt === undefined || now < e.respawnAt) continue;
      // Never materialise an enemy on top of the player, or crowd the arena.
      if (Math.abs(e.x - this.x) < 900 || nearby >= 6) {
        e.respawnAt = now + 3;
        continue;
      }
      reviveCreature(e, now);
      nearby++;
    }
  }

  executeHeroDefeat(
    lostPrincessBoonSeed: number | null,
    forcedCause?: DeathCauseKind,
  ) {
    const failedEncounter = this.lockedEncounter;
    this.lockedEncounter = undefined;
    this.clearTransientCombat();
    this.purgeMirageClones();
    this.encounterMetrics = undefined;
    resetFightChaosFlags(this.chaosPm);
    if (failedEncounter && !this.encounterCleared.has(failedEncounter.id)) {
      this.encountered.delete(failedEncounter.id);
      this.secondWave.delete(failedEncounter.id);
      for (const e of this.enemies) {
        if (e.arena !== failedEncounter.id) continue;
        reviveCreature(e, this.clock);
        e.dormant = true;
      }
    }
    this.dewShield = 0;
    this.airJumps = this.stats.maxAirJumps;
    this.skills.reset();
    this.doll.reset();
    this.art.defeat(this.x, this.y, this.clock, this.facing);
    this.art.actor.reset();
    if (isInTown(this.x) && this.town?.wanted.duelActive) {
      const townDefeat = this.town.handleDefeat(save);
      save.town = {
        ...(save.town ?? defaultTownOocSave()),
        plane: this.town.plane,
      };
      this.x = townDefeat.x;
      this.y = townDefeat.y;
      this.applyOutlandBounds(true);
      this.hp = this.maxHp;
      this.energy = 100;
      this.safe = { x: this.x, y: this.y };
      this.vx = 0;
      this.vy = 0;
      this.onGround = true;
      this.groundIndex = -1;
      this.chilledUntil = -999;
      this.snaredUntil = -999;
      this.frozenUntil = -999;
      persist();
      syncBgm(0);
      toast("望风崖切磋点到为止！罗兰收剑扶你起身并回复了状态。");
      return;
    }
    this.overtierNukeActive = false;
    this.overtierNukeAt = -999;
    worldPulseRt.deathEpitaphPosted = false;
    this.deathScreen = buildMcDeathScreen({
      cause: forcedCause ?? this.inferDeathCause(),
      killerName:
        this.lastDamageCause.killer ??
        (this.hasActiveSecretServiceAgent()
          ? (this.secretService.targetNpcName ?? "晨雾镇居民")
          : undefined),
      wantedLevel: this.town?.wanted.level,
      serenaGrudgeActive: !!(
        save.chaos?.serenaGrudge && !save.chaos?.serenaApologized
      ),
      pendingDefeatSeed: lostPrincessBoonSeed,
    });
    const dZone = resolveCurrentEpitaphZone(
      this.x,
      isInTown(this.x),
      isInOutland(this.x),
      this.town?.plane ?? "exterior",
    );
    void emitPulseDelta({
      deaths: 1,
      deathCause: this.deathScreen.cause,
      deathZone: dZone,
      deathX: Math.round(this.x),
    });
    void flushTelemetryNow({ force: true });
    this.triggerAiVerdictForDeath(this.deathScreen.cause);
    this.settleActiveCalamityContract(this.deathScreen.cause);
    this.clearInput();
    render();
  }

  damage(
    fall: boolean,
    direction = 0,
    hit?: HitContext,
    parryable = true,
    amount = 1,
  ) {
    const guard = this.skills.active;
    if (
      !fall &&
      parryable &&
      !this.doll.state.active &&
      guard?.skill === "parry" &&
      guard.age < this.frameMetrics.parryWindowSec * getActiveMutatorMods().parryWindowMult
    ) {
      this.parried();
      return true;
    }
    if (
      !fall &&
      (this.doll.state.active ||
        this.clock < this.invulnUntil ||
        this.clock - this.hurtAt < 1.5 ||
        this.clock - this.dashAt < 0.22 ||
        // Gone for an instant: nothing can touch a blink.
        this.clock - this.blinkAt < 0.12 ||
        // A parry covers the rest of the same volley.
        this.clock - this.parryAt < 0.35 ||
        (hit && hit.instance === this.doll.state.instance))
    )
      return;
    if (!fall && this.tankRt.mounted) {
      const m = this.tankRt.modules;
      const inst = hit?.instance ?? "";
      const isApfsds = inst.includes("APFSDS");
      const isProjectile = hit?.kind === "flying" || hit?.kind === "wave";
      const isExplosive = inst.includes("HEAT") || amount >= 2;
      const hitDirSign = hit?.sourceX !== undefined ? (hit.sourceX >= this.x ? 1 : -1) : this.facing;
      const hitSide: "front" | "rear" = hitDirSign === this.facing ? "front" : "rear";
      const modRes = applyHitToTankModules(
        m,
        {
          rawDamage: Math.max(20, amount * 34),
          hitSide,
          isProjectile,
          isExplosiveOrHeat: isExplosive,
          isApfsds,
          isLowTrackHit: hit?.sourceY !== undefined && hit.sourceY >= this.y - 24,
        },
        this.x,
        this.y,
        this.clock,
      );
      if (modRes.callout) {
        this.spawnFloatText(modRes.callout, this.x, this.y - 96, "#ffe48f");
      }
      if (modRes.apsIntercepted) {
        recordTelemetryAction(save, telemetryBuf, "tankApsIntercepts", 1);
        this.tankFx.push({ kind: "aps", x: this.x, y: this.y - 44, radius: 52, bornAt: this.clock, until: this.clock + 0.25 });
        sfx.play("parry");
        return false;
      }
      if (modRes.outcome === "era-detonated") {
        this.tankFx.push({ kind: "era", x: this.x + hitDirSign * 38, y: this.y - 34, radius: 66, bornAt: this.clock, until: this.clock + 0.3 });
        sfx.play("explode");
        return false;
      }
      if (modRes.cookoff || m.hullHp <= 0) {
        unlockArmoredAchievement(save, "turret-orbit");
        ensureChaosSave(save).armoredTurretsCookedOff =
          (ensureChaosSave(save).armoredTurretsCookedOff ?? 0) + 1;
        this.tankRt.mounted = false;
        this.tankFx.push({ kind: "cookoff", x: this.x, y: this.y - 26, radius: 130, bornAt: this.clock, until: this.clock + 0.9 });
        this.executeHeroDefeat(
          null,
          isApfsds ? "tank-apfsds-pinned" : "tank-ammo-cookoff",
        );
        return false;
      }
      this.invulnUntil = Math.max(this.invulnUntil, this.clock + 0.45);
      sfx.play("elfShieldClang");
      return false;
    }
    if (!fall && this.dewShield > 0) {
      this.dewShield = 0;
      this.invulnUntil = Math.max(this.invulnUntil, this.clock + 0.9);
      this.effects.burst(this.x, this.y - 30, this.clock, "collect", reduced);
      this.spawnFloatText("◈ 晨露护盾抵挡!", this.x, this.y - 76, "#a8f7dc");
      sfx.play("shieldBreak");
      return;
    }
    this.skills.cancel();

    this.attackAt = -999;
    if (fall) {
      this.lastDamageCause = { cause: "hazard" };
    } else {
      const inst = hit?.instance ?? "";
      if (inst.startsWith("tank-boss-shell")) {
        this.lastDamageCause = {
          cause: inst.includes("APFSDS")
            ? "tank-apfsds-pinned"
            : "tank-heat-vaporized",
        };
      } else if (inst.includes("cavalry")) {
        this.lastDamageCause = { cause: "royal-cavalry" };
      } else if (inst.startsWith("morga")) {
        this.lastDamageCause = { cause: "morga" };
      } else if (inst.startsWith("town-")) {
        this.lastDamageCause = { cause: "town-guard" };
      } else if (inst.startsWith("boss") || inst.startsWith("princess")) {
        this.lastDamageCause = { cause: "boss" };
      } else if (inst.startsWith("cb-elf-")) {
        this.lastDamageCause = {
          cause: "elf-crossborder",
          killer: this.lastDamageCause.killer,
        };
      } else if (inst || this.lastDamageCause.cause !== "elf-crossborder") {
        this.lastDamageCause = { cause: "generic" };
      }
    }
    const chaosExtraTaken =
      !fall && !isInTown(this.x)
        ? this.activeMutator.selfDamageTakenBonus + getActiveMutatorMods().extraDamageOnMiss
        : 0;
    const totalHurtAmount = amount + chaosExtraTaken;
    if (this.clock < this.labRt.immortalityUntil && this.hp - totalHurtAmount <= 0) {
      this.hp = 1;
      this.labRt.immortalityDebt += Math.max(1, totalHurtAmount);
      this.hurtAt = this.clock;
      this.invulnUntil = Math.max(this.invulnUntil, this.clock + 0.4);
      this.spawnFloatText("🧪 不死灵药锁血 (记账+1)!", this.x, this.y - 78, "#62f2b8");
      return;
    }
    this.hp = Math.max(0, this.hp - totalHurtAmount);
    if (this.hp <= 0 && !fall && this.clock < this.labRt.reviveArmedUntil) {
      this.labRt.reviveArmedUntil = -999;
      if ((save.chaos?.labInstability ?? 0) >= 85) {
        this.executeHeroDefeat(null, "lab-revive-denied");
        return;
      }
      this.hp = this.maxHp;
      this.energy = 100;
      const chRev = ensureChaosSave(save);
      chRev.labDebtCoins = (chRev.labDebtCoins ?? 0) + 45;
      sfx.play("boon");
      this.effects.burst(this.x, this.y - 30, this.clock, "awaken", reduced);
      toast("📜 实验型复活许可证生效！满血复活，并收到 45 珠币科研账单！");
      persist();
      render();
      return;
    }
    if (this.encounterMetrics) this.encounterMetrics.hits++;
    this.hitDirection = hit?.direction ?? direction;
    this.hurtAt = this.clock;
    this.effects.burst(this.x, this.y - 30, this.clock, "hurt", reduced);
    sfx.play("hurt");
    if (!reduced) {
      // Being hit stops the world for a beat, too.
      this.hitPause = Math.max(this.hitPause, 0.07);
      if (preferences.shake) this.cameras.main.shake(160, 0.007);
    }
    if (this.hp <= 0) {
      const lostPrincessBoonSeed = this.princess
        ? pendingPrincessBoonSeed
        : null;
      const inActiveFight = !!(
        this.arena ||
        this.lockedEncounter ||
        (isInTown(this.x) && this.town?.hasActiveCombat() && !this.town?.duelActive)
      );
      if (
        !fall &&
        canOfferDewLoan(
          this.chaosPm,
          inActiveFight,
          !!this.town?.isWestAssassinActive(),
        )
      ) {
        pendingLoanDeclineBoonSeed = lostPrincessBoonSeed;
        openDewLoanPopup(this.chaosPm);
        this.clearInput();
        render();
        return;
      }
      this.executeHeroDefeat(lostPrincessBoonSeed);
    } else if (fall) {
      this.lockedEncounter = undefined;
      this.doll.reset();
      this.art.actor.reset();
      this.vx = 0;
      this.x = this.safe.x;
      this.y = this.safe.y;
      this.airJumps = this.stats.maxAirJumps;
      this.jumpCuttable = false;
      this.onGround = false;
      this.groundIndex = -1;
      toast("晨风把你送回了安全的落脚处。");
    } else if (this.clock < this.drunkUntil) {
      this.spawnFloatText("🍺 微醺霸体!", this.x, this.y - 72, "#ffe07d");
      this.attackAt = -999;
    if (fall) {
      this.lastDamageCause = { cause: "hazard" };
    } else {
      const inst = hit?.instance ?? "";
      if (inst.startsWith("tank-boss-shell")) {
        this.lastDamageCause = {
          cause: inst.includes("APFSDS")
            ? "tank-apfsds-pinned"
            : "tank-heat-vaporized",
        };
      } else if (inst.includes("cavalry")) {
        this.lastDamageCause = { cause: "royal-cavalry" };
      } else if (inst.startsWith("morga")) {
        this.lastDamageCause = { cause: "morga" };
      } else if (inst.startsWith("town-")) {
        this.lastDamageCause = { cause: "town-guard" };
      } else if (inst.startsWith("boss") || inst.startsWith("princess")) {
        this.lastDamageCause = { cause: "boss" };
      } else if (inst.startsWith("cb-elf-")) {
        this.lastDamageCause = {
          cause: "elf-crossborder",
          killer: this.lastDamageCause.killer,
        };
      } else if (inst || this.lastDamageCause.cause !== "elf-crossborder") {
        this.lastDamageCause = { cause: "generic" };
      }
    }
    } else {
      const impact = hit ?? {
        kind: "ground",
        sourceX: this.x - direction,
        sourceY: this.y,
        direction: Math.sign(direction) || -this.facing,
        instance: `hit:${++this.hitSerial}`,
      };
      this.doll.start(impact);
      this.vx = this.doll.state.direction * this.doll.profile.horizontal;
      this.vy = -this.doll.profile.upward;
      this.onGround = false;
      this.groundIndex = -1;

      this.attackAt = -999;
    if (fall) {
      this.lastDamageCause = { cause: "hazard" };
    } else {
      const inst = hit?.instance ?? "";
      if (inst.startsWith("tank-boss-shell")) {
        this.lastDamageCause = {
          cause: inst.includes("APFSDS")
            ? "tank-apfsds-pinned"
            : "tank-heat-vaporized",
        };
      } else if (inst.includes("cavalry")) {
        this.lastDamageCause = { cause: "royal-cavalry" };
      } else if (inst.startsWith("morga")) {
        this.lastDamageCause = { cause: "morga" };
      } else if (inst.startsWith("town-")) {
        this.lastDamageCause = { cause: "town-guard" };
      } else if (inst.startsWith("boss") || inst.startsWith("princess")) {
        this.lastDamageCause = { cause: "boss" };
      } else if (inst.startsWith("cb-elf-")) {
        this.lastDamageCause = {
          cause: "elf-crossborder",
          killer: this.lastDamageCause.killer,
        };
      } else if (inst || this.lastDamageCause.cause !== "elf-crossborder") {
        this.lastDamageCause = { cause: "generic" };
      }
    }
      const accumulator = this.accumulator;
      this.clearInput();
      this.accumulator = accumulator;
    }
    this.vy = fall ? 0 : this.vy;
    this.lastGround = -999;
    persist();
  }
  draw(frameDt = 0) {
    const inOutDraw = isInOutland(this.x);
    const inTownDraw =
      !!this.town && (isInTown(this.x) || this.town.plane !== "exterior");
    const townCameraOpen =
      inTownDraw || (!!save.town?.gateOpened && this.x < 720);
    this.applyOutlandBounds();
    const cam = this.cameras.main;
    const vw = this.scale.width,
      vh = this.scale.height;
    const effectTime =
      mode === "end" && !reduced
        ? this.clock + Math.min(2.2, (performance.now() - this.endingAt) / 1000)
        : this.clock;
    const inCombat = !!(this.arena || this.lockedEncounter);
    const lookDown =
      this.onGround &&
      this.y <
        (inOutDraw
          ? outlandFloorAt(this.x, this.y)
          : inTownDraw
            ? TOWN_STREET_Y
            : GROUND_Y) -
          40 &&
      Math.abs(this.vx) < 25 &&
      this.downHoldAt >= 0 &&
      this.clock - this.downHoldAt > 0.22;
    const gazingElven =
      !inOutDraw &&
      !inTownDraw &&
      this.clock < this.elvenGazeUntil &&
      Math.abs(this.x - ELVEN_SKY_GATE.x) < 620;
    const inElvenSummit =
      !inOutDraw && !inTownDraw && isInElvenGateSummitZone(this.x, this.y);
    const encounter = this.lockedEncounter
      ? {
          ...encounterBounds(this.lockedEncounter),
          floor: this.lockedEncounter.y,
        }
      : undefined;
    const groundPlatform =
      this.onGround && this.groundIndex >= 0
        ? this.activePlatforms()[this.groundIndex]
        : undefined;
    const groundY = groundPlatform
      ? (groundPlatform.baseY ?? groundPlatform.y)
      : undefined;
    const townLimits = townCameraOpen
      ? this.town.getCameraLimits(!!save.town?.gateOpened)
      : null;
    const frame = this.framing.update(
      mode === "end"
        ? {
            x: this.x,
            y: this.y,
            vx: 0,
            vy: 0,
            onGround: this.onGround,
            clock: effectTime,
            dashAt: this.dashAt,
            attackAt: this.attackAt,
          }
        : {
            x: this.x,
            y: this.y,
            vx: this.vx,
            vy: this.vy,
            onGround: this.onGround,
            groundY,
            clock: this.clock,
            dashAt: this.dashAt,
            attackAt: this.attackAt,
            strikeAt: this.strikeAt,
            arena: this.arena,
            encounter,
            lookDown,
            lookUp: gazingElven ? 780 : inElvenSummit ? 78 : 0,
            minY:
              gazingElven || inElvenSummit
                ? -440
                : townCameraOpen
                  ? -220
                  : -120,
          },
      vw,
      vh,
      pixelRatio() * Math.max(0.65, Math.min(1.35, vh / pixelRatio() / 740)),
      inOutDraw
        ? OUTLAND_MAX_X
        : townLimits
          ? townLimits.worldWidth
          : WORLD_WIDTH,
      inOutDraw
        ? OUTLAND_B2_Y
        : townLimits
          ? townLimits.floorY
          : GROUND_Y,
      reduced,
      inOutDraw ? OUTLAND_ORIGIN_X : townLimits ? townLimits.minX : 0,
    );
    const jolt = (this.clock - this.punchAt) / 0.24;
    const zoom =
      frame.zoom *
      this.airshipZoom *
      (1 +
        (reduced || jolt < 0 || jolt >= 1
          ? 0
          : this.punchPower * (1 - jolt) ** 2));
    cam.setZoom(zoom);
    // Push in toward the hero rather than the corner of the view.
    const pull = 1 - frame.zoom / zoom;
    cam.scrollX = frame.x + (this.x - frame.x) * pull;
    cam.scrollY =
      frame.y +
      (this.y - 30 - frame.y) * pull -
      58 * Math.max(0, (1 - this.airshipZoom) / 0.14);
    const viewW = vw / cam.zoom;
    const bg = this.bg;
    bg.setPosition(cam.scrollX, cam.scrollY).setScale(1 / cam.zoom);
    bg.clear();
    this.updateAttention();
    const visualTheme = inOutDraw
      ? outlandVisualTheme(this.x, this.y)
      : worldXVisualTheme(this.x);
    const canopyWindDir =
      (this.windTurns["wind-glide-4"] ?? -1) > this.clock ? -1 : 1;
    if (!this.terrainPreviewMode) {
      this.support = groundPlatform
        ? {
            id: `${isInTown(this.x) ? (this.town?.plane ?? "town") : "world"}-${this.groundIndex}`,
            x: groundPlatform.x,
            y: groundPlatform.y,
            left: groundPlatform.x,
            right: groundPlatform.x + groundPlatform.w,
            slope: groundPlatform.slope,
            heightAt:
              groundPlatform.slope || groundPlatform.steps
                ? (wx: number) => samplePlatformHeight(groundPlatform, wx)
                : undefined,
          }
        : undefined;
    }
    this.art.draw(
      this,
      cam,
      this.region,
      vw,
      vh,
      reduced,
      mode === "title" || !this.started,
      !inTownDraw && quality !== "soft",
      inCombat,
      visualTheme,
      canopyWindDir,
      {
        elevatorActive: !!save.outlandSeal,
        bossPhase2: !!this.morga?.phase2,
      },
      {
        pulseAge: this.clock - this.elvenGatePulseAt,
        royalResonance:
          (save.bestiary["boss:elf-princess"] ?? 0) > 0 ||
          save.outlandSeal === true ||
          save.moonMirror === true,
      },
      {
        intelStance: save.town?.intelStance,
      },
    );
    if (!this.started || mode === "title") {
      this.town?.setVisible(false);
    } else {
      this.town?.setVisible(true);
      this.town?.step(
        Math.min(0.05, Math.max(0, frameDt)),
        effectTime,
        this.x,
        this.y,
        cam,
        vw,
        vh,
        save,
      );
    }
    this.effects.draw(effectTime, this, reduced);
    this.skillArt.draw(
      this.clock,
      this,
      this.skillPose,
      reduced,
      this.started && mode !== "title",
      this.training && this.x < 1100,
    );
    this.bosses.forEach((b, i) =>
      this.guardianArts[i]?.draw(
        b,
        this.clock,
        this.started && mode !== "title" && Math.abs(this.x - b.arena.x) < 1800,
        reduced,
        { id: "hero", x: this.x, y: this.y, threat: true },
      ),
    );
    if (this.princess && this.started && mode !== "title") {
      this.princessArt ??= new PrincessArt(this);
      this.princessArt.draw(
        this.princess,
        { id: "hero", x: this.x, y: this.y, threat: true },
        this.clock,
        reduced,
      );
    } else {
      this.princessArt?.hide();
    }
    if (this.morga && this.started && mode !== "title" && inOutDraw) {
      this.morgaArt ??= new MorgaArt(this);
      this.morgaArt.draw(
        this.morga,
        this.clock,
        this.y >= 1300 && Math.abs(this.x - this.morga.x) < 1800,
        reduced,
        viewW,
        { id: "hero", x: this.x, y: this.y, threat: true },
      );
    } else {
      this.morgaArt?.hide();
    }
    if (this.started && mode !== "title") {
      this.cavalryArt ??= new CavalryArt(this);
      this.cavalryArt.render(
        this.royalCavalry,
        this.clock,
        this.x,
        this.y,
        this.serenaGrudgeRt.phase,
      );
    }
    this.guideArt.draw(
      this.clock,
      cam,
      this,
      this.nextGuideStep,
      this.started &&
        mode !== "title" &&
        this.guideEnabled &&
        this.guideObjective.id !== "final-rest" &&
        !(
          this.label.visible &&
          Math.hypot(
            this.x - this.guideObjective.x,
            this.y - this.guideObjective.y,
          ) < 120
        ),
      reduced,
    );
    this.windArt.draw(
      this.clock,
      cam,
      this,
      reduced,
      this.started && mode !== "title",
      this.windTurns,
      inCombat,
    );
    this.creatures.draw(
      this.enemies.filter(
        (e) =>
          !e.secretServicePlane ||
          !this.town ||
          e.secretServicePlane === this.town.plane,
      ),
      this.clock,
      cam,
      reduced,
      this.started && mode !== "title",
      this.x,
      this.y,
    );
    const g = this.g;
    const cg = this.combatG;
    g.setVisible(this.started && mode !== "title");
    cg.setVisible(this.started && mode !== "title");
    if (!this.started || mode === "title") {
      cg.clear();
      this.texts.forEach((t) => t.setVisible(false));
      return;
    }
    this.usedTexts.clear();
    g.clear();
    cg.clear();
    const worldText = (
      text: string,
      x: number,
      y: number,
      size: number,
      color: number,
    ) => this.worldText(text, x, y, size, color);
    drawWorldInteractables(g, {
      camScrollX: cam.scrollX,
      viewW,
      clock: this.clock,
      reduced,
      x: this.x,
      y: this.y,
      training: this.training,
      save,
      gateOpen,
      lockedEncounter: this.lockedEncounter,
      bosses: this.bosses,
      bossCleared,
      beads: this.beads,
      collected: this.collected,
      springAt: this.springAt,
      brokenProps: this.brokenProps,
      worldText,
    });
    drawCombatHazards(cg, {
      clock: this.clock,
      reduced,
      x: this.x,
      y: this.y,
      dollRecoveryActive: !!(
        this.doll.state.active &&
        this.doll.state.recoverReady &&
        !this.doll.state.recovered
      ),
      venomPools: this.venomPools,
      thunderBolts: this.thunderBolts,
      lotusMines: this.lotusMines,
      knightSnares: this.knightSnares,
      elfHazards: this.elfHazards,
      witchHazards: this.witchHazards,
      frostPillars: this.frostPillars,
      chimeBells: this.chimeBells,
      chimeUpdrafts: this.chimeUpdrafts,
      chimePulses: this.chimePulses,
      chimeChordWarning: this.enemies.some(
        (e) =>
          e.hp > 0 &&
          isChimeSylph(e) &&
          e.phase === "windup" &&
          e.chimeSkill === "chord",
      ),
      prismMirrors: this.prismMirrors,
      prismBeams: this.prismBeams,
      prismPreviewBeams: this.enemies
        .filter(
          (e) =>
            e.hp > 0 &&
            isPrismWeaver(e) &&
            e.phase === "windup" &&
            e.prismSkill === "beam" &&
            e.bound <= this.clock,
        )
        .map((e): PrismPreviewBeam => {
          const sx = e.x + e.attackDir * 24;
          const sy = e.y - 34;
          const tx = e.prismTargetX ?? this.x;
          const ty = e.prismTargetY ?? this.y - 32;
          const active = this.prismMirrors.filter(
            (m) => m.sourceId === e.id && this.clock < m.expiresAt,
          );
          const res = computePrismBeamPath({ x: sx, y: sy }, active, {
            x: tx,
            y: ty,
          });
          return {
            points: res.points,
            progress: Math.max(0, Math.min(1, 1 - e.warn / PRISM_BEAM_WINDUP)),
            hitsWeaver: res.hitsWeaver,
            reflectedCount: res.reflectedCount,
          };
        }),
      groundWaves: this.groundWaves,
      projectiles: this.projectiles,
      drops: this.drops,
      worldText,
    });
    if (this.abyssPrisms.length > 0) {
      drawAbyssPrisms(cg, this.abyssPrisms, this.enemies, this.clock, reduced);
    }
    if (moonDeerStage && this.started && !inOutDraw) {
      this.moonDeerG ??= this.add.graphics().setDepth(6);
      this.moonDeerAir ??= this.add
        .graphics()
        .setDepth(6.4)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.moonDeerG.setVisible(true);
      this.moonDeerAir.setVisible(true);
      drawMoonDeerCutscene(
        this.moonDeerG,
        this.moonDeerAir,
        this.clock,
        reduced,
        moonDeerStage,
      );
    } else if (this.moonDeerG && this.moonDeerAir) {
      this.moonDeerG.clear().setVisible(false);
      this.moonDeerAir.clear().setVisible(false);
    }
    if (this.started) {
      this.herHighnessG ??= this.add.graphics().setDepth(6.6);
      this.herHighnessAir ??= this.add
        .graphics()
        .setDepth(6.8)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.herHighnessG.setVisible(true);
      this.herHighnessAir.setVisible(true);
      drawHerHighnessEffects(this.herHighnessG, this.herHighnessAir, {
        heroX: this.x,
        heroY: this.y,
        heroFacing: this.facing,
        clock: this.clock,
        reduced,
        trap: this.gardenTrapRt,
        etiquette: this.etiquetteRt,
        patrol: this.patrolRt,
      });
      this.bourneArt?.update({
        scene: this,
        inTown: isInTown(this.x),
        plane: this.town?.plane ?? "exterior",
        heroX: this.x,
        heroY: this.y,
        clock: this.clock,
        scibSuspicion: save.chaos?.scibSuspicion ?? 0,
        runtime: this.bourneRt,
      });
      this.labArt?.update({
        heroX: this.x,
        heroY: this.y,
        facing: this.facing,
        clock: this.clock,
        reduced,
        runtime: this.labRt,
        enemies: this.enemies,
      });
      this.tankBgG ??= this.add.graphics().setDepth(-1.1);
      this.tankG ??= this.add.graphics().setDepth(6.62);
      this.tankAirG ??= this.add
        .graphics()
        .setDepth(6.82)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tankBgG.clear().setVisible(inOutDraw);
      this.tankG.clear().setVisible(true);
      this.tankAirG.clear().setVisible(true);
      if (inOutDraw) {
        drawOutlandIndustrialScenery(
          this.tankBgG,
          this.tankAirG,
          cam.scrollX + vw * 0.5,
          this.clock,
          reduced,
        );
        for (const b of OUTLAND_FACTORY_BANNERS) {
          if (Math.abs(b.x - (cam.scrollX + vw * 0.5)) < 1400) {
            worldText(b.text, b.x - 140, b.y, 13, 0xffd35c);
          }
        }
        if (isArmorySlotEligible("tank") && this.tankBoss.phase !== "defeated") {
          drawMbtTank(this.tankG, this.tankAirG, {
            x: this.tankBoss.x,
            y: this.tankBoss.y,
            facing: this.tankBoss.facing,
            modules: this.tankBoss.modules,
            clock: this.clock,
            isBoss: true,
            reduced,
            aimLaserTo:
              this.tankBoss.phase === "aim-apfsds"
                ? { x: this.tankBoss.laserTargetX, y: this.tankBoss.laserTargetY }
                : null,
          });
          if (this.tankBoss.modules.hullHp > 0 && Math.abs(this.tankBoss.x - this.x) < 1200) {
            worldText(
              `MBT-99M 极渊主战坦克 · ${this.tankBoss.modules.hullHp}/${this.tankBoss.modules.hullMaxHp}`,
              this.tankBoss.x - 115,
              this.tankBoss.y - 118,
              13,
              0xff9ca8,
            );
          }
        }
      }
      if (this.tankRt.mounted || this.tankRt.modules.turretFly.active) {
        drawMbtTank(this.tankG, this.tankAirG, {
          x: this.x,
          y: this.y,
          facing: this.facing >= 0 ? 1 : -1,
          modules: this.tankRt.modules,
          clock: this.clock,
          isBoss: false,
          reduced,
          driftBoost: this.clock < this.labRt.causalBootsUntil,
          flyingMode: this.clock < this.tankGravityUntil,
        });
      }
      drawTankProjectilesAndFx(
        this.tankG,
        this.tankAirG,
        this.tankShells,
        this.tankFx,
        this.clock,
      );
      drawSerenaCanOpenerFx(
        this.tankG,
        this.tankAirG,
        this.tankRt.canOpener,
        this.clock,
      );
      this.inqG ??= this.add.graphics().setDepth(6.65);
      this.inqAirG ??= this.add
        .graphics()
        .setDepth(6.85)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.inqG.clear().setVisible(true);
      this.inqAirG.clear().setVisible(true);
      drawRoyalSquadron(
        this.inqG,
        this.inqAirG,
        this.inqRt.squadron,
        this.clock,
        reduced,
      );
      this.airshipG ??= this.add.graphics().setDepth(6.72);
      this.airshipGlowG ??= this.add
        .graphics()
        .setDepth(6.88)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.airshipG.clear().setVisible(this.airshipRt.active);
      this.airshipGlowG.clear().setVisible(this.airshipRt.active);
      if (this.airshipRt.active) {
        drawAirshipAndBarrage(this.airshipG, this.airshipGlowG, {
          rt: this.airshipRt,
          heroX: this.x,
          heroY: this.y,
          clock: this.clock,
          reduced,
        });
        drawAirforceTrooperBadges(this.airshipG, this.enemies, this.clock);
      }
      drawInquisitorBoss(
        this.inqG,
        this.inqAirG,
        this.inqRt.boss,
        this.clock,
        reduced,
      );
      this.mistG ??= this.add.graphics().setDepth(4.9);
      this.mistG.clear().setVisible(true);
      const snapNow = getWorldPulseSnapshot();
      this.nearbyGravestone = drawMistGravestones(
        this.mistG,
        snapNow.epitaphs,
        this.x,
        this.y,
        this.clock,
        isInTown(this.x),
        isInOutland(this.x),
        this.town?.plane ?? "exterior",
      );
      this.nearbyHotspot = drawDeathHotspotSigns(
        this.mistG,
        snapNow.cloudState?.hotspots ?? [],
        this.x,
        this.y,
        this.clock,
        isInTown(this.x),
        isInOutland(this.x),
        this.town?.plane ?? "exterior",
      );
      const nextStoneId = this.nearbyGravestone?.epitaph.id ?? null;
      const nextHsKey = this.nearbyHotspot
        ? `${this.nearbyHotspot.hotspot.zone}:${this.nearbyHotspot.hotspot.bucketX}:${this.nearbyHotspot.hotspot.count}`
        : null;
      if (
        nextStoneId !== this.prevNearbyGravestoneId ||
        nextHsKey !== this.prevNearbyHotspotKey
      ) {
        this.prevNearbyGravestoneId = nextStoneId;
        this.prevNearbyHotspotKey = nextHsKey;
        render();
      }
      this.ghostG ??= this.add.graphics().setDepth(5.6);
      this.ghostG.clear();
      if (
        this.prevGhostArena &&
        this.rivalGhost &&
        (preferences.ghostMode ?? "top") !== "off"
      ) {
        const gPose = sampleGhostPoseAt(
          this.rivalGhost,
          Math.max(0, Math.round((this.clock - this.ghostRec.startedClock) * 1000)),
        );
        if (gPose) {
          this.ghostG.setVisible(true);
          drawGhostPhantom(this.ghostG, gPose, this.clock, reduced);
        } else {
          this.ghostG.setVisible(false);
        }
      } else {
        this.ghostG.setVisible(false);
      }
      this.astralG ??= this.add.graphics().setDepth(5.55);
      this.astralG.clear();
      if (preferences.astralPresence !== false && this.started) {
        const peers = astralClient.getPeersSnapshot(Date.now());
        if (peers.length > 0) {
          this.astralG.setVisible(true);
          drawAstralPeers(this.astralG, peers, this.clock, reduced);
        } else {
          this.astralG.setVisible(false);
        }
      } else {
        this.astralG.setVisible(false);
      }
      this.xmasBgG ??= this.add.graphics().setDepth(3.85);
      this.xmasFgG ??= this.add.graphics().setDepth(6.9);
      this.xmasGlowG ??= this.add
        .graphics()
        .setDepth(6.94)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.xmasBgG.clear().setVisible(this.xmasRt.active);
      this.xmasFgG.clear().setVisible(this.xmasRt.active);
      this.xmasGlowG.clear().setVisible(this.xmasRt.active);
      if (this.xmasRt.active) {
        const xZone = isInTown(this.x)
          ? "town"
          : isInOutland(this.x)
            ? "outland"
            : "garden";
        drawChristmasTreesAndSnow(this.xmasBgG, this.xmasGlowG, {
          rt: this.xmasRt,
          camX: cam.scrollX,
          camY: cam.scrollY,
          viewW,
          viewH: vh / cam.zoom,
          zone: xZone,
          clock: this.clock,
          reduced,
        });
        drawSantaSleighAndGingerbread(this.xmasFgG, this.xmasGlowG, {
          rt: this.xmasRt,
          clock: this.clock,
          reduced,
        });
        const royalWearers: {
          x: number;
          y: number;
          facing: 1 | -1;
          scale?: number;
          headBones?: {
            head: { x: number; y: number } | null;
            crown: { x: number; y: number } | null;
          } | null;
        }[] = [];
        for (let bi = 0; bi < this.bosses.length; bi++) {
          const b = this.bosses[bi]!;
          if (b.hp > 0 && Math.abs(this.x - b.arena.x) < 1800) {
            const ga = this.guardianArts[bi]?.actor;
            royalWearers.push({
              x: b.x,
              y: b.y - 72,
              facing: this.x >= b.x ? 1 : -1,
              scale: 1.45,
              headBones: ga
                ? { head: ga.worldBone("head"), crown: ga.worldBone("crown") }
                : null,
            });
          }
        }
        if (this.princess && this.princess.hp > 0) {
          const pa = this.princessArt?.actor;
          royalWearers.push({
            x: this.princess.x,
            y: this.princess.y - this.princess.lift - 68,
            facing: this.x >= this.princess.x ? 1 : -1,
            scale: 1.15,
            headBones: pa
              ? { head: pa.worldBone("head"), crown: pa.worldBone("crown") }
              : null,
          });
        }
        if (this.morga && this.morga.hp > 0 && inOutDraw) {
          const ma = this.morgaArt?.actor;
          royalWearers.push({
            x: this.morga.x,
            y: this.morga.y - 144,
            facing: this.morga.facing >= 0 ? 1 : -1,
            scale: 1.55,
            headBones: ma
              ? { head: ma.worldBone("head"), crown: ma.worldBone("crown") }
              : null,
          });
        }
        if (this.inqRt.boss.active && this.inqRt.boss.hp > 0) {
          const inqBob = reduced ? 0 : Math.sin(this.clock * 3.4) * 2.5;
          royalWearers.push({
            x: this.inqRt.boss.x,
            y: this.inqRt.boss.y + inqBob - 92,
            facing: this.inqRt.boss.facing,
            scale: 1.05,
          });
        }
        const xTanks: {
          x: number;
          y: number;
          facing: 1 | -1;
          barrelAngle: number;
          turretDetached?: boolean;
          recoil?: number;
        }[] = [];
        if (this.tankRt.mounted) {
          xTanks.push({
            x: this.x,
            y: this.y,
            facing: this.facing >= 0 ? 1 : -1,
            barrelAngle: this.tankRt.modules.barrelAngle,
            turretDetached: this.clock < this.tankRt.modules.turretDetachedUntil,
            recoil: this.tankRt.modules.recoil,
          });
        }
        if (
          inOutDraw &&
          isArmorySlotEligible("tank") &&
          this.tankBoss.phase !== "defeated"
        ) {
          xTanks.push({
            x: this.tankBoss.x,
            y: this.tankBoss.y,
            facing: this.tankBoss.facing,
            barrelAngle: this.tankBoss.modules.barrelAngle,
            turretDetached:
              this.clock < this.tankBoss.modules.turretDetachedUntil,
            recoil: this.tankBoss.modules.recoil,
          });
        }
        drawChristmasCharacterOutfits(this.xmasFgG, this.xmasGlowG, {
          rt: this.xmasRt,
          heroX: this.x,
          heroY: this.y,
          heroFacing: this.facing >= 0 ? 1 : -1,
          heroTankMounted: this.tankRt.mounted,
          heroTankBarrelAngle: this.tankRt.modules.barrelAngle,
          heroHeadBones: {
            head: this.art.actor.worldBone("head"),
            crown: this.art.actor.worldBone("crown"),
          },
          heroTorso: this.art.actor.worldBone("torso"),
          enemies: this.enemies,
          enemyHeadBonesOf: (id) => this.creatures.getActorHeadBones(id),
          townUnits: this.town?.wanted.units ?? [],
          townUnitHeadBonesOf: (id) =>
            this.town?.getCombatantHeadBones(id) ?? null,
          royalWearers,
          tanks: xTanks,
          airship: this.airshipRt.active ? this.airshipRt : null,
          clock: this.clock,
        });
      }
    } else if (this.herHighnessG && this.herHighnessAir) {
      this.mistG?.clear().setVisible(false);
      this.nearbyGravestone = null;
      this.prevNearbyGravestoneId = null;
      this.nearbyHotspot = null;
      this.prevNearbyHotspotKey = null;
      this.tankBgG?.clear().setVisible(false);
      this.tankG?.clear().setVisible(false);
      this.tankAirG?.clear().setVisible(false);
      this.inqG?.clear().setVisible(false);
      this.xmasBgG?.clear().setVisible(false);
      this.xmasFgG?.clear().setVisible(false);
      this.xmasGlowG?.clear().setVisible(false);
      this.inqAirG?.clear().setVisible(false);
      this.herHighnessG.clear().setVisible(false);
      this.herHighnessAir.clear().setVisible(false);
      this.bourneArt?.update({
        scene: this,
        inTown: false,
        plane: "exterior",
        heroX: this.x,
        heroY: this.y,
        clock: this.clock,
        scibSuspicion: 0,
        runtime: this.bourneRt,
      });
      this.labArt?.update({
        heroX: this.x,
        heroY: this.y,
        facing: this.facing,
        clock: this.clock,
        reduced,
        runtime: this.labRt,
        enemies: this.enemies,
      });
    }
    if (this.terrainPreviewMode) {
      const tg = (this.terrainG ??= this.add.graphics().setDepth(4));
      tg.clear();
      tg.setVisible(true);
      const tm = this.terrainPreviewMode;
      if (tm === "steps") {
        tg.fillStyle(0x284e4a, 0.94);
        tg.lineStyle(2, 0x9bd4b5, 0.9);
        tg.fillRect(820, GROUND_Y - 14, 96, 18);
        tg.strokeRect(820, GROUND_Y - 14, 96, 18);
        tg.fillRect(868, GROUND_Y - 28, 84, 14);
        tg.strokeRect(868, GROUND_Y - 28, 84, 14);
      } else if (tm === "slope") {
        tg.fillStyle(0x284e4a, 0.94);
        tg.lineStyle(2, 0x9bd4b5, 0.9);
        const y0 = GROUND_Y + 28,
          y1 = GROUND_Y - 36;
        tg.beginPath();
        tg.moveTo(730, GROUND_Y + 4);
        tg.lineTo(730, y0);
        tg.lineTo(950, y1);
        tg.lineTo(950, GROUND_Y + 4);
        tg.closePath();
        tg.fillPath();
        tg.strokePath();
      } else if (tm === "edge") {
        tg.fillStyle(0x0f2426, 0.95);
        tg.fillRect(860, GROUND_Y - 2, 180, 90);
        tg.fillStyle(0x2d5852, 0.96);
        tg.lineStyle(2.2, 0xb8ebd0, 0.9);
        tg.fillRect(730, GROUND_Y - 18, 130, 22);
        tg.strokeRect(730, GROUND_Y - 18, 130, 22);
      } else if (tm === "wall") {
        tg.fillStyle(0x244744, 0.96);
        tg.lineStyle(2.2, 0xa8e0c2, 0.9);
        tg.fillRect(860, GROUND_Y - 220, 44, 220);
        tg.strokeRect(860, GROUND_Y - 220, 44, 220);
      }
    } else if (this.terrainG) {
      this.terrainG.clear().setVisible(false);
    }
    const nowReal = performance.now();
    this.floats = this.floats.filter((f) => {
      const age = (nowReal - f.born) / 850;
      if (age >= 1) {
        f.text.destroy();
        return false;
      }
      f.text.setPosition(f.x, f.y - age * 36);
      f.text.setAlpha(1 - age * age);
      return true;
    });
    this.texts.forEach((t, key) => t.setVisible(this.usedTexts.has(key)));
  }
  // Text is rendered through a tiny cached pool, so scene redraws do not allocate objects.
  texts = new Map<string, Phaser.GameObjects.Text>();
  worldText(text: string, x: number, y: number, size: number, color: number) {
    const key = `${text}-${x}-${y}`;
    this.usedTexts.add(key);
    if (!this.texts.has(key))
      this.texts.set(
        key,
        this.add
          .text(x, y, text, {
            fontFamily: "Georgia",
            fontSize: `${size}px`,
            color: `#${color.toString(16).padStart(6, "0")}`,
            stroke: "#0c2224",
            strokeThickness: 2,
            letterSpacing: 3,
          })
          .setResolution(pixelRatio())
          .setDepth(2),
      );
  }
}
export const game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: "game",
  backgroundColor: "#163c37",
  antialias: true,
  fps: { smoothStep: false },
  scale: {
    mode: Phaser.Scale.NONE,
    width: window.innerWidth * pixelRatio(),
    height: window.innerHeight * pixelRatio(),
    zoom: 1 / pixelRatio(),
  },
  scene: Journey,
  input: { keyboard: true },
  render: { pixelArt: false },
});
window.addEventListener("resize", () => {
  game.scale.setZoom(1 / pixelRatio());
  game.scale.resize(
    window.innerWidth * pixelRatio(),
    window.innerHeight * pixelRatio(),
  );
});

if (import.meta.env.DEV || import.meta.env.MODE === "verification")
  Object.defineProperty(window, "dewlight", {
    value: game,
    configurable: true,
  });
