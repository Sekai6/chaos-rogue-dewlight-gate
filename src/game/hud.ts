import { BGM_TRACKS, type BgmCue, type BgmTrackId } from "../bgm.ts";
import { resolveEdgeEndpointBase } from "./edge-config.ts";
import type { EdgeLockStatus } from "./edge-authority.ts";
import {
  BOONS,
  chaosActiveSynergies,
  pendingSynergyFor,
  type BoonDef,
  type BoonId,
} from "../boons.ts";
import type { DewGuardianOoc, Difficulty } from "../boss.ts";
import { serenaPortraitSvg } from "../content/moon-deer-cutscene.ts";
import type { DialogueChoice, DialogueMood } from "../dialogue.ts";
import type { ChaosPopupState } from "../chaos/pm-madness.ts";
import type { ChaosDeathScreenState } from "../chaos/overtier-chaos.ts";
import {
  CHAOS_V11_PATCH_HEADLINE,
  CHAOS_V11_TITLE,
  ROYAL_RESPECT_LAW,
  ROYAL_RESPECT_LAW_ARTICLE_4,
  type SerenaMoodTier,
} from "../chaos/her-highness.ts";
import {
  BOURNE_ACHIEVEMENTS,
  BOURNE_INTEL_CATALOG,
  BOURNE_POLYGRAPH_QUESTIONS,
  CHAOS_V12_PATCH_HEADLINE,
  CHAOS_V12_SUBTITLE,
  CHAOS_V12_TITLE,
  INTEL_QUALITY_META,
  TOWN_NPC_IDENTITY_META,
  computeNaturalIntelQuality,
  computeTripleTroubleSnapshot,
  effectiveIntelPrice,
  isIntelCommodityUnlocked,
  type BourneRuntime,
} from "../chaos/bourne-madness.ts";
import {
  CHAOS_V13_PATCH_HEADLINE,
  CHAOS_V13_SUBTITLE,
  CHAOS_V13_TITLE,
  computeLabOdds,
  getActiveRelicId,
  getEquippedRelics,
  INFERIOR_RELICS,
  isRelicUnlocked,
  LAB_ETHICS_DECLARATION,
  LAB_INSTITUTES,
  LAB_INTEL_CATALOG,
  LAB_SURVEY_NO_REFUND,
  LAB_SURVEY_TITLE,
  type InferiorRelicId,
  type LabRuntime,
} from "../chaos/experimental-malpractice.ts";
import {
  ARMORED_ACHIEVEMENTS,
  ARMORED_INTEL_CATALOG,
  CHAOS_V14_PATCH_HEADLINE,
  CHAOS_V14_SUBTITLE,
  CHAOS_V14_TITLE,
  countIntactEra,
  TANK_SHELL_SPECS,
  type PlayerTankRuntime,
  type TankBossRuntime,
} from "../chaos/armored-malpractice.ts";
import {
  buildIndictmentSnapshot,
  CHAOS_V15_PATCH_HEADLINE,
  CHAOS_V15_SUBTITLE,
  CHAOS_V15_TITLE,
  INQ_ACHIEVEMENTS,
  INQ_CHARGE_CATALOG,
  INQ_LEGAL_DISCLAIMER,
  JURISDICTION_DISPUTE_SCRIPT,
  SQUADRON_ROSTER,
  type InquisitionRuntime,
} from "../chaos/inquisition-madness.ts";
import {
  DEATH_CAUSE_LABELS,
  EPITAPH_ACTIONS,
  EPITAPH_SUBJECTS,
  EPITAPH_TEMPLATES,
  ensurePulseHandle,
  formatPresetEpitaph,
  getWorldPulseSnapshot,
  pickDefaultEpitaphForDeath,
  type WorldEpitaphRow,
  type WorldPulseRuntime,
} from "../chaos/world-pulse.ts";
import {
  TELEMETRY_BOSS_LABELS,
  TELEMETRY_ZONE_LABELS,
  UNIFIED_ACHIEVEMENT_CATALOG,
  ensurePlayerTelemetry,
  formatAchievementRarity,
  getAllUnlockedAchievementIds,
  type TelemetryBossKey,
  type TelemetryZoneKey,
} from "../chaos/telemetry.ts";
import {
  formatRegionLabel,
  resolveActiveDailyMutator,
  type CloudLiveOpsConfig,
  type DeathHotspotRow,
} from "../chaos/cloud-malpractice.ts";
import {
  FACTION_META,
  GHOST_ARENA_LABELS,
  buildCardSvgUrl,
  computeFactionModifiers,
  type CardTheme,
  type GhostArenaId,
} from "../chaos/phantom-chronicles.ts";
import {
  CALAMITY_TARGETS,
  beadPriceToStarbrand,
  buildFundNavMiniSvg,
  buildMiniSparklineSvg,
  computeBuyBeadsCost,
  computeMaxBuyStars,
  computeSellBeadsReceive,
  createEmptyExchangeSnapshot,
  getExchangeSnapshot,
  getIntelDynamicMultiplier,
  previewFundRedeem,
  type CalamityContractTarget,
  type CapitalFundId,
  type ExchangeSnapshot,
} from "../chaos/starbrand-exchange.ts";
import type { AstralFlashBanner } from "../chaos/astral-presence.ts";
import {
  assertChaosBrandIntegrity,
  buildChaosDisclaimerOverlayMarkup,
  CHAOS_BRAND_INTEGRITY_KEY,
  CHAOS_SHORT_BADGE,
  CHAOS_VISIBLE_CORNER_TEXT,
  OFFICIAL_REPO_URL,
} from "../chaos/disclaimer-watermark.ts";
import { sampleManifestPayload } from "./frame-parity.ts";
import { resolveFrameMetrics } from "./render-kernel.js";

const HUD_FRAME_SIG = "400d572f";
import { PRINCESS_ELEMENTS, type ElvenPrincessOoc } from "../princess.ts";
import { princessPortraitSvg } from "../princess-portrait.ts";
import type { CodexCategoryId, CodexEntry } from "../codex-data.ts";
import { renderCodexParodyShell } from "../codex-ui.ts";
import {
  BOSSES,
  BOSS_ORDER,
  gateOpenForSave,
  gateRequiredBoss,
  type BossId,
} from "../content/bosses.ts";
import { CREATURES, CREATURE_KINDS } from "../content/creatures.ts";
import { ELITES, ELITE_KINDS } from "../content/elites.ts";
import { SKILLS, type SkillId } from "../content/skills.ts";
import { GROUND_Y, ROOM_WIDTH, encounters, rooms, stones } from "../level.ts";
import {
  OUTLAND_ORIGIN_X,
  OUTLAND_WIDTH,
  isInOutland,
  outlandEncounters,
} from "../outland-level.ts";
import {
  TOWN_DISTRICTS,
  TOWN_MIN_X,
  isInTown,
  townDistrictAt,
} from "../town/level.ts";
import { hasSiviStarSignetParody, townChaosRepMeta } from "../town/reputation.ts";
import type {
  TownBountyDef,
  TownIntelDef,
  TownLootDef,
  TownShopId,
  TownShopItemDef,
} from "../town/economy.ts";
import {
  formatTime,
  names,
  stories,
  type EncounterGrade,
  type Save,
} from "../state.ts";
import {
  boonIconSvg,
  creatureIconSvg,
  musicBarsMarkup,
  titleCrestSvg,
} from "../ui-icons.ts";

export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export { gateOpenForSave, gateRequiredBoss };

/** Resolve human-readable continue location label across town, sanctuary rooms, and abyssal outland. */
export function chaosContinueLocationName(stored: Save): string {
  const posX =
    stored.position?.x ??
    (stored.checkpoint ? stones[stored.checkpoint - 1].x : 130);
  const posY = stored.position?.y ?? GROUND_Y;
  if (isInTown(posX)) {
    return `晨雾驿镇 · ${townDistrictAt(posX).name}`;
  }
  if (isInOutland(posX)) {
    return `极渊外域 · ${posY >= 1520 ? "极渊铸心殿" : "渊铁前哨"}`;
  }
  return rooms[Math.max(0, Math.min(5, Math.floor(posX / ROOM_WIDTH)))].name;
}

export function mapIllustration(index: number) {
  const region = Math.floor(index / 2);
  const motif =
    region === 0
      ? `<path d="M24 54Q40 27 30 8M30 27Q15 30 10 19M31 22Q46 20 53 6" fill="none" stroke="#83a68d" stroke-width="3"/><ellipse cx="19" cy="18" rx="14" ry="5" fill="#698f7f"/><ellipse cx="46" cy="8" rx="17" ry="6" fill="#8aaa8c"/><path d="M77 53V25Q93 1 109 25V53M83 52V28Q93 12 103 28V52" fill="none" stroke="#bfd0a4"/>`
      : region === 1
        ? `<path d="M22 54L33 7L48 31L41 54ZM64 54L74 22L89 3L99 54Z" fill="#7eb4ba" fill-opacity=".25" stroke="#acd3d0"/><path d="M33 7L34 54M74 22L86 54L89 3M18 34H52M63 37H102" fill="none" stroke="#d5e4d0" stroke-opacity=".5"/>`
        : `<path d="M16 58Q61 20 39 3M31 34Q63 39 100 6" fill="none" stroke="#7d9a78" stroke-width="5"/><path d="M55 30V48M77 20V43M96 10V32" fill="none" stroke="#d4d6ac"/><path d="M50 48L55 40L60 48ZM72 43L77 35L82 43ZM91 32L96 24L101 32Z" fill="#d4d6ac" fill-opacity=".5"/><ellipse cx="35" cy="16" rx="13" ry="5" fill="#8ba585" transform="rotate(-35 35 16)"/>`;
  return `<svg class="map-art" viewBox="0 0 130 65" aria-hidden="true"><path d="M2 55L16 48L42 52L60 46L86 51L113 45L128 53L115 63L72 58L31 64Z" fill="#789c87" fill-opacity=".16"/>${motif}<path d="M4 56Q65 49 126 54" fill="none" stroke="#b3c9a4" stroke-opacity=".5"/><circle cx="116" cy="9" r="3" fill="#e2d6a4"/></svg>`;
}

export function journeyMapParodyHtml(
  save: Pick<Save, "clearedBosses">,
  currentX: number,
  canWarp: boolean,
) {
  const current = Math.min(
    rooms.length - 1,
    Math.max(0, Math.floor(currentX / ROOM_WIDTH)),
  );
  const open = (room: number) => gateOpenForSave(save, room);
  return (
    '<div class="journey-map" aria-label="六座花园路线">' +
    rooms
      .map((r, i) => {
        const unlocked = i === 0 || open(i - 1);
        const warpable = canWarp && unlocked;
        return (
          '<div class="map-node ' +
          (i === current ? "current " : "") +
          (open(i) ? "visited " : "") +
          (warpable ? "warpable" : "") +
          '"' +
          (warpable ? ` data-warp="${i}" title="点击传送至 ${r.name}"` : "") +
          "><span>" +
          mapIllustration(i) +
          "</span><small>" +
          r.name +
          "</small><em>" +
          (BOSS_ORDER.filter((id) => BOSSES[id].room === i)
            .map((id) => (save.clearedBosses.includes(id) ? "●" : "○"))
            .join(" ") || "·") +
          (warpable ? " · 传送" : "") +
          "</em></div>"
        );
      })
      .join("") +
    "</div>"
  );
}

export function trialCardHtml(roomIndex: number, trials: readonly string[]) {
  const room = Math.min(rooms.length - 1, Math.max(0, roomIndex));
  return `<section class="trial-card"><div><small>可选 · 风之邀约</small><strong>${rooms[room].name}</strong></div><p>${trials.includes(`rise-${room}`) ? "✧" : "◇"} 借上升风登高一段　${trials.includes(`turn-${room}`) ? "✧" : "◇"} F 转动玻璃风花</p><small>${trials.includes(`seal-${room}`) ? "已获得风语玻璃签" : "完成两项，留下本庭的风语玻璃签。没有时限，可随时回来。"}</small></section>`;
}

export interface HudSkillSlotView {
  id: SkillId;
  key: string;
  name: string;
  actualCost: number;
  reason: string;
  again: boolean;
  cooldownPct: number;
}

export interface HudParodySnapshot {
  started: boolean;
  x: number;
  y?: number;
  region: number;
  townDistrict?: string;
  townPlane?: string;
  townWanted?: {
    level: 0 | 1 | 2 | 3 | 4 | 5;
    fineCost: number;
    sewerEscapePct: number;
    shopClosed: boolean;
  } | null;
  townDuel?: {
    name: string;
    hp: number;
    maxHp: number;
    stake: number;
  } | null;
  townStealth?: {
    suspicion: number;
    clerkState: string;
    scryProgress: number;
    scryBeamActive: boolean;
  } | null;
  townEtiquette?: {
    swordDrawn: boolean;
    portableAleFlask: number;
    pendingTemper: boolean;
    boonFuse: boolean;
    bellRepairPass: boolean;
  } | null;
  westAssassin?: {
    active: boolean;
    phase: string;
    slashIndex: number;
    total: number;
    parries: number;
    retreatLine: string;
    isFinalIncoming?: boolean;
  } | null;
  chaos?: {
    wheelchairActive: boolean;
    hotfix: {
      tag: string;
      title: string;
      detail: string;
      remainSec: number;
    } | null;
    loan: {
      active: boolean;
      remainingSec: number;
      defaulted: boolean;
    } | null;
    mutator?: {
      name: string;
      perk: string;
      curse: string;
    } | null;
    weaponEnhanceLevel?: number;
    weaponBrokenSmoke?: boolean;
    drunkActive?: boolean;
    frenzyActive?: boolean;
    lowHpBerserk?: boolean;
    hotfixImmune?: boolean;
    wantedDamageBonus?: number;
    serenaGrudgeActive?: boolean;
    serenaBanner?: string | null;
    fakeEndingText?: string | null;
    decreePopup?: {
      stamp: string;
      title: string;
      body: string;
    } | null;
    whiteoutAlpha?: number;
    deathScreen?: ChaosDeathScreenState | null;
    crossBorderWanted?: {
      level: 4 | 5;
      squadAlive: number;
      squadCap: number;
      serenaBroadcast: string;
      airship?: {
        active: boolean;
        phase: string;
        troopersAlive: number;
        waveSize: number;
        berserkLeftSec: number;
        friendlyFireHits: number;
        elfHits?: number;
        roofCollateral?: number;
        broadcast: string;
      } | null;
    } | null;
    christmas?: {
      active: boolean;
      bannerVisible: boolean;
      bannerTitle: string;
      bannerSubtitle: string;
      gingerbreadEaten: number;
      sleighPassCount: number;
      hasteLeftSec: number;
      nearbyTreeReady: boolean | null;
    } | null;
    v11?: {
      mood: {
        tier: SerenaMoodTier;
        label: string;
        detail: string;
        anger: number;
        traitor: boolean;
        lawEnacted: boolean;
      };
      gardenTrap?: {
        phase: string;
        progressPct: number;
        mashCount: number;
        mashTarget: number;
        parryReady: boolean;
        line: string | null;
      } | null;
      etiquette?: {
        phase: string;
        speakerLine: string;
        traitorMode: boolean;
        refusals: number;
        showLaw: boolean;
      } | null;
      patrol?: {
        phase: string;
        remainSec: number;
        line: string | null;
      } | null;
      tauntBubble?: string | null;
    } | null;
    v12?: {
      runtime: BourneRuntime;
      wantedLevel: number;
    } | null;
    v13?: {
      runtime: LabRuntime;
    } | null;
    v14?: {
      tankRt: PlayerTankRuntime;
      tankBoss: TankBossRuntime;
      unlocked: boolean;
      clock: number;
    } | null;
    v15?: {
      inqRt: InquisitionRuntime;
      clock: number;
    } | null;
    popup: ChaosPopupState | null;
  } | null;
  hp: number;
  maxHp: number;
  energy: number;
  clock: number;
  dashAt: number;
  healAt: number;
  healBlocked?: boolean;
  riposteUntil: number;
  dewShield: number;
  snared: boolean;
  snareRemaining: number;
  chilled: boolean;
  chillRemaining: number;
  dollActive: boolean;
  dollRecoverReady: boolean;
  killStreak: number;
  lastKillAt: number;
  pickupAt: number;
  pickupCount: number;
  roomBannerAt: number;
  roomBannerIndex: number;
  arena: boolean;
  inEncounter: boolean;
  arenaBoss?: DewGuardianOoc;
  bosses: readonly DewGuardianOoc[];
  bossTrailPct: (b: DewGuardianOoc) => number;
  princess?: ElvenPrincessOoc | null;
  princessTrailPct?: number;
  encounterStatus?: { wave: number; remaining: number } | null;
  encounterCleared: ReadonlySet<string>;
  guideEnabled: boolean;
  guideChangedAt: number;
  guideObjective: { id: string; room: number; title: string; detail: string };
  nextGuideStep: { action: string };
  lensObjective: string;
  training: boolean;
  totalBeads: number;
  stats: {
    dashCooldown: number;
    maxAirJumps: number;
    bindCost: number;
    streakDuration: number;
  };
  skillSlots: readonly HudSkillSlotView[];
}

export interface CinematicDialogView {
  speaker: string;
  title: string;
  mood: DialogueMood;
  text: string;
  fullyRevealed: boolean;
  choices?: readonly DialogueChoice[];
  showMirrorBanner: boolean;
  portraitSvg?: string;
  skipLabel?: string;
}

export interface TownPanelView {
  kind: "shop" | "bounties" | "intel" | "fence";
  title: string;
  subtitle: string;
  shopId?: TownShopId;
  buyer?: "blackmarket" | "manor" | "mage";
  coins: number;
  reputation: number;
  reputationTierLabel?: string;
  reputationTone?: "shadow" | "neutral" | "trusted" | "honored";
  items?: readonly (TownShopItemDef & {
    owned: boolean;
    affordable: boolean;
    effectivePrice?: number;
    priceNote?: string;
  })[];
  bounties?: readonly (TownBountyDef & {
    active: boolean;
    completed: boolean;
    ready: boolean;
  })[];
  intel?: readonly (TownIntelDef & { payout: number; repDelta: number })[];
  loot?: readonly (TownLootDef & { effectiveCoins: number })[];
}

export interface HudParodyRenderInput {
  mode: "title" | "play" | "pause" | "codex" | "end";
  tab: string;
  save: Save;
  stored: Save | null;
  storageOK: boolean;
  saveCorrupted?: boolean;
  selectedDifficulty: Difficulty;
  preferences: {
    shake: boolean;
    contrast: boolean;
    telemetry?: boolean;
    ghostMode?: "top" | "self" | "off";
    astralPresence?: boolean;
  };
  muted: boolean;
  volume: number;
  bgmVolume: number;
  quality: "soft" | "dream" | "webgpu";
  graphicsBusy: boolean;
  reduced: boolean;
  bgmCue: BgmCue;
  boonChoices: BoonDef[] | null;
  princessChoice?: {
    title: string;
    subtitle: string;
    dialogue: string;
    restored: boolean;
  } | null;
  cinematicDialog?: CinematicDialogView | null;
  townPanel?: TownPanelView | null;
  toastText: string;
  toastVisible: boolean;
  gradeBanner: {
    room: string;
    grade: EncounterGrade;
    isNewBest: boolean;
    detail: string;
    until: number;
  } | null;
  nowReal: number;
  chaosDisclaimerOpen?: boolean;
  chaosDisclaimerChecked?: boolean;
  worldPulse?: WorldPulseRuntime | null;
  nearbyGravestone?: { epitaph: WorldEpitaphRow } | null;
  nearbyHotspot?: { hotspot: DeathHotspotRow } | null;
  lateNightBanner?: { title: string; line: string } | null;
  liveOps?: CloudLiveOpsConfig | null;
  aiDeathVerdict?: { text: string; source: string } | null;
  aiTrialVerdict?: { text: string; source: string } | null;
  exchangeSnapshot?: ExchangeSnapshot | null;
  astralFlash?: AstralFlashBanner | null;
  astralPeerCount?: number;
  ghostRaceHud?: {
    arenaLabel: string;
    rivalHandle: string;
    deltaSec: number;
    icon: string;
    modeLabel: string;
  } | null;
  edgeStatus?: {
    status: EdgeLockStatus;
    error: string | null;
    retryAfterSec?: number;
  } | null;
  parityNotice?: string | null;
  scene?: HudParodySnapshot;
  codex?: {
    dataSource: Save;
    entries: CodexEntry[];
    state: {
      category: CodexCategoryId;
      selectedId: string;
      query: string;
      unlockedOnly: boolean;
      previewTrack: BgmTrackId | null;
      started: boolean;
    };
  };
}

/** Build the HUD & overlay markup from pure snapshot state, keeping DOM identity stable. */
export function buildChaosParodyHudMarkup(input: HudParodyRenderInput): {
  panel: string;
  markup: string;
} {
  const {
    mode,
    tab,
    save,
    stored,
    storageOK,
    boonChoices,
    princessChoice,
    scene,
  } = input;
  const chaosBrandStamp = assertChaosBrandIntegrity(CHAOS_BRAND_INTEGRITY_KEY);
  const cornerBadge = `<div class="chaos-corner-wm" data-chaos-brand="${chaosBrandStamp}" aria-hidden="true"><strong>CHAOS 恶搞衍生版</strong><span>${escapeHtml(CHAOS_VISIBLE_CORNER_TEXT.replace("CHAOS 恶搞衍生版 · ", ""))}</span></div>`;
  const hudMetrics = resolveFrameMetrics({
    manifest: sampleManifestPayload(),
    cornerMarkup: cornerBadge,
    cornerText: CHAOS_VISIBLE_CORNER_TEXT,
    brand: CHAOS_BRAND_INTEGRITY_KEY,
    badge: CHAOS_SHORT_BADGE,
    sig: HUD_FRAME_SIG,
  });
  const maxHp = Math.max(1, Math.round(((scene?.maxHp ?? 5) * hudMetrics.hudBasis) / 100));
  const hp = Math.min(maxHp, scene?.hp ?? maxHp);
  const exSnap =
    input.exchangeSnapshot ??
    getExchangeSnapshot() ??
    createEmptyExchangeSnapshot(ensurePulseHandle(save));
  const starBalance = exSnap.wallet.balance;
  const renderDynBadge = (intelId: string) => {
    const dq = getIntelDynamicMultiplier(exSnap, intelId);
    if (dq.status === "scarcity") {
      return ` <em class="town-tag market-up" title="${escapeHtml(dq.note)}">📈 稀缺 ×${dq.mult.toFixed(2)}</em>`;
    }
    if (dq.status === "oversupply") {
      return ` <em class="town-tag market-down" title="${escapeHtml(dq.note)}">📉 红海 ×${dq.mult.toFixed(2)}</em>`;
    }
    return "";
  };
  const scaleIntel = (intelId: string, amt: number) =>
    Math.max(1, Math.round(amt * getIntelDynamicMultiplier(exSnap, intelId).mult));
  const energy = Math.max(0, Math.min(100, ((scene?.energy ?? 100) * hudMetrics.hudBasis) / 100));
  const bossCleared = (id: BossId) => save.clearedBosses.includes(id);

  let panel = "";
  if (mode === "title") {
    const pulseSnap = getWorldPulseSnapshot();
    panel = `${titleCrestSvg()}<div class="eyebrow chaos-eyebrow">${escapeHtml(CHAOS_V15_TITLE)} · ${escapeHtml(CHAOS_V15_SUBTITLE)}</div><h1>晨露之门 · CHAOS v1.5</h1><div class="chaos-title-notice"><strong>⚠ 非正式恶搞衍生版 · 严重 OOC 警告</strong><span>不代表正式版剧情、人设与平衡</span><a href="${OFFICIAL_REPO_URL}" target="_blank" rel="noopener noreferrer">正式版仓库 ↗</a><button class="btn chaos-mini-btn" data-action="chaos-disclaimer" type="button">查看免责声明</button></div><div class="chaos-v11-patch-card"><b>⚖ v1.5 更新日志：</b><span>${escapeHtml(CHAOS_V15_PATCH_HEADLINE)}</span><div style="opacity:.78;font-size:11.5px;margin-top:3px">含 ${escapeHtml(CHAOS_V14_TITLE)}（${escapeHtml(CHAOS_V14_PATCH_HEADLINE)}） · ${escapeHtml(CHAOS_V13_TITLE)}（${escapeHtml(CHAOS_V13_PATCH_HEADLINE)}） · ${escapeHtml(CHAOS_V12_TITLE)}（${escapeHtml(CHAOS_V12_PATCH_HEADLINE)}） · ${escapeHtml(CHAOS_V11_TITLE)}（${escapeHtml(CHAOS_V11_PATCH_HEADLINE)}）</div></div><p class="chaos-title-ticker">「西维六骑附魔重骑兵团（连弹触发重大交通事故） · 殴打瓦伦丁 30 秒动员 · 大审判官六庭决斗与『异议成立！』 · 按 O 开《司法卷宗》 · 按 P 看《全服灾情日报》」</p><div class="chaos-pulse-title-bar" aria-live="polite"><span>🌐 全服灾情 · 累计阵亡 <b>${pulseSnap.summary.totalDeaths}</b> · 24h 塞蕾娜均怒 <b>${pulseSnap.summary.avgSerenaDispleasure}/100</b></span><small>${escapeHtml(pulseSnap.headline.title)}</small></div><p>六大灾难部门（策划/王室/情报/科研/军工/司法）现已全员发大病完毕！<br>在晨雾驿镇或执政官府邸殴打瓦伦丁体验 30 秒铁蹄破门，或按 O 打开《西维特别司法卷宗》直接应诉《王国公诉 · 第 0001 号》！</p><div class="actions"><button class="btn primary" data-action="new">开启大病旅程 →</button>${stored ? '<button class="btn" data-action="continue">继续大病旅程</button>' : ""}<button class="btn" data-action="codex">晨露博物志</button><button class="btn" data-action="help">操作说明</button></div>${stored ? `<p class="continue-summary">继续位置：${chaosContinueLocationName(stored)} · ${stored.clearedBosses?.length ?? 0}/4 守关者 · ${formatTime(stored.elapsed)}</p>` : input.saveCorrupted ? `<p class="smallwarn">检测到损坏的本地存档，未能自动读取；开启新旅程将创建新的进度。</p>` : ""}<div class="title-now-playing">${musicBarsMarkup()}<span>曲目 · ${BGM_TRACKS[input.bgmCue.track].title}</span></div><p class="smallwarn">独立大病分支存档（不污染本体）。请使用电脑键盘游玩，推荐窗口宽度 1024 像素以上。</p>`;
  }

  if (mode === "pause" && scene) {
    const unlockedSyn = chaosActiveSynergies(save.boons);
    const synergyBlock = unlockedSyn.length
      ? `<div class="synergies-block"><h4>已激活共鸣羁绊 (${unlockedSyn.length}/6)</h4><div class="cards">${unlockedSyn
          .map(
            (s) =>
              `<div class="card synergy-card" style="--accent:${s.accent}"><div class="eyebrow">SYNERGY · ${s.requires.map((r) => BOONS[r].name).join(" + ")}</div><strong>✦ ${s.name}</strong><p>${s.summary}</p></div>`,
          )
          .join("")}</div></div>`
      : "";
    const boonCards = save.boons
      .map((id) => BOONS[id])
      .filter(Boolean)
      .map(
        (b) =>
          `<div class="card boon-owned" style="--accent:${b.accent}"><div class="boon-owned-head"><span class="boon-mini-sigil">${boonIconSvg(b.id)}</span><div><div class="eyebrow">${b.tag}</div><strong>${b.name}</strong></div></div><p>${b.summary}</p></div>`,
      )
      .join("");
    const bestiaryContent = `<div class="bestiary-section"><h4>庭院敌影 (${CREATURE_KINDS.filter((k) => (save.bestiary[k] ?? 0) > 0).length}/6)</h4><div class="bestiary-grid">${CREATURE_KINDS.map(
      (k) => {
        const spec = CREATURES[k];
        const count = save.bestiary[k] ?? 0;
        return `<div class="bestiary-card ${count ? "" : "locked"}"><div class="boon-owned-head"><span class="boon-mini-sigil">${creatureIconSvg(k)}</span><div><div class="eyebrow">${spec.role} · ${spec.baseHp} HP</div><strong>${count ? spec.name : `${spec.name}（未击败）`}</strong></div><small class="kill-count">击破 ${count}</small></div><p class="weakness-pill">${count ? `克制：${spec.weakness}` : "首次击败该敌影后记录弱点档案"}</p></div>`;
      },
    ).join(
      "",
    )}</div><h4>精英词缀 (${ELITE_KINDS.filter((k) => (save.bestiary[`elite:${k}`] ?? 0) > 0).length}/${ELITE_KINDS.length}) &amp; 守关者 (${BOSS_ORDER.filter((id) => bossCleared(id) || (save.bestiary[`boss:${id}`] ?? 0) > 0).length}/4)</h4><div class="bestiary-grid">${ELITE_KINDS.map(
      (k) => {
        const el = ELITES[k];
        const count = save.bestiary[`elite:${k}`] ?? 0;
        return `<div class="bestiary-card ${count ? "" : "locked"}"><div class="eyebrow">ELITE · 击破 ${count}</div><strong>${el.name}</strong><p>${el.summary}</p><p class="weakness-pill">${count ? `对策：${el.weakness}` : "击败对应精英后记录对策"}</p></div>`;
      },
    ).join("")}${BOSS_ORDER.map((id, i) => {
      const p = BOSSES[id];
      const count = save.bestiary[`boss:${id}`] ?? (bossCleared(id) ? 1 : 0);
      return `<div class="bestiary-card ${count ? "" : "locked"}"><div class="eyebrow">ACT 0${i + 1} BOSS · 击败 ${count}</div><strong>${p.name}</strong><p>${count ? `${p.normalHp}/${p.challengeHp} HP · 招架冲锋或反弹晶刃可打出失衡，T 键束缚撕开防御。` : "击败该幕守关者后解锁档案与重战。"}</p></div>`;
    }).join("")}</div></div>`;
    const roomIdx = Math.min(
      rooms.length - 1,
      Math.floor(scene.x / ROOM_WIDTH),
    );
    const canWarp = scene.started && !scene.arena && !scene.inEncounter;
    const content =
      tab === "旅程"
        ? `<div class="current-quest"><small>当前目标</small><h3>${escapeHtml(scene.guideObjective.title)}</h3><p>${escapeHtml(scene.guideObjective.detail)} · ${escapeHtml(scene.nextGuideStep.action)}</p><small>光箭头指向下一处落脚点；H 可显示或收起。点击路线图中已解锁的花园可快速传送，或随时重战已击败的守关者。</small></div>${journeyMapParodyHtml(save, scene.x, canWarp)}${trialCardHtml(roomIdx, save.trials)}<p>主线不再要求点灯或唤醒石碑：击败每一幕的守关者，下一道门才会打开。石碑负责存档与满状态休整，点亮棱镜可回血并永久加速光能恢复；集齐 3 枚风语玻璃签、选取「晨露生机」祝福，或取得「极渊锻印」「西维北境星徽」均可提升生命上限。</p><div class="cards">${BOSS_ORDER.map((id, i) => `<div class="card"><div class="eyebrow">ACT 0${i + 1} / ${bossCleared(id) ? "CLEARED" : "WAITING"}</div><h3>${BOSSES[id].name}</h3><p>${["露水门廊 · 第一幕", "碎镜长桥 · 第二幕", "风铃树冠 · 第三幕", "彼此生长的花庭 · 终幕"][i]}</p><strong>${bossCleared(id) ? "✧ 已击败" : "◇ 守关中"}</strong>${bossCleared(id) ? `<button class="btn rematch-btn" data-rematch="${id}">再次挑战</button>` : ""}</div>`).join("")}</div><p>旅程时间 ${formatTime(save.elapsed)} · 守关者 ${save.clearedBosses.length}/4 · 祝福 ${save.boons.length}/16 · 羁绊 ${unlockedSyn.length}/6</p>`
        : tab === "图鉴"
          ? bestiaryContent
          : tab === "日志"
            ? `<ul class="logs">${save.logs.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul>`
            : tab === "背包"
              ? `${synergyBlock}<div class="cards"><div class="card"><strong>◈ ${save.beads.length} 玻璃珠</strong><p>清晨留下的碎光。每 20 颗永久提升 5% 光能恢复。</p></div><div class="card"><strong>✧ ${save.trials.filter((t) => t.startsWith("seal-")).length} / 6 风语玻璃签</strong><p>集齐 3 枚风语签额外提升 1 点生命上限，并加速滑翔。</p></div><div class="card"><strong>✦ ${save.lenses.length} / 24 棱镜</strong><p>每点亮一盏棱镜回复生命并永久提升 2% 光能恢复。</p></div>${boonCards}${save.stones.map((i) => `<div class="card"><strong>${names[i]}印记</strong><p>${stories[i]}</p></div>`).join("")}</div>`
              : `<p>A / D 或 ← / →：移动（按住 C 慢行）　　空格：跳跃 / 空中二段跳（激活「青空舞者」可三段跳）　　S / ↓ + 空格：穿下平台<br>风场与机关：踩踏「弹跳露苞」可高跃；击碎庭院「爆裂露晶」引爆范围破甲波；借上升风登高，F 反转横风 8 秒<br>左键：攻击（三段重斩与空中剑舞破甲）　　Shift：冲刺（冷却 ${scene.stats.dashCooldown.toFixed(2)} 秒）<br>右键：招架（反弹敌方刺棘晶针与守卫晶刃，并获得反击势能；弹反突刺直接打出失衡）<br>V：凝露回春（45 光能回复 1 点生命）　　T：藤蔓束缚（${scene.stats.bindCost} 光能，可破镜盾并净化周围毒池）　　F：交互<br>Tab：旅程 / 图鉴页（支持花园传送与 Boss 重战）　　Esc：暂停 / 返回　　H：显示 / 收起引导</p><p>肃清庭院遭遇战与击败守关者触发「晨露祝福 · 三选一」，可按 1 / 2 / 3 快速选取；集齐特定双祝福自动觉醒共鸣羁绊。坠落返回安全地面，倒下返回石碑，不丢失玻璃珠、祝福与图鉴。</p>`;
    panel = `<div class="eyebrow">CHAOS EDITION · 恶搞衍生版（非正式本体 · 含 OOC 魔改）</div><h2>暂停 · 旅程手记 <span class="chaos-version-pill">⚠ ${CHAOS_SHORT_BADGE}</span></h2><div class="chaos-panel-ribbon">⚠ 当前为 <strong>CHAOS 恶搞衍生版</strong> · 数值/图鉴/日志均含魔改整活，不代表《晨露之门》正式本体 · <a href="${OFFICIAL_REPO_URL}" target="_blank" rel="noopener noreferrer">前往正式版 ↗</a></div><div class="tabs">${["旅程", "图鉴", "日志", "背包", "操作"].map((t) => `<button class="btn ${tab === t ? "active" : ""}" data-tab="${t}">${t}</button>`).join("")}</div><div class="page-content">${content}</div><div class="actions"><button class="btn primary" data-action="${scene.started ? "resume" : "title"}">${scene.started ? "继续探索 →" : "返回标题"}</button><button class="btn" data-action="codex">晨露博物志 (B)</button>${scene.started ? '<button class="btn" data-action="checkpoint" title="保留所有收集和任务进度">回到检查点</button>' : ""}<button class="btn" data-action="restart">重新开始</button><button class="btn" data-action="title">回到标题</button></div>`;
  }

  if (mode === "end" && scene) {
    panel = `<div class="eyebrow">THE MORNING REMEMBERS · CHAOS 恶搞衍生版</div><h1>清晨，为你醒来 <span class="chaos-version-pill">⚠ CHAOS EDITION · OOC</span></h1><p>四道守关的阴影已经安息——但请记住，本分支全程属于策划发大病魔改版本，并不代表正式本体设定。<br>谢谢你，竟然顶着高利贷与热修走完了这趟发疯之旅！</p><div class="cards"><div class="card"><strong>${save.clearedBosses.length} / 4</strong><p>守关者已全部击败</p></div><div class="card"><strong>${save.beads.length} / ${scene.totalBeads}</strong><p>收集的玻璃珠（含敌人与精英掉落）</p></div><div class="card"><strong>${formatTime(save.elapsed)}</strong><p>与你一起走过的时间</p></div></div><div class="actions"><button class="btn primary" data-action="resume">继续漫步 →</button><a class="btn chaos-official-link" href="${OFFICIAL_REPO_URL}" target="_blank" rel="noopener noreferrer">前往正式版仓库 ↗</a><button class="btn" data-action="restart">再走一次</button></div>`;
  }

  if (mode === "play" && boonChoices) {
    panel = `<div class="eyebrow">DEWLIGHT BLESSING · CHAOS 恶搞版 · 选择一份构筑</div><h2>晨露祝福 · 三选一</h2><p>庭院回响着你的剑锋。任选一项祝福融入本次旅程（按 1 / 2 / 3 或点击选择）。</p><div class="boon-cards" data-ids="${boonChoices.map((b) => b.id).join(",")}">${boonChoices
      .map((b, idx) => {
        const syn = pendingSynergyFor(save.boons, b.id);
        return `<button class="boon-card" data-boon="${b.id}" style="--accent:${b.accent};--i:${idx}"><div class="boon-head"><span class="boon-sigil-wrap">${boonIconSvg(b.id)}</span><span class="boon-tag">${b.tag}</span><kbd>${idx + 1}</kbd></div><strong>${b.name}</strong><p>${b.summary}</p>${syn ? `<div class="synergy-hint">✦ 可激活羁绊：${syn.name} · ${syn.summary}</div>` : ""}<span class="boon-pick">点击或按 ${idx + 1} 融入祝福 →</span></button>`;
      })
      .join("")}</div>`;
  } else if (mode === "play" && princessChoice) {
    panel = `<div class="princess-dialog-layout"><div class="princess-portrait-frame">${princessPortraitSvg()}</div><div class="princess-dialog-main"><div class="eyebrow">ELVEN SOVEREIGN · ⚠ CHAOS OOC 魔改降临</div><h2>${escapeHtml(princessChoice.title)}</h2><div class="princess-restore-pill">✦ ${princessChoice.restored ? "王女降临前已为你回满生命与光能，并净化所有减速与束缚" : "晨星之誓 · 决斗公平展开"}</div><p class="princess-quote">${escapeHtml(princessChoice.dialogue)}</p><div class="princess-choices" data-princess-dialog="1"><button class="boon-card princess-card apologize" data-princess-choice="apologize"><div class="boon-head"><span class="boon-tag">选择 1 · 体面退避</span><kbd>1</kbd></div><strong>诚恳道歉 · 敛剑退避</strong><p>向晨星王女致意收剑。她将冷哼离去，保留战利与晨露祝福三选一。</p><span class="boon-pick">点击或按 1 退避 →</span></button><button class="boon-card princess-card provoke" data-princess-choice="provoke"><div class="boon-head"><span class="boon-tag">选择 2 · 真之试炼</span><kbd>2</kbd></div><strong>挑衅开战 · 迎战王女</strong><p>警告：力速双 A · 共享双槽双重咏唱 · 高阶控制与晨星裁决，极其棘手！</p><span class="boon-pick">点击或按 2 迎战王女 →</span></button></div></div></div>`;
  }

  const dashCd = scene ? scene.stats.dashCooldown : 0.7;
  const dashReady = scene
    ? Math.min(1, (scene.clock - scene.dashAt) / dashCd)
    : 1;
  const bannerRoom = rooms[scene?.roomBannerIndex ?? 0];
  const outlandBannerMeta =
    scene?.roomBannerIndex === 6
      ? {
          eyebrow: "ABYSSAL OUTPOST",
          name: "渊铁前哨",
          region: "极渊外域 · 地下一层",
        }
      : scene?.roomBannerIndex === 7
        ? {
            eyebrow: "ABYSSAL FOUNDRY",
            name: "极渊铸心殿",
            region: "极渊外域 · 地下二层",
          }
        : null;
  const showRoomBanner = !!(
    scene?.started &&
    mode === "play" &&
    !boonChoices &&
    !princessChoice &&
    !scene.arena &&
    !scene.inEncounter &&
    (outlandBannerMeta || bannerRoom) &&
    scene.clock - scene.roomBannerAt < 3.2
  );
  const roomBanner =
    showRoomBanner && scene
      ? outlandBannerMeta
        ? `<div class="room-banner" aria-live="polite"><small>${outlandBannerMeta.eyebrow}</small><strong>${outlandBannerMeta.name}</strong><span>${outlandBannerMeta.region}</span></div>`
        : `<div class="room-banner" aria-live="polite"><small>${["FIRST GARDEN", "SECOND GARDEN", "GLASS TERRACE", "CONSERVATORY", "BELL CANOPY", "FINAL BLOOM"][scene.roomBannerIndex] ?? "GARDEN"}</small><strong>${bannerRoom.name}</strong><span>${["晨露庭院", "玻璃阶地", "藤冠高台"][bannerRoom.region] ?? ""}</span></div>`
      : "";
  const activeArenaBoss = scene?.arenaBoss;
  const activePrincess =
    scene?.princess && scene.princess.phase !== "dialog"
      ? scene.princess
      : null;
  const isTownHere = !!scene?.started && isInTown(scene.x);
  const tw = isTownHere && mode === "play" ? scene?.townWanted : null;
  const wa = isTownHere && mode === "play" ? scene?.westAssassin : null;
  const td = isTownHere && mode === "play" ? scene?.townDuel : null;
  const ts = isTownHere && mode === "play" ? scene?.townStealth : null;
  const te = scene?.started && mode === "play" ? scene?.townEtiquette : null;
  const guide = scene?.guideObjective;
  const guidance =
    guide &&
    scene.started &&
    mode === "play" &&
    !boonChoices &&
    !princessChoice &&
    !showRoomBanner &&
    scene.guideEnabled &&
    save.clearedBosses.length < 4 &&
    !scene.arena &&
    !scene.inEncounter &&
    !(isTownHere && ((tw && tw.level > 0) || !!td || !!wa))
      ? `<aside class="quest-banner ${scene.clock - scene.guideChangedAt < 6 ? "unfurled" : "settled"}" aria-label="当前旅程目标"><div class="quest-wings" aria-hidden="true"><svg viewBox="0 0 300 36"><g fill="none" stroke="#dcd7ae" stroke-width=".8" opacity=".7"><path d="M20 26Q82 33 136 17M280 26Q218 33 164 17M40 27Q44 13 59 20Q49 29 40 27M70 26Q76 10 88 17Q82 27 70 26M101 22Q109 8 119 14Q114 22 101 22M260 27Q256 13 241 20Q251 29 260 27M230 26Q224 10 212 17Q218 27 230 26M199 22Q191 8 181 14Q186 22 199 22"/></g><path d="M150 4L159 16L150 29L141 16Z" fill="#bfe6d52e" stroke="#e8dfb6" stroke-width=".9"/><path d="M150 4V29M141 16H159" stroke="#d1ead4" stroke-width=".6" opacity=".7"/><circle cx="130" cy="19" r="1.5" fill="#ded9ab"/><circle cx="170" cy="19" r="1.5" fill="#ded9ab"/></svg></div><small>循光而行 · ${escapeHtml(guide.room === 6 ? "极渊外域" : (rooms[guide.room]?.name ?? "晨雾驿镇"))}</small><strong>${escapeHtml(guide.title)}</strong><div class="quest-detail">${escapeHtml(guide.detail)}</div><div class="quest-pips" aria-label="守关进度">${BOSS_ORDER.map((id) => `<i class="${bossCleared(id) ? "lit" : ""}"></i>`).join("")}<span>Tab 查看守关 · H 收起</span></div></aside>`
      : "";
  const xmas =
    scene?.started && mode === "play" ? scene.chaos?.christmas ?? null : null;
  const chaosXmasBadge =
    xmas?.active
      ? `<span class="relic-badge chaos-xmas-badge${xmas.hasteLeftSec > 0 ? " is-haste" : ""}" title="圣诞奇迹生效中（${xmas.hasteLeftSec > 0 ? `糖霜加速 ${xmas.hasteLeftSec.toFixed(1)}s` : `雪橇掠过 ${xmas.sleighPassCount} 次`}）">🎄 姜饼×${xmas.gingerbreadEaten}${xmas.hasteLeftSec > 0 ? ` · ⚡${xmas.hasteLeftSec.toFixed(0)}s` : ""}</span>`
      : "";
  const chaosXmasBanner =
    xmas?.active && xmas.bannerVisible
      ? `<aside class="chaos-xmas-banner" role="status" aria-live="polite"><strong>${escapeHtml(xmas.bannerTitle)}</strong><span>${escapeHtml(xmas.bannerSubtitle)}</span><small>🍪 已收集姜饼 ×${xmas.gingerbreadEaten}</small></aside>`
      : "";
  const chaosXmasTreeHint =
    xmas?.active && xmas.nearbyTreeReady !== null
      ? `<div class="chaos-xmas-tree-hint" role="status">${xmas.nearbyTreeReady ? "🎄 按 <kbd>F</kbd> 摇晃圣诞树抖落姜饼与星火！" : "🎄 圣诞树正在重新挂果子，请稍候…"}</div>`
      : "";
  const cbWanted =
    scene?.started && mode === "play" ? scene.chaos?.crossBorderWanted ?? null : null;
  const townCombatHud = wa
    ? `<aside class="town-assassin-hud ${wa.phase}" aria-label="雾隙无影客突袭"><div class="town-assassin-head"><strong>？？？ · 雾隙无影客</strong><span>${wa.phase === "intro" ? "杀意骤临 · 谨防快慢刀与虚晃假闪！" : wa.phase === "retreat" ? escapeHtml(wa.retreatLine || "暗契封刃 · 遁入浓雾") : wa.isFinalIncoming ? `终末绝命慢刀蓄力中 · 第 ${wa.total} 刀切忌提前出手！（已格挡 ${wa.parries}）` : `${wa.total >= 30 ? "策划加更三十连" : "快慢变拍二十连"} · 连斩 ${wa.slashIndex}/${wa.total} · 已格挡 ${wa.parries}`}</span></div><div class="boss-hp town-assassin-hp"><i style="width:${Math.max(0, Math.min(100, (wa.slashIndex / Math.max(1, wa.total)) * 100))}%"></i></div></aside>`
    : td
      ? `<aside class="town-duel-hud" aria-label="望风崖切磋"><div class="town-duel-head"><strong>⚔ ${escapeHtml(td.name)}</strong><span>望风崖切磋赌斗 · 彩头 ${td.stake} 珠币 · ${td.hp}/${td.maxHp}</span></div><div class="boss-hp town-duel-hp"><i style="width:${Math.max(0, Math.min(100, (td.hp / Math.max(1, td.maxHp)) * 100))}%"></i></div></aside>`
    : cbWanted
      ? (() => {
          const air = cbWanted.airship?.active ? cbWanted.airship : null;
          const isRage = air?.phase === "berserk-barrage";
          const titleText = air
            ? cbWanted.level >= 5
              ? "★★★★★ 海陆空跨国混战！星露领浮空艇 × 精灵跨界灭口！"
              : "★★★★☆ 西维星露领空军 · 浮空艇空突介入！"
            : cbWanted.level >= 5
              ? "★★★★★ 精灵王庭灭口令 · 两小队跨界追杀！"
              : "★★★★☆ 精灵军团四人组 · 宣布跨界执法！";
          const elfHits = air?.elfHits ?? 0;
          const roofCollateral = air?.roofCollateral ?? 0;
          const detailText = air
            ? cbWanted.level >= 5
              ? `${isRage ? `🔥 舰炮齐射洗地 ${air.berserkLeftSec.toFixed(1)}s` : `🛸 空突 ${air.troopersAlive}/${air.waveSize}`} · 精灵 ${cbWanted.squadAlive}/${cbWanted.squadCap} · 误伤友军 ${air.friendlyFireHits} · 误炸精灵 ${elfHits}`
              : isRage
                ? `🔥 舰长杀红眼！多联魔力炮地毯洗地 ${air.berserkLeftSec.toFixed(1)}s · 误伤友军 ${air.friendlyFireHits} · 毁屋 ${roofCollateral}`
                : `🛸 高空巨舰锁定 · 存活空突 ${air.troopersAlive}/${air.waveSize}（全灭激怒洗地）`
            : `现存执法精灵 ${cbWanted.squadAlive}/${cbWanted.squadCap} · 关门/暗渠均失效 · 主角死亡才销案`;
          const radioLine =
            air && air.broadcast ? air.broadcast : cbWanted.serenaBroadcast;
          return `<aside class="town-wanted-hud cross-border${air ? " has-airship" : ""}${isRage ? " is-airship-rage" : ""} level-${cbWanted.level}" aria-label="${air ? "星露领浮空艇空军通缉状态" : "精灵跨界通缉状态"}"><div class="town-wanted-stars">${"★".repeat(cbWanted.level)}${"☆".repeat(Math.max(0, 5 - cbWanted.level))}</div><div class="town-wanted-meta"><strong>${titleText}</strong><span>${detailText}</span><small class="crossborder-serena-line">${escapeHtml(radioLine)}</small></div></aside>`;
        })()
    : tw && tw.level > 0
      ? `<aside class="town-wanted-hud level-${tw.level}" aria-label="晨雾驿镇通缉状态"><div class="town-wanted-stars">${"★".repeat(tw.level)}${"☆".repeat(Math.max(0, 3 - tw.level))}</div><div class="town-wanted-meta"><strong>${tw.level === 1 ? "哨所戒备 · 勿再挥剑" : tw.level === 2 ? "全镇封街 · 屋顶弓手出动" : "三星重缉 · 勇者队长率队迎击"}</strong><span>${tw.sewerEscapePct > 0 ? `暗渠潜遁消星中 ${Math.round(tw.sewerEscapePct)}%` : tw.level === 1 ? "向附近卫兵按 F 或右侧按钮交涉消星" : "退回 x=0 铁门 / 潜入暗渠 5 秒 / 击退罗兰"}</span></div>${tw.level === 1 ? `<button class="town-fine-btn" data-town-pay-fine="1" type="button">${tw.fineCost === 0 ? "星徽免罚消星" : `交涉赔款 · ${tw.fineCost} 珠币`}</button>` : ""}</aside>`
      : ts?.scryBeamActive
        ? `<aside class="town-scry-bar" aria-label="月镜扇形光束刺探"><strong>☽ 月镜扇形映照中</strong><div class="boss-hp"><i style="width:${ts.scryProgress}%"></i></div><span>${save.moonMirror ? `${ts.scryProgress}% · 持续按住 S/F 捕获秘报` : "未持月之镜 · 暂只可感知轮廓"}</span></aside>`
        : ts && (scene?.townPlane === "manor" || ts.suspicion > 1)
          ? `<aside class="town-suspicion-hud" aria-label="府邸金色疑心条"><div class="town-susp-head"><strong>◈ 府邸金色疑心值</strong><span>书记官：${ts.clerkState === "dozing" ? "打盹中 Zzz" : ts.clerkState === "bound" ? "已被藤蔓隔窗束缚" : ts.clerkState === "lured" ? "已引出观钟" : "清醒巡视中"} · ${ts.suspicion}%</span></div><div class="town-susp-fill"><i style="width:${ts.suspicion}%"></i></div></aside>`
          : "";
  const bossHud =
    scene?.started && mode === "play" && activeArenaBoss
      ? (() => {
          const group = scene.bosses.filter(
            (b) => b.bossId === activeArenaBoss.bossId,
          );
          return `<aside class="boss-hud" aria-label="守关者状态"><div class="boss-bars">${group
            .map((b, idx) => {
              const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
              const trailPct = scene.bossTrailPct(b);
              const label =
                group.length > 1
                  ? `${b.name} · ${idx === 0 ? "左影" : "右影"}`
                  : b.name;
              const shields =
                b.shield && b.shield > 0
                  ? `<span class="boss-shields">${"◈".repeat(b.shield)} 镜盾（招架晶刃 / T破盾）</span>`
                  : "";
              return `<div class="boss-bar ${b.enraged ? "enraged" : ""} ${b.hp <= 0 ? "down" : ""}"><div class="boss-meta"><strong>${label}${b.enraged ? '<em class="rage-tag">狂怒</em>' : ""}</strong>${shields}<span>${b.hp} / ${b.maxHp}</span></div><div class="boss-hp"><u class="boss-trail" style="width:${trailPct}%"></u><i style="width:${pct}%"></i><b class="boss-half" title="半血狂怒线"></b></div></div>`;
            })
            .join("")}</div></aside>`;
        })()
      : scene?.started && mode === "play" && activePrincess
        ? (() => {
            const p = activePrincess;
            const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
            const trailPct = scene.princessTrailPct ?? pct;
            const shownSlots =
              p.phase === "chant" && p.pendingChant
                ? p.pendingChant.slots
                : p.slots;
            const shields =
              p.shieldLayers > 0
                ? `<span class="boss-shields princess-shields">${"◈".repeat(p.shieldLayers)} 星穹护盾（重击/T破盾）</span>`
                : "";
            const slotHtml = [0, 1]
              .map((idx) => {
                const s = shownSlots[idx];
                const slotTitle = idx === 0 ? "槽位 A" : "槽位 B";
                if (!s) {
                  return `<span class="princess-slot-pill empty">${slotTitle} · 待蓄能</span>`;
                }
                const elMeta = PRINCESS_ELEMENTS[s.element];
                const tag = s.mode === "enchant" ? "✦附魔" : "✧法术";
                const chanting = p.phase === "chant" ? " chanting" : "";
                return `<span class="princess-slot-pill${chanting}" style="--slot-accent:${elMeta.color}">${slotTitle} · ${tag}·${elMeta.name}</span>`;
              })
              .join("");
            const challengeTag =
              p.difficulty === "challenge"
                ? '<em class="rage-tag" style="background:rgba(194,146,255,.28);border-color:#c292ff;color:#efd6ff">星冠战术</em>'
                : "";
            const chantTag =
              p.phase === "chant"
                ? p.difficulty === "challenge" && p.shieldLayers > 0
                  ? '<em class="chant-tag">双重咏唱 · 盾护稳咏（破盾/T可断）</em>'
                  : '<em class="chant-tag">双重咏唱 · 重击可断</em>'
                : "";
            return `<aside class="boss-hud" aria-label="晨星王女状态"><div class="boss-bars"><div class="boss-bar princess ${p.phase2 ? "phase2" : ""} ${p.hp <= 0 ? "down" : ""}"><div class="boss-meta"><strong>${p.name}${challengeTag}${p.phase2 ? '<em class="rage-tag princess-tag">晨星觉醒</em>' : ""}${chantTag}</strong>${shields}<span>${p.hp} / ${p.maxHp}</span></div><div class="boss-hp"><u class="boss-trail" style="width:${trailPct}%"></u><i style="width:${pct}%"></i><b class="boss-half" title="半血二阶段线"></b></div><div class="princess-slots">${slotHtml}</div></div></div></aside>`;
          })()
        : "";
  const inOut = isInOutland(scene?.x ?? 0);
  const inTown = isInTown(scene?.x ?? 0);
  const townPlaneLabelMap: Record<string, string> = {
    exterior: "外街与天际",
    tavern: "晨雾酒馆内",
    manor: "执政官府邸内",
    sewer: "地下酒窖暗渠",
  };
  const townDistrictName =
    scene?.townDistrict ?? (inTown ? townDistrictAt(scene?.x ?? 0).name : "");
  const townPlaneLabel =
    townPlaneLabelMap[scene?.townPlane ?? "exterior"] ?? "晨雾驿镇";
  const encInfo = scene?.encounterStatus;
  const encounterHud =
    scene?.started &&
    mode === "play" &&
    encInfo &&
    !activeArenaBoss &&
    !activePrincess
      ? `<div class="encounter-hud" role="status">✦ ${inOut ? "裂隙封锁" : "藤蔓封路"} · 第 ${encInfo.wave}/2 波 · 剩余 ${encInfo.remaining} 敌</div>`
      : "";
  const curRoom = Math.min(
    rooms.length - 1,
    Math.max(0, Math.floor((scene?.x ?? 0) / ROOM_WIDTH)),
  );
  const progressRail =
    scene?.started && mode === "play"
      ? (() => {
          if (inTown) {
            const townSpan = Math.abs(TOWN_MIN_X);
            const townPct = (x: number) =>
              Math.max(2, Math.min(98, ((x - TOWN_MIN_X) / townSpan) * 100));
            const markers = TOWN_DISTRICTS.map(
              (d) =>
                `<i class="rail-enc done" style="left:${townPct((d.minX + d.maxX) * 0.5)}%" title="${d.name}"></i>`,
            ).join("");
            return `<div class="progress-rail" aria-hidden="true">${markers}<b class="rail-hero" style="left:${townPct(scene.x)}%"></b></div>`;
          }
          if (inOut) {
            const outPct = (x: number) =>
              Math.max(
                2,
                Math.min(98, ((x - OUTLAND_ORIGIN_X) / OUTLAND_WIDTH) * 100),
              );
            const markers = outlandEncounters
              .map(
                (e) =>
                  `<i class="rail-enc ${scene.encounterCleared.has(e.id) || Boolean(save.bestGrades[e.id]) ? "done" : ""}" style="left:${outPct(e.x)}%" title="极渊战场"></i>`,
              )
              .join("");
            return `<div class="progress-rail" aria-hidden="true">${markers}<b class="rail-hero" style="left:${outPct(scene.x)}%"></b></div>`;
          }
          const rx = rooms[curRoom].x;
          const pct = (x: number) =>
            Math.max(2, Math.min(98, ((x - rx) / ROOM_WIDTH) * 100));
          const markers = [
            ...encounters
              .filter((e) => e.room === curRoom)
              .map(
                (e) =>
                  `<i class="rail-enc ${scene.encounterCleared.has(e.id) || Boolean(save.bestGrades[e.id]) ? "done" : ""}" style="left:${pct(e.x)}%" title="战斗庭院"></i>`,
              ),
            ...BOSS_ORDER.filter((id) => BOSSES[id].room === curRoom).map(
              (id) =>
                `<i class="rail-boss ${bossCleared(id) ? "done" : ""}" style="left:${pct(BOSSES[id].x)}%" title="${BOSSES[id].name}"></i>`,
            ),
          ].join("");
          return `<div class="progress-rail" aria-hidden="true">${markers}<b class="rail-hero" style="left:${pct(scene.x)}%"></b></div>`;
        })()
      : "";
  const boonStrip =
    scene?.started && mode === "play" && save.boons.length > 0
      ? `<span class="boon-strip" title="${save.boons.map((id) => BOONS[id]?.name).join(" · ")}">✦ 祝福 <strong>${save.boons.length}</strong></span>`
      : "";
  const moonMirrorBadge =
    scene?.started && mode === "play" && save.moonMirror
      ? `<span class="relic-badge moon-mirror-badge" title="月之镜（启关暂封 · 余光可映）· 云上启关暂不可用，镇内可用于折射刺探"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="11.5" rx="6.5" ry="8.5" fill="#17385a" stroke="#b6ebff" stroke-width="1.6"/><path d="M12 6A5 5 0 1 0 16 13.5A3.8 3.8 0 1 1 12 6Z" fill="#fff5ca"/></svg>月之镜<em>启关暂封</em></span>`
      : "";
  const siviSignetBadge =
    scene?.started && mode === "play" && hasSiviStarSignetParody(save)
      ? `<span class="relic-badge sivi-signet-badge" title="西维北境星徽 · 西维驿镇崇敬信物，最大生命 +1">✦ 星徽<em>+1 心</em></span>`
      : "";
  const contractShardBadge =
    scene?.started && mode === "play" && save.town?.assassinContractShard
      ? `<span class="relic-badge contract-shard-badge" title="无名暗契残片 · 成功招架额外 +6 光能，五秒内下次斩击 +1 影痕伤">🗡 暗契残片<em>+6光 / +1伤</em></span>`
      : "";
  const townGearBadges =
    scene?.started && mode === "play" && te
      ? `${te.portableAleFlask > 0 ? `<span class="relic-badge town-flask-badge" title="外带麦酒暖身皮壶 · 门内V键零消耗急救">⚱ 酒壶<em>×${te.portableAleFlask}</em></span>` : ""}${te.pendingTemper ? `<span class="relic-badge town-temper-badge" title="北境精钢淬火 · 门内攻击与技能伤害 +1">⚒ 淬剑<em>+1 伤</em></span>` : ""}${isTownHere ? `<span class="relic-badge town-stance-badge ${te.swordDrawn ? "drawn" : "sheathed"}" title="${te.swordDrawn ? "已拔剑出鞘 · 附近民众避让" : "收剑漫步态 · 双击或长按左键即可拔剑"}">${te.swordDrawn ? "⚔ 已拔剑" : "❖ 收剑步态"}</span>` : ""}`
      : "";
  const skillbar = scene?.started
    ? (() => {
        const healCd = 0.7;
        const healLeft = Math.max(0, healCd - (scene.clock - scene.healAt));
        const healFull = hp >= maxHp;
        const hasFlask = !inTown && (te?.portableAleFlask ?? 0) > 0;
        const healReady =
          !healFull &&
          !scene.healBlocked &&
          healLeft <= 0 &&
          (energy >= 45 || hasFlask);
        const healUrgent = healReady && hp <= 2;
        const healStatus = healFull
          ? "生命已满"
          : scene.healBlocked
            ? "受控中"
            : healLeft > 0
              ? `${healLeft.toFixed(1)} 秒`
              : energy >= 45
                ? "45 光 · 回 1 心"
                : hasFlask
                  ? "麦酒壶 · 回 1 心"
                  : "45 光 · 不足";
        const healSlot = `<div class="skill-slot heal-slot ${healReady ? "ready" : "unavailable"} ${healUrgent ? "urgent" : ""}" data-skill="heal"><kbd>V</kbd><strong>凝露回春</strong><small>${healStatus}</small><i style="--cool:${(100 * healLeft) / Math.max(0.1, healCd)}%"></i></div>`;
        return `<aside class="skillbar" aria-label="剑舞技能">${scene.skillSlots
          .map(
            (s) =>
              `<div class="skill-slot ${s.again ? "again" : s.reason ? "unavailable" : "ready"}" data-skill="${s.id}"><kbd>${s.key}</kbd><strong>${s.name}</strong><small>${s.again ? "再按一次 · 瞬" : `${s.actualCost} 光 · ${s.reason || "就绪"}`}</small><i style="--cool:${s.cooldownPct}%"></i></div>`,
          )
          .join("")}${healSlot}</aside>`;
      })()
    : "";

  if (panel && mode !== "end" && !boonChoices && !princessChoice) {
    panel += `<section class="skill-guide"><h3>剑舞连携 · Q → E → R · V 回血</h3><p>Q ${SKILLS.branch.name}：突进斩。E ${SKILLS.rise.name}：上挑升空，每次离地一次。R ${SKILLS.bloom.name}：仅空中三段剑舞。V 凝露回春：消耗 45 光能回复 1 点生命。按键会被记住并在可用时放出；命中后可立刻接下一招、冲刺或跳跃。</p><p>敌人不会因技能被自动锁定；每次施放保留当前朝向。庭院的训练光影可以反复练习，不提供资源奖励。</p><button class="btn" data-action="training">${scene?.training ? "跳过" : "重开"}训练光影</button></section>`;
  }

  const difficultyLocked = !!(scene?.arena || scene?.inEncounter);
  const difficultySettings = `<label>守卫难度 <select id="difficulty" aria-label="守卫难度" ${difficultyLocked ? "disabled" : ""}><option value="normal" ${(scene?.started ? save.difficulty : input.selectedDifficulty) !== "challenge" ? "selected" : ""}>普通 · 标准</option><option value="challenge" ${(scene?.started ? save.difficulty : input.selectedDifficulty) === "challenge" ? "selected" : ""}>挑战 · 高压</option></select></label>${difficultyLocked ? "<small>战斗中不可切换。先结束当前战斗或回到检查点，再选择难度。</small>" : ""}`;
  const streakMarkup =
    scene &&
    mode === "play" &&
    scene.killStreak >= 3 &&
    scene.clock - scene.lastKillAt < scene.stats.streakDuration
      ? `<span class="streak">连斩 ×${scene.killStreak}</span>`
      : "";
  const shieldBadge =
    scene?.started && scene.dewShield > 0
      ? `<span class="dew-shield-badge" title="晨露护盾：抵挡一次伤害">◈ 护盾</span>`
      : "";
  const snareBadge =
    scene?.started && mode === "play" && scene.snared
      ? `<span class="streak" style="background:rgba(128,44,218,.48);border-color:#d88cff;color:#f5dbff" title="已被魔链禁锢：连按空格/Shift挣脱或右键弹反">⛓ 禁锢 ${scene.snareRemaining.toFixed(1)}s</span>`
      : "";
  const chillBadge =
    scene?.started && mode === "play" && scene.chilled
      ? `<span class="streak" style="background:rgba(44,148,208,.45);border-color:#78dcff;color:#e6f9ff" title="寒霜减速：移动速度降低 30%">❄ 霜缓 ${scene.chillRemaining.toFixed(1)}s</span>`
      : "";
  const gradeBanner = input.gradeBanner;
  const gradeMarkup =
    scene?.started &&
    mode === "play" &&
    gradeBanner &&
    input.nowReal < gradeBanner.until
      ? `<aside class="grade-banner rank-${gradeBanner.grade.toLowerCase()}" aria-live="polite"><small>${escapeHtml(gradeBanner.room)} · 庭院结算</small><strong>RANK ${gradeBanner.grade}${gradeBanner.isNewBest ? " <em>NEW</em>" : ""}</strong><span>${escapeHtml(gradeBanner.detail)}</span></aside>`
      : "";
  const codexMarkup =
    mode === "codex" && input.codex
      ? renderCodexParodyShell(
          input.codex.dataSource,
          input.codex.entries,
          input.codex.state,
          escapeHtml,
        )
      : "";

  const cinema = mode === "play" ? input.cinematicDialog : null;
  const moodLabelMap: Record<DialogueMood, string> = {
    annoyed: "抱怨",
    smug: "嚣张",
    mocking: "毒舌",
    tsundere: "傲娇",
    panicked: "慌乱",
    neutral: "投影",
  };
  const cinemaMarkup = cinema
    ? `<div class="cinema-overlay" data-cutscene-dialog="1" role="dialog" aria-label="${escapeHtml(cinema.speaker)}">
        <div class="cinema-bar top" aria-hidden="true"></div>
        <div class="cinema-bar bottom" aria-hidden="true"></div>
        <button class="cinema-skip-btn" data-dialog-skip="1" type="button">${escapeHtml(cinema.skipLabel ?? "跳过演出 (Esc) ⏭")}</button>
        ${
          cinema.showMirrorBanner
            ? `<div class="relic-obtain-banner" role="status"><small>KEY RELIC · 星穹信物入手</small><strong>✦ 获得关键信物 · 月之镜（暂封）</strong><span>尚缺其余启关信物与《封关律》解除 · 暂不可使用</span></div>`
            : ""
        }
        <section class="cinema-dialog-box" data-dialog-advance="1">
          <div class="cinema-portrait">
            ${cinema.portraitSvg ?? serenaPortraitSvg(cinema.mood)}
            <span class="cinema-mood-tag">${moodLabelMap[cinema.mood] ?? "投影"}</span>
          </div>
          <div class="cinema-body">
            <div class="cinema-head">
              <span class="cinema-eyebrow">${escapeHtml(cinema.title)}</span>
              <strong>${escapeHtml(cinema.speaker)}</strong>
              <span class="chaos-inline-ooc-pill">⚠ CHAOS 恶搞版 · 非正史 / OOC</span>
            </div>
            <p class="cinema-text" role="status" aria-live="polite" aria-atomic="true">${escapeHtml(cinema.text)}</p>
            ${
              cinema.fullyRevealed && cinema.choices?.length
                ? `<div class="cinema-choices">${cinema.choices
                    .map(
                      (c, idx) =>
                        `<button class="cinema-choice-btn" data-dialog-choice="${escapeHtml(c.id)}" type="button"><kbd>${idx + 1}</kbd><span>${escapeHtml(c.label)}</span>${c.hint ? `<small>${escapeHtml(c.hint)}</small>` : ""}</button>`,
                    )
                    .join("")}</div>`
                : `<div class="cinema-hint">${cinema.fullyRevealed ? "Space / Enter / F / 点击继续 ▸" : "点击或按 Space 显示整句…"}</div>`
            }
          </div>
        </section>
      </div>`
    : "";

  const tp = mode === "play" ? input.townPanel : null;
  const townPanelMarkup = tp
    ? `<div class="town-modal-overlay" role="dialog" aria-label="${escapeHtml(tp.title)}">
        <section class="town-modal-card">
          <header class="town-modal-head">
            <div>
              <small>MORNING MIST TOWN · 西维边镇 · CHAOS 恶搞魔改版</small>
              <h2>${escapeHtml(tp.title)}</h2>
              <p>${escapeHtml(tp.subtitle)}</p>
            </div>
            <div class="town-wallet-pills">
              <span class="town-pill coins">◈ 珠币 <strong>${tp.coins}</strong></span>
              <span class="town-pill stars">✦ 星痕 <strong>${starBalance}</strong></span>
              <button class="town-close-btn" data-open-exchange="1" type="button">💱 兑星痕</button>
              <span class="town-pill rep tone-${escapeHtml(tp.reputationTone ?? "neutral")}">❖ ${escapeHtml(tp.reputationTierLabel ?? "西维声望")} <strong>${tp.reputation}</strong></span>
              <button class="town-close-btn" data-town-close="1" type="button">关闭 (Esc)</button>
            </div>
          </header>
          <div class="town-modal-body">
            ${
              tp.kind === "shop" && tp.items
                ? `<div class="town-star-notice">✦ 商业规则升级：主动购置改用云端硬通货「星痕」结算（珠币请先前往《星痕交易所》兑换 · 当前汇率 1 ✦ = ${exSnap.rate} 珠币）</div>` +
                  tp.items
                    .map((item) => {
                      const shownPrice = item.effectivePrice ?? item.price;
                      const starCost = shownPrice === 0 ? 0 : beadPriceToStarbrand(shownPrice);
                      const canStarBuy = starCost === 0 || starBalance >= starCost;
                      const deficit = Math.max(0, starCost - starBalance);
                      const buyTax = (exSnap.buyTaxPct ?? exSnap.taxPct ?? 8) / 100;
                      const needBeads = deficit > 0 ? computeBuyBeadsCost(deficit, exSnap.rate, buyTax) : 0;
                      const canAutoExchange = !canStarBuy && deficit > 0 && tp.coins >= needBeads;
                      return `<div class="town-item-row ${item.owned ? "is-owned" : ""}">
                        <div class="town-item-meta">
                          <strong>${escapeHtml(item.name)} <em class="town-tag">${item.kind === "permanent" ? "永久" : "消耗"}</em>${item.priceNote ? `<em class="town-price-note">${escapeHtml(item.priceNote)}</em>` : ""}</strong>
                          <p>${escapeHtml(item.desc)}</p>
                          <small>${escapeHtml(item.effectSummary)}${starCost > 0 ? ` · 折算 ${starCost} ✦ 星痕（原 ${shownPrice} 珠币）` : ""}</small>
                        </div>
                        <div class="town-item-action">
                          ${
                            item.owned
                              ? `<span class="town-owned-badge">已持有</span>`
                              : `<button class="town-action-btn ${starCost === 0 || canStarBuy || canAutoExchange ? "ready" : ""}" data-town-buy="${escapeHtml(item.id)}" type="button">${starCost === 0 ? "贵宾免费" : canAutoExchange ? `购置 · ${starCost} ✦ 星痕（💱 补 ${deficit}✦ / -${needBeads}珠）` : `购置 · ${starCost} ✦ 星痕`}</button>`
                          }
                        </div>
                      </div>`;
                    })
                    .join("")
                : ""
            }
            ${
              tp.kind === "bounties" && tp.bounties
                ? tp.bounties
                    .map(
                      (b) => `<div class="town-item-row ${b.secretNote ? "is-secret" : ""} ${b.completed ? "is-owned" : ""}">
                        <div class="town-item-meta">
                          <strong>${escapeHtml(b.title)} <em class="town-tag">${escapeHtml(b.issuer)}</em></strong>
                          <p>${escapeHtml(b.desc)}</p>
                          <small>条件：${escapeHtml(b.objectiveHint)} · 悬赏 ◈ ${b.rewardCoins} 珠币</small>
                        </div>
                        <div class="town-item-action">
                          ${
                            b.completed
                              ? `<span class="town-owned-badge">已结赏</span>`
                              : b.active && b.ready
                                ? `<button class="town-action-btn ready" data-bounty-claim="${escapeHtml(b.id)}" type="button">领取 ◈ ${b.rewardCoins} 珠币</button>`
                                : b.active
                                  ? `<span class="town-active-badge">进行中</span>`
                                  : `<button class="town-action-btn" data-bounty-accept="${escapeHtml(b.id)}" type="button">揭榜接取</button>`
                          }
                        </div>
                      </div>`,
                    )
                    .join("")
                : ""
            }
            ${
              tp.kind === "intel" && tp.intel
                ? tp.intel.length > 0
                  ? tp.intel
                      .map(
                        (intel) => `<div class="town-item-row">
                          <div class="town-item-meta">
                            <strong>${escapeHtml(intel.title)}</strong>
                            <p>${escapeHtml(intel.summary)}</p>
                            <small>声望变化：${intel.repDelta >= 0 ? `+${intel.repDelta}` : intel.repDelta}</small>
                          </div>
                          <div class="town-item-action">
                            <button class="town-action-btn ready" data-town-sell="${escapeHtml(intel.id)}" type="button">出货 · +${intel.payout} 珠币</button>
                          </div>
                        </div>`,
                      )
                      .join("")
                  : `<div class="town-empty-note">随身暂未持有未售出的密报。可凭月之镜在酒馆二楼、望风崖马车旁、府邸屋檐或钟楼俯瞰台刺探，或通过潜入/灌醉托比/通行牌取得。</div>`
                : ""
            }
            ${
              tp.kind === "fence" && tp.loot
                ? tp.loot.length > 0
                  ? tp.loot
                      .map(
                        (l) => `<div class="town-item-row is-secret">
                          <div class="town-item-meta">
                            <strong>${escapeHtml(l.title)} <em class="town-tag">失窃赃物</em></strong>
                            <p>${escapeHtml(l.desc)}</p>
                            <small>声望变化：${l.repDelta}</small>
                          </div>
                          <div class="town-item-action">
                            <button class="town-action-btn ready" data-town-fence="${escapeHtml(l.id)}" type="button">销赃 · +${l.effectiveCoins} 珠币</button>
                          </div>
                        </div>`,
                      )
                      .join("")
                  : `<div class="town-empty-note">随身暂未携带可销赃的王室器物。执政官府邸二楼陈列柜藏着上等银器。</div>`
                : ""
            }
          </div>
        </section>
      </div>`
    : "";

  const ch = scene?.started && mode === "play" ? scene.chaos : null;
  const chaosWheelchairBadge =
    ch && ch.wheelchairActive
      ? `<span class="relic-badge chaos-wheelchair-badge" title="平衡组防流失电动轮椅：光能恢复 +35%">🦽 轮椅<em>+35%能</em></span>`
      : "";
  const chaosCombatBadges = ch
    ? `${(ch.weaponEnhanceLevel ?? 0) > 0 || ch.weaponBrokenSmoke ? `<span class="relic-badge chaos-enhance-badge ${ch.weaponBrokenSmoke ? "smoke" : ""}" title="${ch.weaponBrokenSmoke ? "铁匠强化炸炉，剑光冒黑烟（重新买强化卷轴可覆盖修复）" : `铁匠强化 +${ch.weaponEnhanceLevel} · 斩击额外附伤`}">${ch.weaponBrokenSmoke ? "💨 冒黑烟" : `🔥 +${ch.weaponEnhanceLevel}`}</span>` : ""}${ch.drunkActive ? `<span class="relic-badge chaos-drunk-badge" title="麦酒微醺霸体 · 受击无硬直，镜头微醺摇晃">🍺 微醺霸体</span>` : ""}${ch.frenzyActive ? `<span class="relic-badge chaos-frenzy-badge" title="假血瓶狂热状态 · 攻速伤倍增，全光能拉满！">💊 假药狂热</span>` : ""}${ch.lowHpBerserk ? `<span class="relic-badge chaos-berserk-badge" title="1 血绝境狂暴 · 伤害倍率自动飙升">💢 1血狂暴</span>` : ""}${ch.hotfixImmune ? `<span class="relic-badge chaos-shield-badge" title="策划在线免伤凭证 · 免疫热修负面扣血扣速">🛡 热修免伤</span>` : ""}${(ch.wantedDamageBonus ?? 0) > 0 ? `<span class="relic-badge chaos-wanted-badge" title="通缉赏金转攻 · 星级越高砍人越狠">★ 狂徒+${ch.wantedDamageBonus}</span>` : ""}${ch.serenaGrudgeActive ? `<span class="relic-badge chaos-grudge-badge" title="塞蕾娜记仇中：战斗中会三次定住你→假放开→再定，请去垂星界关按 F 诚恳道歉">🌙 塞蕾娜记仇中</span>` : ""}`
    : "";
  const v11 = ch?.v11 ?? null;
  const v12Rt = ch?.v12?.runtime ?? null;
  const troika = computeTripleTroubleSnapshot(
    save,
    ch?.v12?.wantedLevel ?? scene?.townWanted?.level ?? 0,
    v12Rt,
  );
  const chaosMoodBadge = v11
    ? `<span class="relic-badge chaos-mood-badge tier-${escapeHtml(v11.mood.tier)}" title="${escapeHtml(v11.mood.detail)}">🌙 殿下：${escapeHtml(v11.mood.label)} (${troika.serenaDispleasure}/100)</span>`
    : "";
  const chaosScibBadge =
    scene?.started && mode === "play"
      ? `<span class="relic-badge chaos-scib-badge ${troika.scibFrozen ? "frozen" : troika.scibSuspicion >= 30 ? "warn" : ""}" data-bourne-open="1" role="button" tabindex="0" title="${escapeHtml(troika.scibTierLabel)} · 治安★${troika.wantedLevel}/5 · 按 I 打开《谍影终端》">🕵 SCIB ${troika.scibSuspicion}/100</span>`
      : "";
  const chaosV12Ticker =
    v12Rt?.activeEvent && mode === "play"
      ? `<aside class="chaos-v12-ticker ${v12Rt.activeEvent.def.id === "princess-public-complaint" ? "is-moon-takeover" : v12Rt.activeEvent.def.priceSurgeTerrain ? "is-price-surge" : ""}" aria-live="polite"><span>${v12Rt.activeEvent.def.id === "princess-public-complaint" ? "🌙 月镜强制广播" : "📡 晨雾谍报快讯"}</span><strong>${escapeHtml(v12Rt.activeEvent.def.title)}</strong><span>${escapeHtml(v12Rt.activeEvent.def.effectSummary)}</span></aside>`
      : "";
  const chaosV12AchToast =
    v12Rt &&
    v12Rt.newlyUnlockedAchievements.length > 0 &&
    scene &&
    scene.clock < v12Rt.achievementToastUntil &&
    mode === "play"
      ? `<aside class="chaos-v12-achievement-toast" role="status">🏆 成就解锁：${v12Rt.newlyUnlockedAchievements.map((a) => `${a.badge} ${escapeHtml(a.title)}`).join(" · ")}</aside>`
      : "";
  const chaosBourneTerminalMarkup = (() => {
    if (!v12Rt?.terminalOpen || mode !== "play") return "";
    const c = save.chaos;
    const scibTrust = Math.round(c?.scibTrust ?? 25);
    const courtTrust = Math.round(c?.courtTrust ?? 35);
    const revenue = Math.round(c?.intelRevenue ?? 0);
    const achOwned = c?.bourneAchievements ?? [];
    const tab = v12Rt.terminalTab;

    let bodyHtml = "";
    if (tab === "intel") {
      bodyHtml = BOURNE_INTEL_CATALOG.map((item) => {
        const forged = v12Rt.forgeToggleById[item.id] === true;
        const unlocked = isIntelCommodityUnlocked(
          save,
          item.id,
          troika.wantedLevel,
        );
        const natQual = computeNaturalIntelQuality(save, item.id, v12Rt);
        const qual = forged ? "fake" : natQual;
        const pInfo = effectiveIntelPrice(item, qual, save, v12Rt);
        const dynPay = scaleIntel(item.id, pInfo.netPayout);
        const qMeta = INTEL_QUALITY_META[qual];
        const soldScib = c?.intelSoldToScib?.includes(item.id) ?? false;
        const soldCourt = c?.intelSoldToCourt?.includes(item.id) ?? false;
        const canSellNormal = unlocked || forged;
        const isSurge =
          v12Rt.activeEvent?.def.priceSurgeTerrain &&
          item.id === "garden-terrain";
        return `<div class="chaos-intel-row ${isSurge ? "is-surge" : ""} ${item.isForbidden ? "is-forbidden" : ""}">
          <div>
            <strong>${escapeHtml(forged ? item.fakeHeadline : item.title)} <em class="town-tag">[敏感度:${escapeHtml(item.sensitivity)}]</em> <em class="town-tag">[${escapeHtml(qMeta.label)}]</em>${renderDynBadge(item.id)}${soldScib ? ' <em class="town-tag">✓SCIB</em>' : ""}${soldCourt ? ' <em class="town-tag">✓王庭</em>' : ""}</strong>
            <p style="margin:4px 0;font-size:12px;opacity:.88">${escapeHtml(forged ? `⚠ 造假警告：${item.fakeReactionScib}` : item.summary)}</p>
            <small style="opacity:.78">建议定价 ${item.basePrice} 珠币 · 供需折算到手 <strong>${dynPay}</strong> 珠币${pInfo.depositDeducted > 0 ? `（扣押金 ${pInfo.depositDeducted}）` : ""} · ${escapeHtml(pInfo.note)}</small>
          </div>
          <div class="chaos-intel-actions">
            <button class="chaos-mini-sell" data-bourne-forge="${escapeHtml(item.id)}" type="button">${forged ? "✓ 已开启瞎编造假" : "✎ 瞎编造假"}</button>
            <button class="chaos-mini-sell scib" data-bourne-sell="${escapeHtml(item.id)}:scib" type="button" ${canSellNormal && !troika.scibFrozen ? "" : "disabled"}>卖给 SCIB (+${dynPay})</button>
            <button class="chaos-mini-sell court" data-bourne-sell="${escapeHtml(item.id)}:court" type="button" ${canSellNormal ? "" : "disabled"}>交给王庭 (+${dynPay})</button>
            <button class="chaos-mini-sell both" data-bourne-sell="${escapeHtml(item.id)}:both" type="button" ${canSellNormal && !troika.scibFrozen ? "" : "disabled"}>一鱼两吃 (+${dynPay * 2})</button>
          </div>
        </div>`;
      }).join("") +
        (() => {
          const counts = c?.labDataCounts ?? {};
          const held = LAB_INTEL_CATALOG.filter((d) => (counts[d.id] ?? 0) > 0);
          if (held.length === 0) return "";
          return `<div class="chaos-intel-row is-surge" style="grid-column:1/-1"><div><strong>🧪 v1.3 联动：科研事故与宝具实验数据专柜</strong><p style="margin:2px 0 0;font-size:12px">已采集宝具实验报告可直接卖给 SCIB、王庭或一鱼两吃触发知识产权纠纷！</p></div></div>` +
            held
              .map(
                (d) => `<div class="chaos-intel-row"><div><strong>${escapeHtml(d.title)} <em class="town-tag">库存 ×${counts[d.id]}</em></strong><p style="margin:3px 0;font-size:12px">${escapeHtml(d.desc)}</p><small>单价 ${d.price} 珠币 · 出售给双方触发双份入账与王庭查水表</small></div><div class="chaos-intel-actions"><button class="chaos-mini-sell scib" data-lab-sell="${escapeHtml(d.id)}:scib" type="button" ${troika.scibFrozen ? "disabled" : ""}>卖给 SCIB (+${d.price})</button><button class="chaos-mini-sell court" data-lab-sell="${escapeHtml(d.id)}:court" type="button">交给王庭 (+${d.price})</button><button class="chaos-mini-sell both" data-lab-sell="${escapeHtml(d.id)}:both" type="button" ${troika.scibFrozen ? "disabled" : ""}>一鱼两吃 (+${d.price * 2})</button></div></div>`,
              )
              .join("");
        })();
    } else if (tab === "diplomacy") {
      bodyHtml = `<div class="chaos-bourne-strip">
          <div class="chaos-gauge-box"><span>🏛 SCIB 信任度：<strong>${scibTrust}/100</strong></span><div class="chaos-gauge-bar"><i style="width:${scibTrust}%"></i></div></div>
          <div class="chaos-gauge-box"><span>🌙 精灵王庭信任：<strong>${courtTrust}/100</strong></span><div class="chaos-gauge-bar"><i style="width:${courtTrust}%"></i></div></div>
          <div class="chaos-gauge-box"><span>🔥 王女不悦度：<strong>${troika.serenaDispleasure}/100</strong></span><div class="chaos-gauge-bar danger"><i style="width:${troika.serenaDispleasure}%"></i></div></div>
          <div class="chaos-gauge-box"><span>🕵 SCIB 嫌疑度：<strong>${troika.scibSuspicion}/100</strong> (${escapeHtml(troika.scibTierLabel)})</span><div class="chaos-gauge-bar danger"><i style="width:${troika.scibSuspicion}%"></i></div></div>
        </div>
        <div class="chaos-intel-row">
          <div>
            <strong>当前两国外交态势：【${escapeHtml(troika.diplomacyLabel)}】</strong>
            <p style="margin:4px 0;font-size:12.5px">${escapeHtml(troika.diplomacyReason)} · 累计情报净收入：<strong>${revenue}</strong> 珠币 · 累计提交假情报：${c?.intelFakeSubmitted ?? 0} 份</p>
            <small>公开治安通缉 ★${troika.wantedLevel}/5（武装追捕） · 王女不悦（私人恩怨/处刑） · SCIB 嫌疑（官僚审查/测谎/冻结）</small>
          </div>
        </div>
        <div class="chaos-quotes-dual">
          <div class="chaos-ach-card"><strong>🌙 塞蕾娜最新来电</strong><p style="margin:6px 0 0;font-size:12.5px">${escapeHtml(v12Rt.lastSerenaQuip)}</p></div>
          <div class="chaos-ach-card"><strong>🕵 SCIB 局长备忘录</strong><p style="margin:6px 0 0;font-size:12.5px">${escapeHtml(v12Rt.lastScibQuip)}</p></div>
        </div>
        <div class="chaos-intel-row">
          <div>
            <strong>官僚审查应急处分工具箱</strong>
            <p style="margin:4px 0 0;font-size:12px">不论账户是否冻结，均可在怀疑度升高时写检讨、举报精灵特勤立功，或直接叛逃精灵王庭申请政治庇护！</p>
          </div>
          <div class="chaos-intel-actions">
            <button class="chaos-mini-sell scib" data-bourne-freeze-act="apology" type="button">写检讨书退赃 (减嫌至40)</button>
            <button class="chaos-mini-sell" data-bourne-freeze-act="report-agent" type="button">举报镇内精灵特勤 (SCIB -35 / 王女记仇)</button>
            <button class="chaos-mini-sell both" data-bourne-freeze-act="asylum" type="button">向王庭申请政治庇护 (触发永久礼仪)</button>
          </div>
        </div>`;
    } else if (tab === "town") {
      const evBlock = v12Rt.activeEvent
        ? `<div class="chaos-intel-row is-surge"><div><strong>📡 当前城镇事件：【${escapeHtml(v12Rt.activeEvent.def.title)}】</strong><p style="margin:4px 0 0;font-size:12px">${escapeHtml(v12Rt.activeEvent.def.effectSummary)}</p></div></div>`
        : `<div class="chaos-intel-row"><div><strong>📡 晨雾驿镇暂处于暴风雨前夕</strong><p style="margin:4px 0 0;font-size:12px">在镇内停留每 35 秒会自动爆出一桩荒唐外交/卧底事件。</p></div></div>`;
      const scibOfficeRow = `<div class="chaos-intel-row is-forbidden">
          <div><strong>SCIB 反情报官 · 康拉德（执政官府邸地下）</strong><p style="margin:4px 0 0;font-size:12px">${c?.scibMoleExposed ? "【已揭穿】抽屉里藏着精灵王庭巡夜津贴单！《反情报局需要反反情报局》已解锁。" : "总觉得这位正经官僚领口闪过银月星纹…抽查他的卷宗试试？"}</p></div>
          <div class="chaos-intel-actions"><button class="chaos-mini-sell both" data-bourne-expose="scib-officer" type="button">${c?.scibMoleExposed ? "再次核查抽屉" : "核验 SCIB 内部异常"}</button></div>
        </div>`;
      const npcRows = v12Rt.npcIdentities
        .map((n) => {
          const meta = TOWN_NPC_IDENTITY_META[n.role];
          return `<div class="chaos-intel-row">
            <div>
              <strong>${escapeHtml(n.npcName)} <em class="town-tag">${n.exposed ? escapeHtml(meta.label) : "身份未核验"}</em></strong>
              <p style="margin:3px 0 0;font-size:12px">${escapeHtml(n.exposed ? meta.exposeLine : `线报可疑气泡：${meta.hintBubble}`)}</p>
            </div>
            <div class="chaos-intel-actions">
              <button class="chaos-mini-sell" data-bourne-expose="${escapeHtml(n.npcId)}" type="button">${n.exposed ? "✓ 已识破" : "当场查验身份证"}</button>
            </div>
          </div>`;
        })
        .join("");
      bodyHtml = `${evBlock}${scibOfficeRow}${npcRows}`;
    } else {
      bodyHtml = `<div class="chaos-ach-grid">${BOURNE_ACHIEVEMENTS.map((a) => {
        const done = achOwned.includes(a.id);
        return `<div class="chaos-ach-card ${done ? "unlocked" : ""}">
          <strong>${a.badge} ${escapeHtml(a.title)} <em class="town-tag">${done ? "已解锁" : "未解锁"}</em></strong>
          <p style="margin:4px 0 0;font-size:12px;opacity:.88">${escapeHtml(a.condition)}</p>
        </div>`;
      }).join("")}</div>`;
    }

    return `<div class="chaos-bourne-overlay" data-bourne-terminal="1" role="dialog" aria-label="CHAOS v1.2 《谍影终端》">
      <section class="chaos-bourne-modal">
        <header class="chaos-bourne-head">
          <div>
            <small>SIVI COUNTER-INTELLIGENCE BUREAU · 谍影重重双重间谍终端 (快捷键 I)</small>
            <h2>《谍影终端》 · ◈ ${save.beadCoins ?? save.beads.length} 珠币 · 累计情报收益 ${revenue} 珠币</h2>
          </div>
          <div class="chaos-intel-actions">
            <span class="town-pill">★通缉 ${troika.wantedLevel}/5</span>
            <span class="town-pill">🌙不悦 ${troika.serenaDispleasure}/100</span>
            <span class="town-pill">🕵嫌疑 ${troika.scibSuspicion}/100</span>
            <button class="town-close-btn" data-bourne-close="1" type="button">关闭 (I / Esc)</button>
          </div>
        </header>
        <nav class="chaos-bourne-tabs">
          <button class="chaos-bourne-tab ${tab === "intel" ? "active" : ""}" data-bourne-tab="intel" type="button">1. 情报分销与造假 (12类)</button>
          <button class="chaos-bourne-tab ${tab === "diplomacy" ? "active" : ""}" data-bourne-tab="diplomacy" type="button">2. 双边信任与官僚制裁</button>
          <button class="chaos-bourne-tab ${tab === "town" ? "active" : ""}" data-bourne-tab="town" type="button">3. 镇民 6 重暗身份与快讯</button>
          <button class="chaos-bourne-tab ${tab === "achievements" ? "active" : ""}" data-bourne-tab="achievements" type="button">4. 谍报成就 (${achOwned.length}/10)</button>
        </nav>
        <div class="chaos-bourne-body">
          <div style="font-size:12px;color:#ffd98a;padding:6px 10px;border-radius:8px;background:rgba(255,214,112,0.1)">${escapeHtml(v12Rt.lastSystemNotice)}</div>
          ${bodyHtml}
        </div>
      </section>
    </div>`;
  })();

  const chaosBournePopupMarkup = (() => {
    const p = v12Rt?.pendingPopup;
    if (!p || mode !== "play") return "";
    if (p.kind === "polygraph") {
      const qIdx = p.questionIndex ?? 0;
      const q = BOURNE_POLYGRAPH_QUESTIONS[qIdx] ?? BOURNE_POLYGRAPH_QUESTIONS[0]!;
      return `<div class="chaos-popup-overlay" role="dialog" aria-label="${escapeHtml(p.title)}"><section class="chaos-popup-card">
        <header class="chaos-popup-head"><div><small>SCIB 反幻术突击审查</small><h2>${escapeHtml(p.title)}</h2><p class="chaos-popup-sub">${escapeHtml(p.subtitle)}</p></div></header>
        <p class="chaos-popup-body">${escapeHtml(q.prompt)}</p>
        <div class="chaos-popup-options">${q.options
          .map(
            (o, idx) =>
              `<button class="chaos-choice-btn" data-bourne-polygraph="${qIdx}:${escapeHtml(o.id)}" type="button"><div class="chaos-choice-head"><kbd>${idx + 1}</kbd><strong>${escapeHtml(o.label)}</strong></div><span>${o.suspicionDelta < 0 ? "（一本正经西维公文体答辩）" : "（风险作死发言）"}</span></button>`,
          )
          .join("")}</div></section></div>`;
    }
    if (p.kind === "boss-intel" && p.commodityId) {
      const item = BOURNE_INTEL_CATALOG.find((x) => x.id === p.commodityId) ?? BOURNE_INTEL_CATALOG[2]!;
      const q = computeNaturalIntelQuality(save, item.id, v12Rt);
      const pInfo = effectiveIntelPrice(item, q, save, v12Rt);
      return `<div class="chaos-popup-overlay" role="dialog" aria-label="${escapeHtml(p.title)}"><section class="chaos-popup-card">
        <header class="chaos-popup-head"><div><small>BOSS VICTORY · 战后情报变现四选一</small><h2>${escapeHtml(p.title)}</h2><p class="chaos-popup-sub">${escapeHtml(p.subtitle)}</p></div><button class="town-close-btn" data-bourne-popup-close="1" type="button">关闭 (Esc)</button></header>
        <p class="chaos-popup-body">${escapeHtml(p.body)}<br><small>当前品质：【${INTEL_QUALITY_META[q].label}】 · 建议单价 ${item.basePrice} → 实际净收 <strong>${pInfo.netPayout} 珠币</strong></small></p>
        <div class="chaos-popup-options">
          <button class="chaos-choice-btn" data-bourne-boss-sell="${escapeHtml(item.id)}:codex" type="button"><div class="chaos-choice-head"><kbd>1</kbd><strong>仅解锁博物志记录</strong></div><span>清清白白做人，不得罪任何机构</span></button>
          <button class="chaos-choice-btn" data-bourne-boss-sell="${escapeHtml(item.id)}:scib" type="button"><div class="chaos-choice-head"><kbd>2</kbd><strong>提交西维反情报局 (SCIB)</strong></div><span>+SCIB 信任 · 入账 ${pInfo.netPayout} 珠币</span></button>
          <button class="chaos-choice-btn" data-bourne-boss-sell="${escapeHtml(item.id)}:court" type="button"><div class="chaos-choice-head"><kbd>3</kbd><strong>秘密交给精灵王庭</strong></div><span>+王庭信任 · 塞蕾娜暂且满意 · 入账 ${pInfo.netPayout} 珠币</span></button>
          <button class="chaos-choice-btn tone-danger" data-bourne-boss-sell="${escapeHtml(item.id)}:both" type="button"><div class="chaos-choice-head"><kbd>4</kbd><strong>同时出售给双方！（一鱼两吃）</strong></div><span>双倍入账 ${pInfo.netPayout * 2} 珠币 · 警告：同时激怒两国！</span></button>
        </div></section></div>`;
    }
    return `<div class="chaos-popup-overlay" role="dialog" aria-label="${escapeHtml(p.title)}"><section class="chaos-popup-card">
      <header class="chaos-popup-head"><div><small>${p.kind === "coop" ? "BILATERAL ANTI-FRAUD COOPERATION" : "BOURNE MADNESS SPOTLIGHT"}</small><h2>${escapeHtml(p.title)}</h2><p class="chaos-popup-sub">${escapeHtml(p.subtitle)}</p></div><button class="town-close-btn" data-bourne-popup-close="1" type="button">收下公文 (Space/Esc)</button></header>
      <p class="chaos-popup-body">${escapeHtml(p.body).replace(/\n/g, "<br>")}</p>
      ${p.serenaLine ? `<div class="chaos-ach-card" style="margin-bottom:8px"><strong>🌙 ${p.kind === "brawl" ? "酒馆现场" : "塞蕾娜"}</strong><p style="margin:4px 0 0">${escapeHtml(p.serenaLine)}</p></div>` : ""}
      ${p.scibLine ? `<div class="chaos-ach-card"><strong>🕵 SCIB 档案简报</strong><p style="margin:4px 0 0">${escapeHtml(p.scibLine)}</p></div>` : ""}
    </section></div>`;
  })();
  const v13Rt = ch?.v13?.runtime ?? null;
  const labOdds = computeLabOdds(
    save.chaos?.labInstability ?? 20,
    !!save.chaos?.labOverload,
  );
  const labEquipped = getEquippedRelics(save);
  const labActiveId = getActiveRelicId(save);
  const labOutOfControl = !!(v13Rt && scene && scene.clock < v13Rt.outOfControlUntil);
  const chaosLabBadge =
    scene?.started && mode === "play"
      ? `<span class="relic-badge chaos-lab-badge ${labOutOfControl ? "out-of-control" : labOdds.overload ? "overload" : ""}" data-lab-open="1" role="button" tabindex="0" title="实验不稳定度 ${labOdds.instability}% · 倍率 ${labOdds.powerMultiplier.toFixed(2)}× · 按 U 打开《魔法科研装配台》">🧪 不稳 ${labOdds.instability}%</span>`
      : "";
  const v14 = ch?.v14 ?? null;
  const tankRt = v14?.tankRt ?? null;
  const chaosTankBadge =
    scene?.started && mode === "play"
      ? `<span class="relic-badge chaos-tank-badge ${tankRt?.mounted ? "is-mounted" : v14?.unlocked ? "is-ready" : ""}" data-tank-open="1" role="button" tabindex="0" title="极渊重工 MBT-99M 装甲终端 (按 L 打开 / K 上下车)">🚜 ${tankRt?.mounted ? `车长(${tankRt.modules.shellKind})` : v14?.unlocked ? "坦克就绪(K)" : "极渊重工(L)"}</span>`
      : "";
  const chaosTankDockHud =
    scene?.started && mode === "play" && tankRt?.mounted && v14
      ? (() => {
          const m = tankRt.modules;
          const nowSec = v14.clock;
          const reloadLeft = Math.max(0, m.reloadUntil - nowSec);
          const brokenLeft = Math.max(0, m.trackBrokenUntil - nowSec);
          const turretLeft = Math.max(0, m.turretDetachedUntil - nowSec);
          const eraLights = m.eraBricks
            .map(
              (ok, idx) =>
                `<i class="${ok ? "era-ok" : "era-gone"}" title="ERA 爆反 #${idx + 1}"></i>`,
            )
            .join("");
          return `<aside class="chaos-tank-dock" aria-label="MBT-99M 车长战术仪表">
            <div class="tank-dock-head">
              <strong>🚜 MBT-99M 极渊主战坦克 · 车体 ${Math.round(m.hullHp)}/${m.hullMaxHp}</strong>
              <span class="tank-pill ${m.apsAmmo > 0 ? "ok" : "warn"}">APS 拦截 ${m.apsAmmo}/${m.apsMaxAmmo}</span>
              <span class="tank-pill ${brokenLeft > 0 ? "warn" : "ok"}">${brokenLeft > 0 ? `🔧 断履带抢修 ${brokenLeft.toFixed(1)}s` : "履带 100%"}</span>
              ${turretLeft > 0 ? `<span class="tank-pill warn">🥫 炮塔已被掀飞 ${turretLeft.toFixed(1)}s</span>` : ""}
            </div>
            <div class="tank-dock-row">
              <button class="tank-shell-btn ${m.shellKind === "APFSDS" ? "is-apfsds" : "is-heat"}" data-tank-shell="1" type="button">
                <kbd>J/右键</kbd>
                <span>${escapeHtml(TANK_SHELL_SPECS[m.shellKind].label)}</span>
                <small>${reloadLeft > 0.05 ? `装填 ${reloadLeft.toFixed(1)}s` : "左键即射"}</small>
              </button>
              <div class="tank-era-strip" title="6 块 ERA 爆炸反应装甲">
                <span>ERA ${countIntactEra(m)}/6</span>
                <div class="era-bricks">${eraLights}</div>
              </div>
              <button class="chaos-lab-mini-btn" data-tank-open="1" type="button">L 装甲终端</button>
            </div>
          </aside>`;
        })()
      : "";
  const chaosTankTerminalMarkup = (() => {
    if (!tankRt?.terminalOpen || mode !== "play" || !v14) return "";
    const c = save.chaos;
    const tTab = tankRt.terminalTab;
    const bossHp = v14.tankBoss.modules.hullHp;
    const bossMax = v14.tankBoss.modules.hullMaxHp;
    const bossDead = v14.tankBoss.phase === "defeated";
    const eraIntact = countIntactEra(tankRt.modules);
    const achOwned = c?.armoredAchievements ?? [];
    const intelCounts = c?.armoredIntelCounts ?? {};

    let tabBody = "";
    if (tTab === "garage") {
      tabBody = `<div class="chaos-bourne-strip">
          <div>🚜 <b>外域 B1 MBT-99M Boss 战况：</b>${bossDead ? "已击毁缴获！" : `运转中 (${Math.round(bossHp)}/${bossMax} HP · ERA ${countIntactEra(v14.tankBoss.modules)}/6 · APS ${v14.tankBoss.modules.apsAmmo}/6)`}</div>
          <div>💳 军工分期负债：<strong>${c?.armoredDebtCoins ?? 0} 珠币</strong> · 击毁坦克 Boss：<strong>${c?.armoredBossKills ?? 0}</strong> · 掀飞炮塔：<strong>${c?.armoredTurretsCookedOff ?? 0}</strong></div>
        </div>
        <div class="chaos-intel-row is-surge">
          <div>
            <strong>① 一键空降极渊外域 B1 装甲试车跑道</strong>
            <p style="margin:3px 0;font-size:12px">无需慢推前期关卡，直接传送至 B1 试车跑道（x=41520）硬刚魔王军 MBT-99M 坦克 Boss，体验 125mm 钢针、爆反、APS 与弹药架殉爆飞头！</p>
          </div>
          <div class="chaos-intel-actions">
            <button class="chaos-mini-sell scib" data-tank-warp-b1="1" type="button">🚀 传送至 B1 试车场</button>
          </div>
        </div>
        <div class="chaos-intel-row">
          <div>
            <strong>② 极渊重工 · 0 首付试驾样车协议 / 召唤上车 (K)</strong>
            <p style="margin:3px 0;font-size:12px">签 120 珠币分期合同立刻白提试驾样车！直接开回 B1 跟魔王坦克上演「红蓝 MBT-99M 对轰」，或者开进西维边镇吓瘫 SCIB 与酒馆老板！</p>
            <small>当前持灯者座驾：ERA ${eraIntact}/6 · APS ${tankRt.modules.apsAmmo}/6 · 车体 ${Math.round(tankRt.modules.hullHp)}/${tankRt.modules.hullMaxHp}</small>
          </div>
          <div class="chaos-intel-actions">
            ${v14.unlocked ? `<button class="chaos-mini-sell both" data-tank-summon="1" type="button">${tankRt.mounted ? "爬出驾驶舱 (K)" : "空投并上车驾驶 (K)"}</button>` : `<button class="chaos-mini-sell scib" data-tank-lease="1" type="button">📝 签 0 首付试驾样车</button>`}
            <button class="chaos-mini-sell court" data-tank-repair="1" type="button">🔧 补满 ERA + APS (2 ✦ 星痕)</button>
          </div>
        </div>`;
    } else if (tTab === "specs") {
      tabBody = `<div class="chaos-intel-row">
          <div>
            <strong>HEAT-FS (破甲弹) vs APFSDS (125mm 钢针) 军武指南</strong>
            <p style="margin:3px 0;font-size:12px">• <b>HEAT-FS</b>：聚能大溅射，清软目标强，但会被 ERA 爆反抵消、被 APS 凌空拦下；Boss 射向徒步玩家时可右键极限弹反踢回！<br>• <b>APFSDS 钢针</b>：1580px/s 极速长杆，直穿 ERA 与护盾且 APS 拦不住；但打轻甲史莱姆会<b>「过穿！无后效！」</b>（0.38×伤害），大倾角打斜甲/重盾还会<b>「叮当！跳弹！」</b>。<br>• 开坦克按 <b>G</b> 嚣张挑衅小月鹿有概率被塞蕾娜当场<b>「王室徒手掀飞炮塔」</b>拎出车舱强制吻手礼！</p>
          </div>
        </div>
        <div class="chaos-ach-grid">${ARMORED_ACHIEVEMENTS.map((a) => {
          const done = achOwned.includes(a.id);
          return `<div class="chaos-ach-card ${done ? "unlocked" : ""}">
            <strong>${a.badge} ${escapeHtml(a.title)} <em class="town-tag">${done ? "已解锁" : "未解锁"}</em></strong>
            <p style="margin:4px 0 0;font-size:12px;opacity:.88">${escapeHtml(a.condition)}</p>
          </div>`;
        }).join("")}</div>`;
    } else {
      tabBody = ARMORED_INTEL_CATALOG.map((d) => {
        const owned = intelCounts[d.id] ?? 0;
        const dynPrice = scaleIntel(d.id, d.price);
        return `<div class="chaos-intel-row ${d.sensitivity === "禁忌" ? "is-forbidden" : ""}">
          <div>
            <strong>${escapeHtml(d.title)} <em class="town-tag">${escapeHtml(d.sensitivity)}</em> <em class="town-tag">库存 ×${owned}</em>${renderDynBadge(d.id)}</strong>
            <p style="margin:3px 0;font-size:12px">${escapeHtml(d.desc)}</p>
            <small>单价 ${dynPrice} 珠币（一鱼两吃 ${dynPrice * 2} 珠币 · 随全服 2h 交易供需浮动）</small>
          </div>
          <div class="chaos-intel-actions">
            <button class="chaos-mini-sell scib" data-tank-intel-sell="${escapeHtml(d.id)}:scib" type="button" ${owned > 0 ? "" : "disabled"}>卖给 SCIB (+${dynPrice})</button>
            <button class="chaos-mini-sell court" data-tank-intel-sell="${escapeHtml(d.id)}:court" type="button" ${owned > 0 ? "" : "disabled"}>交给王庭 (+${dynPrice})</button>
            <button class="chaos-mini-sell both" data-tank-intel-sell="${escapeHtml(d.id)}:both" type="button" ${owned > 0 ? "" : "disabled"}>一鱼两吃 (+${dynPrice * 2})</button>
          </div>
        </div>`;
      }).join("");
    }

    return `<div class="chaos-bourne-overlay chaos-tank-overlay" data-tank-terminal="1" role="dialog" aria-label="CHAOS v1.4 《极渊重工装甲终端》">
      <section class="chaos-bourne-modal">
        <header class="chaos-bourne-head">
          <div>
            <small>ABYSSAL HEAVY INDUSTRIES · 极渊重工军武终端 (快捷键 L · K 上下车 · J/右键 切弹 · G 坦克挑衅)</small>
            <h2>《极渊重工装甲终端》 · ◈ ${save.beadCoins ?? save.beads.length} 珠币 · 军工情报营收 ${c?.armoredIntelRevenue ?? 0} 珠币</h2>
          </div>
          <div class="chaos-intel-actions">
            <span class="town-pill">ERA ${eraIntact}/6</span>
            <span class="town-pill">APS ${tankRt.modules.apsAmmo}/6</span>
            <button class="town-close-btn" data-tank-close="1" type="button">关闭 (L / Esc)</button>
          </div>
        </header>
        <nav class="chaos-bourne-tabs">
          <button class="chaos-bourne-tab ${tTab === "garage" ? "active" : ""}" data-tank-tab="garage" type="button">1. 试车跑道与坦克整备</button>
          <button class="chaos-bourne-tab ${tTab === "specs" ? "active" : ""}" data-tank-tab="specs" type="button">2. 弹道机制与军工成就 (${achOwned.length}/6)</button>
          <button class="chaos-bourne-tab ${tTab === "intel" ? "active" : ""}" data-tank-tab="intel" type="button">3. 军工绝密情报分销 (5类)</button>
        </nav>
        <div class="chaos-bourne-body">
          ${tabBody}
        </div>
      </section>
    </div>`;
  })();
  const v15 = ch?.v15 ?? null;
  const inqRt = v15?.inqRt ?? null;
  const inqSnapshot = scene?.started && mode === "play" ? buildIndictmentSnapshot(save) : null;
  const chaosInqBadge =
    scene?.started && mode === "play"
      ? `<span class="relic-badge chaos-inq-badge ${(inqSnapshot?.chargeCount ?? 0) > 0 ? "has-charges" : ""}" data-inq-open="1" role="button" tabindex="0" title="西维特别司法卷宗（罪名 ${inqSnapshot?.chargeCount ?? 0}/10 · 按 O 打开）">⚖ 司法(${inqSnapshot?.chargeCount ?? 0})</span>`
      : "";
  const chaosInqMobilizeHud =
    scene?.started && mode === "play" && inqRt && (inqRt.mobilizationActive || inqRt.squadron.active || (v15!.clock < inqRt.squadron.calloutUntil && inqRt.squadron.callout))
      ? `<aside class="chaos-inq-hud chaos-inq-mobilize-hud" aria-live="assertive"><strong>${
          inqRt.mobilizationActive
            ? `🎺 西维王国紧急动员令 · 00:${Math.ceil(inqRt.mobilizationRemaining).toString().padStart(2, "0")}`
            : inqRt.squadron.active
              ? `🐎 西维皇家重骑兵团六骑编队冲锋中（存活 ${inqRt.squadron.riders.filter((r) => r.phase !== "defeated").length}/6 · 本轮弹反 ${inqRt.squadron.parriesThisWave}/2）`
              : "🎺 皇家重骑兵团战报"
        }</strong><span>${escapeHtml(
          inqRt.mobilizationActive
            ? (inqRt.valentinFeedback ?? "北境执政官遇袭！三十秒后六骑破门！")
            : (inqRt.squadron.callout ?? "六骑联合冲锋中——连续弹反两骑引爆重大交通事故！"),
        )}</span></aside>`
      : "";
  const chaosInqBossHud =
    scene?.started && mode === "play" && inqRt?.boss.active && inqRt.boss.phase !== "defeated"
      ? `<aside class="chaos-inq-hud chaos-inq-boss-hud" aria-live="polite">
          <div class="inq-boss-head">
            <strong>⚖ Lord Inquisitor · 第 ${inqRt.boss.courtStage}/6 庭 ${inqRt.boss.phase === "recess" ? "【暂时休庭大破防!】" : inqRt.boss.phase === "objection-stun" ? "【异议成立 · 审查硬直】" : ""}</strong>
            <span>${Math.round(inqRt.boss.hp)}/${inqRt.boss.maxHp} · 异议连弹 ${inqRt.boss.objectionChain}/3${v15 && v15.clock < inqRt.boss.banRelicsUntil ? ` · 🔒禁用宝具 ${(inqRt.boss.banRelicsUntil - v15.clock).toFixed(1)}s` : ""}</span>
          </div>
          <div class="inq-boss-bar"><i style="width:${Math.max(0, Math.min(100, (inqRt.boss.hp / inqRt.boss.maxHp) * 100))}%"></i></div>
          <small>${escapeHtml(inqRt.boss.lastDecreeLine)}</small>
        </aside>`
      : "";
  const chaosInqOverlayMarkup = (() => {
    if (!inqRt || mode !== "play" || !inqSnapshot) return "";
    if (inqRt.tankAuditOpen) {
      return `<div class="chaos-popup-overlay chaos-inq-overlay" role="dialog" aria-label="无牌照军用载具司法审查"><section class="chaos-popup-card">
        <header class="chaos-popup-head"><div><small>SIVI SPECIAL INQUISITION · 重型载具查封令</small><h2>「阁下是否持有西维王国认可的重型载具驾驶许可证？」</h2><p class="chaos-popup-sub">主角：「这东西是我从魔王军那里抢来的。」</p></div></header>
        <p class="chaos-popup-body">大审判官扶了扶金色单片镜：「很好。再追加一项『涉嫌非法取得军用资产』。根据西维交通与军法条令，本庭立即对无牌照 MBT-99M 实施资产保全！」</p>
        <div class="chaos-popup-options">
          <button class="chaos-choice-btn" data-inq-tank-audit="surrender-tank" type="button"><div class="chaos-choice-head"><kbd>1</kbd><strong>乖乖下车配合查封（坦克暂扣 20 秒）</strong></div><span>解锁成就《坦克没有牌照》，随后进入正常法庭答辩</span></button>
          <button class="chaos-choice-btn tone-danger" data-inq-tank-audit="refuse-tank" type="button"><div class="chaos-choice-head"><kbd>2</kbd><strong>拒绝交出坦克！（开着 MBT-99M 硬刚大审判官）</strong></div><span>追加罪名并立即开战资产保全司法 Boss 战！</span></button>
        </div></section></div>`;
    }
    if (inqRt.jurisdictionOpen) {
      return `<div class="chaos-popup-overlay chaos-inq-overlay" role="dialog" aria-label="《谁有权惩罚持灯者》司法管辖权争议"><section class="chaos-popup-card">
        <header class="chaos-popup-head"><div><small>JURISDICTION CRISIS · 罕见跨国管辖权冲突</small><h2>《谁有权惩罚持灯者》</h2><p class="chaos-popup-sub">由于两国争夺惩戒权，持灯者的审判暂时延期！</p></div><button class="town-close-btn" data-inq-close-jurisdiction="1" type="button">趁乱溜走 (Esc)</button></header>
        <div style="display:flex;flex-direction:column;gap:6px;margin:8px 0">${JURISDICTION_DISPUTE_SCRIPT.map(
          (l) => `<div class="chaos-ach-card" style="padding:7px 10px"><strong>${escapeHtml(l.speaker)}</strong> <span style="font-size:12.5px">${escapeHtml(l.line)}</span></div>`,
        ).join("")}</div>
        <p style="color:#ffd878;font-size:12px;margin:6px 0 0">✦ 系统提示：管辖权争议期间你获得了自由活动机会（解锁成就《司法管辖权之争》）！</p>
      </section></div>`;
    }
    if (inqRt.activeTrial) {
      return `<div class="chaos-popup-overlay chaos-inq-overlay" role="dialog" aria-label="西维王国特别司法机关持灯者诉讼案"><section class="chaos-popup-card">
        <header class="chaos-popup-head"><div><small>SIVI HIGH COURT · ${escapeHtml(inqSnapshot.caseNo)}</small><h2>持灯者特别诉讼案 · 当庭答辩</h2><p class="chaos-popup-sub">被告：${escapeHtml(inqSnapshot.defendant)} · 涉嫌罪名：${inqSnapshot.chargeCount} 项 · 累计欠款：${inqSnapshot.totalDebt} 珠币 · 辩护律师：${escapeHtml(inqSnapshot.defenseLawyer)}</p></div></header>
        <p class="chaos-popup-body">大审判官：「被告，你是否承认自己在近期制造了多次外交危机、科研事故，殴打北境执政官，并无牌驾驶魔王军 MBT-99M 坦克？」<br><small style="color:#ffd982">${escapeHtml(INQ_LEGAL_DISCLAIMER)}</small></p>
        ${
          input.aiTrialVerdict
            ? `<div class="chaos-ai-verdict-box" role="status"><small>✦ Workers AI 补充判词（${escapeHtml(input.aiTrialVerdict.source)}）</small><p>${escapeHtml(input.aiTrialVerdict.text)}</p></div>`
            : ""
        }
        <div class="chaos-popup-options">
          <button class="chaos-choice-btn" data-inq-plea="confess" type="button"><div class="chaos-choice-head"><kbd>1</kbd><strong>我认罪。</strong></div><span>罚缴 40% 珠币（贷款与债务依然保留！）</span></button>
          <button class="chaos-choice-btn" data-inq-plea="lawyer" type="button"><div class="chaos-choice-head"><kbd>2</kbd><strong>我要求律师。</strong></div><span>书记官：无人愿意担任！拒绝次数+1，欠款 +15 珠币</span></button>
          <button class="chaos-choice-btn" data-inq-plea="blame-serena" type="button"><div class="chaos-choice-head"><kbd>3</kbd><strong>都是塞蕾娜干的！</strong></div><span>引爆《谁有权惩罚持灯者》桌脚管辖权互怼趁乱脱身</span></button>
          <button class="chaos-choice-btn tone-danger" data-inq-plea="immunity" type="button"><div class="chaos-choice-head"><kbd>4</kbd><strong>我拥有外交豁免权！</strong></div><span>假印章当庭拆穿，追加罪名立即开打！</span></button>
          <button class="chaos-choice-btn tone-danger" data-inq-plea="trial-by-combat" type="button"><div class="chaos-choice-head"><kbd>5</kbd><strong>我要求决斗审判！</strong></div><span>开启 Lord Inquisitor 六庭 Boss 战（弹反触发『异议成立！』）</span></button>
          <button class="chaos-choice-btn tone-danger" data-inq-plea="attack-inquisitor" type="button"><div class="chaos-choice-head"><kbd>6</kbd><strong>拔剑攻击大审判官！</strong></div><span>追加第 10 项「严重扰乱司法秩序」，狂怒强化开战！</span></button>
        </div></section></div>`;
    }
    if (!inqRt.dossierOpen) return "";

    const tab = inqRt.dossierTab;
    const achOwned = save.chaos?.inqAchievements ?? [];
    let bodyHtml = "";
    if (tab === "indictment") {
      bodyHtml = `<div class="chaos-bourne-strip">
          <div><b>📋 ${escapeHtml(inqSnapshot.caseNo)}</b> · 罪名：<strong>${inqSnapshot.chargeCount}/10 项</strong> · 非法载具：<strong>${escapeHtml(inqSnapshot.illegalVehicle)}</strong></div>
          <div>💰 债务总计：<strong>${inqSnapshot.totalDebt} 珠币</strong> · 辩护律师：<strong>${escapeHtml(inqSnapshot.defenseLawyer)}</strong></div>
        </div>
        <div class="chaos-intel-row is-surge">
          <div>
            <strong>⚖ 西维军事与特别司法机关 · 实机验货快捷台</strong>
            <p style="margin:3px 0;font-size:12px">空降府邸直接揍瓦伦丁触发 30 秒动员，或直接传唤大审判官体验六项答辩 / 六庭决斗 / 塞蕾娜管辖权大战！</p>
          </div>
          <div class="chaos-intel-actions">
            <button class="chaos-mini-sell scib" data-inq-warp-manor="1" type="button">🏛 传送府邸殴打瓦伦丁</button>
            ${inqRt.mobilizationActive ? `<button class="chaos-mini-sell both" data-inq-skip-mob="1" type="button">🎺 跳过倒计时立刻放六骑破门</button>` : ""}
            <button class="chaos-mini-sell court" data-inq-summon-trial="1" type="button">⚖ 主动传唤大审判官开庭</button>
          </div>
        </div>
        ${INQ_CHARGE_CATALOG.map((chItem) => {
          const hit = inqSnapshot.charges.some((x) => x.id === chItem.id);
          return `<div class="chaos-intel-row ${hit ? "is-forbidden" : ""}">
            <div>
              <strong>${escapeHtml(chItem.title)} <em class="town-tag">${hit ? "✓ 已立案起诉" : "暂未触发"}</em></strong>
              <p style="margin:3px 0 0;font-size:12px">${escapeHtml(chItem.triggerDesc)}（法定罚金权重 ${chItem.fineWeight} 珠币）</p>
            </div>
          </div>`;
        }).join("")}`;
    } else if (tab === "forces") {
      bodyHtml = `<div class="chaos-intel-row">
          <div>
            <strong>🐎 西维皇家重骑兵团 · 六骑附魔集群编队（连弹两骑触发连锁交通事故！）</strong>
            <p style="margin:3px 0 0;font-size:12px">皇家附魔骑枪可无视坦克 APS 拦截并额外损坏履带；王旗重骑倒下后全员红眼暴怒；雷霆与霜铁撞在一起当场炸出兼容事故！</p>
          </div>
        </div>
        ${SQUADRON_ROSTER.map(
          (r) => `<div class="chaos-intel-row"><div><strong>${escapeHtml(r.name)} <em class="town-tag">${escapeHtml(r.role)}</em></strong><p style="margin:3px 0 0;font-size:12px">${escapeHtml(r.absurdity)}</p></div></div>`,
        ).join("")}`;
    } else {
      bodyHtml = `<div class="chaos-ach-grid">${INQ_ACHIEVEMENTS.map((a) => {
        const done = achOwned.includes(a.id);
        return `<div class="chaos-ach-card ${done ? "unlocked" : ""}">
          <strong>${a.badge} ${escapeHtml(a.title)} <em class="town-tag">${done ? "已解锁" : "未解锁"}</em></strong>
          <p style="margin:4px 0 0;font-size:12px;opacity:.88">${escapeHtml(a.condition)}</p>
        </div>`;
      }).join("")}</div>`;
    }

    return `<div class="chaos-bourne-overlay chaos-inq-overlay" data-inq-dossier="1" role="dialog" aria-label="CHAOS v1.5 《西维特别司法卷宗》">
      <section class="chaos-bourne-modal">
        <header class="chaos-bourne-head">
          <div>
            <small>SIVI HIGH INQUISITION · 西维特别司法卷宗 (快捷键 O · 连弹两骑撞翻编队 · 弹反大审判官喊出「异议成立！」)</small>
            <h2>《西维特别司法卷宗》 · 涉嫌罪名 ${inqSnapshot.chargeCount}/10 · 欠款 ${inqSnapshot.totalDebt} 珠币</h2>
          </div>
          <div class="chaos-intel-actions">
            <span class="town-pill">拒绝审判 ${save.chaos?.inqTrialRefusals ?? 0} 次</span>
            <button class="town-close-btn" data-inq-close="1" type="button">关闭 (O / Esc)</button>
          </div>
        </header>
        <nav class="chaos-bourne-tabs">
          <button class="chaos-bourne-tab ${tab === "indictment" ? "active" : ""}" data-inq-tab="indictment" type="button">1. 第 0001 号公诉起诉书 (${inqSnapshot.chargeCount}/10)</button>
          <button class="chaos-bourne-tab ${tab === "forces" ? "active" : ""}" data-inq-tab="forces" type="button">2. 六骑编队与大审判官档案</button>
          <button class="chaos-bourne-tab ${tab === "achievements" ? "active" : ""}" data-inq-tab="achievements" type="button">3. 司法成就 (${achOwned.length}/9)</button>
        </nav>
        <div class="chaos-bourne-body">
          <div style="font-size:11.5px;color:#ffd8a8;padding:6px 10px;border-radius:8px;background:rgba(190,46,72,0.16)">⚖ ${escapeHtml(INQ_LEGAL_DISCLAIMER)}</div>
          ${bodyHtml}
        </div>
      </section>
    </div>`;
  })();
  const chaosLabDockHud =
    scene?.started && mode === "play" && v13Rt
      ? (() => {
          const r0 = INFERIOR_RELICS.find((r) => r.id === labEquipped[0]) ?? INFERIOR_RELICS[0]!;
          const r1 = INFERIOR_RELICS.find((r) => r.id === labEquipped[1]) ?? INFERIOR_RELICS[1]!;
          const renderSlot = (r: typeof r0, slot: 0 | 1) => {
            const active = r.id === labActiveId;
            const left = Math.max(0, (v13Rt.cooldownUntil[r.id] ?? -999) - scene.clock);
            return `<button class="chaos-lab-slot ${active ? "is-active" : ""}" data-lab-slot-activate="${slot}" type="button" title="${escapeHtml(r.effectSummary)} · 副作用：${escapeHtml(r.sideEffectDesc)}"><kbd>${active ? "X" : "Z"}</kbd><div><strong>${escapeHtml(r.name)}</strong><small>${left > 0.05 ? `冷却 ${left.toFixed(1)}s` : `${r.manaCost} 光 · 就绪`}</small></div></button>`;
          };
          const resBanner = v13Rt.resonanceBanner
            ? `<div class="chaos-lab-res-pill">${escapeHtml(v13Rt.resonanceBanner)}</div>`
            : "";
          const oocBanner = labOutOfControl
            ? `<div class="chaos-lab-ooc-banner">🚨 魔法科研部门已经失去对实验的控制！（剩余 ${(v13Rt.outOfControlUntil - scene.clock).toFixed(1)}s · 每 5 秒随机自动激活！）</div>`
            : "";
          return `<aside class="chaos-lab-dock" aria-label="劣等宝具双槽">
            ${oocBanner}${resBanner}
            <div class="chaos-lab-dock-row">
              ${renderSlot(r0, 0)}
              ${renderSlot(r1, 1)}
              <button class="chaos-lab-mini-btn" data-lab-open="1" type="button">U 科研台 · ${labOdds.powerMultiplier.toFixed(2)}×</button>
            </div>
          </aside>`;
        })()
      : "";
  const chaosLabWorkbenchMarkup = (() => {
    if (!v13Rt?.workbenchOpen || mode !== "play") return "";
    const c = save.chaos;
    const tabLab = v13Rt.workbenchTab;
    const reps = c?.labInstituteRep ?? {};
    const counts = c?.labDataCounts ?? {};

    let tabBody = "";
    if (tabLab === "relics") {
      tabBody = `<div class="chaos-bourne-strip">
          <div class="chaos-gauge-box"><span>⚠ 实验不稳定度：<strong>${labOdds.instability}%</strong>（正常 ${labOdds.normalPct}% · 副作用 ${labOdds.sideEffectPct}% · 灾难 ${labOdds.catastrophePct}%）</span><div class="chaos-gauge-bar danger"><i style="width:${labOdds.instability}%"></i></div><small>${escapeHtml(labOdds.evaluationText)} · 威力倍率 <strong>${labOdds.powerMultiplier.toFixed(2)}×</strong></small></div>
          <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px">
            <button class="chaos-mini-sell ${labOdds.overload ? "both" : "scib"}" data-lab-overload="1" type="button">${labOdds.overload ? "🔥 安全限制已解除：超载运行中 (+35%威力/+30%事故)" : "⚡ 解除科研安全限制 · 超载运行"}</button>
          </div>
        </div>
        ${INFERIOR_RELICS.map((r) => {
          const unlocked = isRelicUnlocked(save, r.id);
          const inSlot0 = labEquipped[0] === r.id;
          const inSlot1 = labEquipped[1] === r.id;
          const instName = LAB_INSTITUTES.find((i) => i.id === r.instituteId)?.name ?? r.instituteId;
          return `<div class="chaos-intel-row ${r.isRoyalCopy ? "is-forbidden" : ""} ${inSlot0 || inSlot1 ? "is-surge" : ""}">
            <div>
              <strong>${r.code} · ${escapeHtml(r.name)} <em class="town-tag">${escapeHtml(instName)}</em> <em class="town-tag">威力:${escapeHtml(r.powerRating)}</em> <em class="town-tag">稳定:${escapeHtml(r.stabilityRating)}</em>${inSlot0 ? ' <em class="town-tag">✓主槽</em>' : ""}${inSlot1 ? ' <em class="town-tag">✓副槽</em>' : ""}</strong>
              <p style="margin:3px 0;font-size:12px">能力：${escapeHtml(r.effectSummary)} · <b style="color:#ff9cb5">副作用：${escapeHtml(r.sideEffectDesc)}</b></p>
              <small style="opacity:.78">消耗 ${r.manaCost} 光能 · 冷却 ${r.cooldownSec}s · ${escapeHtml(r.manualNote)}</small>
            </div>
            <div class="chaos-intel-actions">
              ${
                unlocked
                  ? `<button class="chaos-mini-sell scib" data-lab-equip="0:${escapeHtml(r.id)}" type="button">${inSlot0 ? "已在主槽" : "装入主槽 (X)"}</button><button class="chaos-mini-sell court" data-lab-equip="1:${escapeHtml(r.id)}" type="button">${inSlot1 ? "已在副槽" : "装入副槽 (Z)"}</button>`
                  : `<button class="chaos-mini-sell both" data-lab-bypass="${escapeHtml(r.id)}" type="button">无视安全审查强行领用 (不稳定+25%)</button>`
              }
            </div>
          </div>`;
        }).join("")}`;
    } else if (tabLab === "institutes") {
      tabBody = `<div class="chaos-bourne-strip">
          <div>🏛 累计试验 <strong>${c?.labUseCount ?? 0}</strong> 次 · 事故 <strong>${c?.labAccidentCount ?? 0}</strong> 起 · 共振 <strong>${c?.labResonanceCount ?? 0}</strong> 次 · 魔法债务 <strong>${c?.labDebtCoins ?? 0} 珠币</strong></div>
        </div>
        ${LAB_INSTITUTES.map((inst) => {
          const rep = Math.round(reps[inst.id] ?? 0);
          return `<div class="chaos-intel-row">
            <div>
              <strong>${escapeHtml(inst.name)} <em class="town-tag">科研声望 ${rep}</em></strong>
              <p style="margin:3px 0;font-size:12px">擅长：${escapeHtml(inst.specialty)}</p>
              <small>机构声明：${escapeHtml(inst.statement)}</small>
            </div>
            <div class="chaos-gauge-box" style="min-width:140px"><div class="chaos-gauge-bar"><i style="width:${Math.min(100, rep)}%"></i></div><small>${rep >= 35 ? "全样品高危权限已解锁" : `距最高样品门槛还差 ${Math.max(0, 35 - rep)} 声望`}</small></div>
          </div>`;
        }).join("")}`;
    } else {
      tabBody = LAB_INTEL_CATALOG.map((d) => {
        const owned = counts[d.id] ?? 0;
        const instName = LAB_INSTITUTES.find((i) => i.id === d.instituteId)?.name ?? d.instituteId;
        return `<div class="chaos-intel-row ${d.royalSensitive ? "is-forbidden" : ""}">
          <div>
            <strong>${escapeHtml(d.title)} <em class="town-tag">${escapeHtml(instName)}</em> <em class="town-tag">持有 ×${owned}</em></strong>
            <p style="margin:3px 0;font-size:12px">${escapeHtml(d.desc)}</p>
            <small>收购价 ${d.price} 珠币（一鱼两吃 ${d.price * 2} 珠币 · 失败事故报告双倍声望！）</small>
          </div>
          <div class="chaos-intel-actions">
            <button class="chaos-mini-sell scib" data-lab-sell="${escapeHtml(d.id)}:institute" type="button" ${owned > 0 ? "" : "disabled"}>提交原研所 (+${d.price})</button>
            <button class="chaos-mini-sell" data-lab-sell="${escapeHtml(d.id)}:scib" type="button" ${owned > 0 ? "" : "disabled"}>卖给 SCIB (+${d.price})</button>
            <button class="chaos-mini-sell court" data-lab-sell="${escapeHtml(d.id)}:court" type="button" ${owned > 0 ? "" : "disabled"}>交给王庭 (+${d.price})</button>
            <button class="chaos-mini-sell both" data-lab-sell="${escapeHtml(d.id)}:both" type="button" ${owned > 0 ? "" : "disabled"}>一鱼两吃 (+${d.price * 2})</button>
          </div>
        </div>`;
      }).join("");
    }

    return `<div class="chaos-bourne-overlay chaos-lab-overlay" data-lab-workbench="1" role="dialog" aria-label="CHAOS v1.3 《魔法科研装配台》">
      <section class="chaos-bourne-modal">
        <header class="chaos-bourne-head">
          <div>
            <small>EXPERIMENTAL MALPRACTICE · 劣等宝具科研装配台 (快捷键 U · X 激活 · Z 切槽)</small>
            <h2>《魔法科研装配台》 · ◈ ${save.beadCoins ?? save.beads.length} 珠币 · 科研创收 ${c?.labDataRevenue ?? 0} 珠币</h2>
          </div>
          <div class="chaos-intel-actions">
            <span class="town-pill">不稳定度 ${labOdds.instability}%</span>
            <span class="town-pill">倍率 ${labOdds.powerMultiplier.toFixed(2)}×</span>
            <button class="town-close-btn" data-lab-close="1" type="button">关闭 (U / Esc)</button>
          </div>
        </header>
        <nav class="chaos-bourne-tabs">
          <button class="chaos-bourne-tab ${tabLab === "relics" ? "active" : ""}" data-lab-tab="relics" type="button">1. 劣等宝具装配与超载 (11件)</button>
          <button class="chaos-bourne-tab ${tabLab === "institutes" ? "active" : ""}" data-lab-tab="institutes" type="button">2. 五大科研机构声望</button>
          <button class="chaos-bourne-tab ${tabLab === "data" ? "active" : ""}" data-lab-tab="data" type="button">3. 实验数据变现 (7类)</button>
        </nav>
        <div class="chaos-bourne-body">
          <div style="font-size:11.5px;color:#bde3ff;padding:6px 10px;border-radius:8px;background:rgba(98,176,255,0.12)">📜 ${escapeHtml(LAB_ETHICS_DECLARATION)}</div>
          ${tabBody}
        </div>
      </section>
    </div>`;
  })();
  const chaosLabPopupMarkup = (() => {
    const p = v13Rt?.pendingPopup;
    if (!p || mode !== "play") return "";
    if (p.kind === "crown-usurpation") {
      return `<div class="chaos-popup-overlay chaos-lab-overlay" role="dialog" aria-label="${escapeHtml(p.title)}"><section class="chaos-popup-card">
        <header class="chaos-popup-head"><div><small>ROYAL USURPATION EVENT</small><h2>${escapeHtml(p.title)}</h2><p class="chaos-popup-sub">${escapeHtml(p.subtitle)}</p></div></header>
        <p class="chaos-popup-body">${escapeHtml(p.body)}<br><strong style="color:#ffd2e4">${escapeHtml(p.serenaLine)}</strong></p>
        <div class="chaos-popup-options">
          <button class="chaos-choice-btn" data-lab-crown-choice="order-retreat" type="button"><div class="chaos-choice-head"><kbd>1</kbd><strong>「本王命令你退下。」</strong></div><span>当场拉去体验 v1.1 化身强制皇室礼仪！</span></button>
          <button class="chaos-choice-btn" data-lab-crown-choice="demand-salute" type="button"><div class="chaos-choice-head"><kbd>2</kbd><strong>「见到王室成员还不行礼？」</strong></div><span>王女不悦度 +30 · 强行吻手礼准备中</span></button>
          <button class="chaos-choice-btn tone-danger" data-lab-crown-choice="lost-brother" type="button"><div class="chaos-choice-head"><kbd>3</kbd><strong>「我是你失散多年的哥哥。」</strong></div><span>触发王权认证失败当场核爆（直进科研死屏）</span></button>
          <button class="chaos-choice-btn" data-lab-crown-choice="lab-cooperate" type="button"><div class="chaos-choice-head"><kbd>4</kbd><strong>「这是科研实验，请配合。」</strong></div><span>用一本正经的科研公文把塞蕾娜搞无语（罚 10 珠币免死）</span></button>
        </div></section></div>`;
    }
    return `<div class="chaos-popup-overlay chaos-lab-overlay" role="dialog" aria-label="${escapeHtml(p.title)}"><section class="chaos-popup-card">
      <header class="chaos-popup-head"><div><small>ROYAL INTELLECTUAL PROPERTY CONFISCATION</small><h2>${escapeHtml(p.title)}</h2><p class="chaos-popup-sub">${escapeHtml(p.subtitle)}</p></div><button class="town-close-btn" data-lab-popup-close="1" type="button">老实上交 (Space/Esc)</button></header>
      <p class="chaos-popup-body">${escapeHtml(p.body).replace(/\n/g, "<br>")}</p>
      <div class="chaos-ach-card" style="margin-bottom:8px"><strong>🌙 王庭战果</strong><p style="margin:4px 0 0">${escapeHtml(p.serenaLine)}</p></div>
      ${p.scibNote ? `<div class="chaos-ach-card"><strong>🕵 SCIB 紧急撇清声明</strong><p style="margin:4px 0 0">${escapeHtml(p.scibNote)}</p></div>` : ""}
    </section></div>`;
  })();
  const chaosTauntPill =
    v11 && v11.tauntBubble
      ? `<aside class="chaos-v11-taunt-pill" role="status">${escapeHtml(v11.tauntBubble)}</aside>`
      : "";
  const chaosGardenTrapHud =
    v11 && v11.gardenTrap
      ? v11.gardenTrap.phase === "trapped"
        ? `<aside class="chaos-v11-trap-hud ${v11.gardenTrap.parryReady ? "parry-ready" : ""}" aria-live="assertive"><strong>${v11.gardenTrap.parryReady ? "⚡ 处决落刀红光！右键极限斩网弹反！" : "🕸 花园外勤 Hit Team 收网处决中！"}</strong><span>${escapeHtml(v11.gardenTrap.line ?? "")}</span><div class="trap-bar"><i style="width:${Math.min(100, Math.round(v11.gardenTrap.progressPct * 100))}%"></i></div><small>狂按 <kbd>Space</kbd>/<kbd>Shift</kbd> 挣脱 (${v11.gardenTrap.mashCount}/${v11.gardenTrap.mashTarget}) 或卡末 0.26s <kbd>右键</kbd> 弹反！</small></aside>`
        : v11.gardenTrap.line
          ? `<aside class="chaos-v11-trap-note">${escapeHtml(v11.gardenTrap.line)}</aside>`
          : ""
      : "";
  const chaosPatrolHud =
    v11 && v11.patrol
      ? `<aside class="chaos-v11-patrol-hud ${v11.patrol.phase === "saluted" ? "saluted" : ""}" aria-live="assertive"><strong>${v11.patrol.phase === "saluted" ? "🌙 巡查满足离去 · 摸摸头 ♪" : `🌙 《若干规定》巡查倒计时 · ${v11.patrol.remainSec.toFixed(1)}s`}</strong><span>${escapeHtml(v11.patrol.line ?? "")}</span></aside>`
      : "";
  const et = v11?.etiquette ?? null;
  const chaosEtiquetteDock = et
    ? et.showLaw
      ? `<div class="chaos-decree-overlay chaos-v11-law-overlay" role="dialog" aria-label="${escapeHtml(ROYAL_RESPECT_LAW.title)}"><section class="chaos-decree-card chaos-v11-law-card"><header class="chaos-decree-head"><span class="chaos-decree-stamp">${escapeHtml(ROYAL_RESPECT_LAW.stamp)}</span><h2>${escapeHtml(ROYAL_RESPECT_LAW.title)}</h2></header><p class="chaos-decree-body">${escapeHtml(et.speakerLine)}</p><ol class="chaos-v11-law-list">${ROYAL_RESPECT_LAW.articles.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}${save.chaos?.armoredLawArticle4 ? `<li style="color:#ff90ad;font-weight:800">${escapeHtml(ROYAL_RESPECT_LAW_ARTICLE_4)}</li>` : ""}</ol><div class="chaos-decree-actions"><button class="chaos-choice-btn" data-v11-etiquette="accept-law" type="button"><div class="chaos-choice-head"><kbd>F / Space</kbd><strong>谨遵《若干规定》（拿回光刃与身高）</strong></div><span>日后遇巡查虚影 3.5 秒内按 H 叩礼可领 +1 珠币与隔空摸头</span></button><button class="chaos-choice-btn tone-danger" data-v11-etiquette="tear-law" type="button"><div class="chaos-choice-head"><kbd>2</kbd><strong>撕毁红头文件并大喊「小月鹿！」</strong></div><span>触发第三条终极裁决 · 警告：当场蒸发进死屏！</span></button></div></section></div>`
      : `<div class="chaos-v11-etiquette-dock ${et.traitorMode ? "is-traitor" : ""}" role="dialog" aria-label="月之王女强制皇室礼仪"><div class="etiquette-head"><span class="et-tag">${et.traitorMode ? "⚠ 吃里扒外 · 特级皇室清算" : "🌙 月之王女化身 · 强制皇室礼仪"}</span><small>已缴械光刃 · 身高重力压矮${et.refusals > 0 ? "（二次狠按低头警告）" : ""}</small></div><p class="etiquette-speech">${escapeHtml(et.speakerLine).replace(/\n/g, "<br>")}</p>${et.phase === "kneel-choice" ? `<div class="etiquette-actions"><button class="chaos-choice-btn" data-v11-etiquette="kiss-hand" type="button"><div class="chaos-choice-head"><kbd>H / 1</kbd><strong>恭敬跪地行吻手礼</strong></div><span>接受王女轻蔑「摸摸头 ♪」与《若干规定》</span></button><button class="chaos-choice-btn tone-danger" data-v11-etiquette="refuse" type="button"><div class="chaos-choice-head"><kbd>G / 2</kbd><strong>${et.refusals === 0 ? "呸！小月鹿休想！" : "还是不跪！再喊一遍小月鹿！"}</strong></div><span>${et.refusals === 0 ? "第 1 次拒绝：念力死按后颈再压矮 30% + 重拍脑袋" : "第 2 次拒绝：触犯第三条，当场吃月华制裁光柱"}</span></button></div>` : `<div class="etiquette-anim-bar"><span>${et.phase === "kiss-and-pat" ? "✨ 化身正在对小东西执行轻蔑摸摸头……" : et.phase === "slammed" ? "💢 月光念力正把脑袋往地板死按……" : "⚡ 银月制裁光柱蓄能完毕……"}</span></div>`}</div>`
    : "";
  const chaosSerenaBanner =
    ch && ch.serenaBanner
      ? `<aside class="chaos-serena-grudge-banner" aria-live="assertive">${escapeHtml(ch.serenaBanner)}</aside>`
      : "";
  const chaosFakeEndingBanner =
    ch && ch.fakeEndingText
      ? `<aside class="chaos-fake-ending-banner" aria-live="assertive"><small>PROLOGUE COMPLETE · 假的</small><strong>${escapeHtml(ch.fakeEndingText)}</strong></aside>`
      : "";
  const chaosMutatorPill =
    ch && ch.mutator && !isTownHere
      ? `<aside class="chaos-mutator-pill" aria-label="数值策划房间双刃词条"><strong>⚠ ${escapeHtml(ch.mutator.name)}</strong><span>${escapeHtml(ch.mutator.perk)} · <b>${escapeHtml(ch.mutator.curse)}</b></span></aside>`
      : "";
  const chaosHotfixBanner =
    ch && ch.hotfix && !townCombatHud && !roomBanner
      ? `<aside class="chaos-hotfix-banner" aria-live="polite"><span class="chaos-hf-tag">${escapeHtml(ch.hotfix.tag)}</span><strong>${escapeHtml(ch.hotfix.title)}</strong><span class="chaos-hf-detail">${escapeHtml(ch.hotfix.detail)} · 剩余 ${ch.hotfix.remainSec.toFixed(1)}s</span></aside>`
      : "";
  const chaosLoanHud =
    ch && ch.loan?.active
      ? `<aside class="chaos-loan-hud ${ch.loan.defaulted ? "defaulted" : ""}" aria-live="assertive"><strong>${ch.loan.defaulted ? "🐎 露珠高利贷已逾期！西维讨债重骑兵破门突袭中！" : `💸 露珠高利贷还债倒计时 · ${ch.loan.remainingSec.toFixed(1)}s`}</strong><span>${ch.loan.defaulted ? "每 6 秒遭重骑兵跨区讨债冲击，立刻击杀敌人结束战斗！" : "逾期未胜出战斗，西维王国重骑兵将直接跨区破门追债！"}</span></aside>`
      : "";
  const chaosWhiteoutMarkup =
    ch && (ch.whiteoutAlpha ?? 0) > 0.01
      ? `<div class="chaos-whiteout-flash" style="opacity:${Math.min(1, ch.whiteoutAlpha ?? 0)}" aria-hidden="true"></div>`
      : "";
  const chaosDecreeMarkup =
    ch && ch.decreePopup
      ? `<div class="chaos-decree-overlay" role="dialog" aria-label="${escapeHtml(ch.decreePopup.title)}"><section class="chaos-decree-card"><header class="chaos-decree-head"><span class="chaos-decree-stamp">${escapeHtml(ch.decreePopup.stamp)}</span><h2>${escapeHtml(ch.decreePopup.title)}</h2></header><p class="chaos-decree-body">${escapeHtml(ch.decreePopup.body)}</p><div class="chaos-decree-actions"><button class="chaos-choice-btn tone-danger" data-chaos-decree-ack="1" type="button"><div class="chaos-choice-head"><kbd>F / Space</kbd><strong>收到！（反正我也不守规矩）</strong></div><span>关闭王庭废律通告，准备迎接精灵跨界狂潮</span></button></div></section></div>`
      : "";
  const pulseRt = input.worldPulse ?? null;
  const pulseSnap = getWorldPulseSnapshot();
  const pulseHandle = scene?.started ? ensurePulseHandle(save) : "持灯者 #0000";
  const resolvedMutator = resolveActiveDailyMutator(
    input.liveOps ?? pulseSnap.cloudState?.liveOps ?? null,
  );
  const activeDailyMutator = resolvedMutator.mutator;
  const chaosMutatorBadge =
    scene?.started && mode === "play" && activeDailyMutator
      ? `<span class="relic-badge chaos-mutator-top-badge" data-mutator-open="1" role="button" tabindex="0" title="今日全服政令：${escapeHtml(activeDailyMutator.title)} · 增益：${escapeHtml(activeDailyMutator.buffText)} · 代价：${escapeHtml(activeDailyMutator.curseText)}">${activeDailyMutator.badge} 今日政令</span>`
      : "";
  const chaosPulseBadge =
    scene?.started && mode === "play"
      ? `${chaosMutatorBadge}<span class="relic-badge chaos-pulse-badge" data-pulse-open="1" role="button" tabindex="0" title="本源大陆灾情日报（按 P 打开）">🌐 全服(${pulseSnap.summary.totalDeaths})</span>`
      : "";
  const chaosGravestoneHud =
    scene?.started && mode === "play" && input.nearbyGravestone
      ? (() => {
          const ep = input.nearbyGravestone!.epitaph;
          const text = formatPresetEpitaph(ep.templateId, ep.subjectId, ep.actionId);
          const already = !!pulseRt?.mournedIds?.[ep.id];
          return `<aside class="chaos-gravestone-hud" aria-live="polite"><strong>🪦 ${escapeHtml(ep.handle)} 留下的雾中遗言</strong><p>「${escapeHtml(text)}」</p><span>${already ? `🕯 已献上默哀（${ep.mourns}）` : `按 F 献上默哀 · 当前 🕯 ${ep.mourns}`}</span></aside>`;
        })()
      : "";
  const chaosHotspotHud =
    scene?.started && mode === "play" && input.nearbyHotspot && !input.nearbyGravestone
      ? (() => {
          const hs = input.nearbyHotspot!.hotspot;
          const causeText =
            DEATH_CAUSE_LABELS[hs.topCause as keyof typeof DEATH_CAUSE_LABELS] ??
            hs.topCause;
          return `<aside class="chaos-hotspot-hud" aria-live="polite"><strong>⚠ 危险区域：24h 内此片区已阵亡 ${hs.count} 位持灯者</strong><span>头号死因：${escapeHtml(causeText)}</span></aside>`;
        })()
      : "";
  const chaosLateNightBanner =
    scene?.started && mode === "play" && input.lateNightBanner
      ? `<aside class="chaos-latenight-banner" role="status"><strong>${escapeHtml(input.lateNightBanner.title)}</strong><span>${escapeHtml(input.lateNightBanner.line)}</span></aside>`
      : "";
  const af = mode === "play" ? input.astralFlash : null;
  const chaosAstralFlashMarkup = af
    ? `<div class="chaos-astral-flash-edge" aria-hidden="true"></div><aside class="chaos-astral-ticker" role="status">${escapeHtml(af.text)}</aside>`
    : "";
  const chaosGhostRacePill =
    scene?.started && mode === "play" && input.ghostRaceHud
      ? (() => {
          const g = input.ghostRaceHud!;
          const sign = g.deltaSec <= 0 ? "领先" : "落后";
          const val = Math.abs(g.deltaSec).toFixed(1);
          return `<aside class="chaos-ghost-race-pill ${g.deltaSec <= 0 ? "is-ahead" : "is-behind"}" aria-live="polite"><span>👻 ${escapeHtml(g.arenaLabel)} vs ${escapeHtml(g.rivalHandle)}（${escapeHtml(g.modeLabel)}）</span><b>${sign} ${val}s ${escapeHtml(g.icon)}</b></aside>`;
        })()
      : "";
  const chaosPulseModalMarkup = (() => {
    if (!pulseRt?.open || mode !== "play") return "";
    const activeTab = pulseRt.tab;
    const sum = pulseSnap.summary;
    const telSnap = pulseSnap.telemetry;
    const myTel = ensurePlayerTelemetry(save);
    const unlockedIds = getAllUnlockedAchievementIds(save);
    const unlockedSet = new Set(unlockedIds);
    const fmtDuration = (sec: number) => {
      const s = Math.max(0, Math.round(sec));
      if (s < 60) return `${s}s`;
      const m = Math.floor(s / 60);
      const r = s % 60;
      if (m < 60) return `${m}m${r > 0 ? `${r}s` : ""}`;
      const h = Math.floor(m / 60);
      return `${h}h${m % 60}m`;
    };
    const relicNameById = new Map<string, string>(
      INFERIOR_RELICS.map((r) => [r.id, r.name]),
    );
    const catMeta: Record<string, { label: string; cls: string }> = {
      bourne: { label: "v1.2 谍影", cls: "cat-bourne" },
      armored: { label: "v1.4 装甲", cls: "cat-armored" },
      inquisition: { label: "v1.5 审判", cls: "cat-inq" },
      core: { label: "v1.7 核心", cls: "cat-core" },
    };

    const telemetryBodyHtml = (() => {
      const gc = telSnap?.counters ?? {};
      const mc = myTel.counters;
      const gPlayers = telSnap?.totalPlayers ?? 0;
      const gParryTry = gc.parryAttempts ?? 0;
      const gParryOk = gc.parrySuccesses ?? 0;
      const gParryRate = gParryTry > 0 ? Math.round((gParryOk / gParryTry) * 100) : 0;
      const mParryTry = mc.parryAttempts ?? 0;
      const mParryOk = mc.parrySuccesses ?? 0;
      const mParryRate = mParryTry > 0 ? Math.round((mParryOk / mParryTry) * 100) : 0;
      const gAvg = (k: string) =>
        gPlayers > 0 ? Math.round(((gc[k] ?? 0) / gPlayers) * 10) / 10 : 0;

      const metricRows: Array<[string, string, number, number]> = [
        ["⚔ 普攻挥剑", "attacks", mc.attacks ?? 0, gc.attacks ?? 0],
        ["🛡 精准弹反", "parrySuccesses", mParryOk, gParryOk],
        ["💨 闪避冲刺", "dashes", mc.dashes ?? 0, gc.dashes ?? 0],
        ["⚡ Q 折光穿枝", "skillQ", mc.skillQ ?? 0, gc.skillQ ?? 0],
        ["🌿 E 藤芽升锋", "skillE", mc.skillE ?? 0, gc.skillE ?? 0],
        ["💧 R 露华回旋", "skillR", mc.skillR ?? 0, gc.skillR ?? 0],
        ["🧪 劣等宝具激活", "relicActivations", mc.relicActivations ?? 0, gc.relicActivations ?? 0],
        ["💥 宝具实验事故", "relicAccidents", mc.relicAccidents ?? 0, gc.relicAccidents ?? 0],
        ["📡 开源连招泄露", "enemyMacroLeaks", mc.enemyMacroLeaks ?? 0, gc.enemyMacroLeaks ?? 0],
        ["🚜 坦克登车驾驶", "tankMounts", mc.tankMounts ?? 0, gc.tankMounts ?? 0],
        ["😜 G 键挑衅王女", "serenaTaunts", mc.serenaTaunts ?? 0, gc.serenaTaunts ?? 0],
        ["🛸 激怒浮空艇洗地", "airshipProvoked", mc.airshipProvoked ?? 0, gc.airshipProvoked ?? 0],
      ];

      const gQ = gc.skillQ ?? 0;
      const gE = gc.skillE ?? 0;
      const gR = gc.skillR ?? 0;
      const skillTotal = Math.max(1, gQ + gE + gR);
      const qPct = Math.round((gQ / skillTotal) * 100);
      const ePct = Math.round((gE / skillTotal) * 100);
      const rPct = Math.max(0, 100 - qPct - ePct);

      const topRelics = (telSnap?.relicUses ?? []).slice(0, 6);
      const relicMax = Math.max(1, ...topRelics.map((r) => r.count));
      const bossEntries = (
        Object.keys(TELEMETRY_BOSS_LABELS) as TelemetryBossKey[]
      ).map((id) => {
        const gCount =
          telSnap?.bossKills.find((b) => b.id === id)?.count ?? 0;
        const mCount = myTel.bossKills[id] ?? 0;
        return { id, label: TELEMETRY_BOSS_LABELS[id], gCount, mCount };
      });
      const zoneEntries = (
        Object.keys(TELEMETRY_ZONE_LABELS) as TelemetryZoneKey[]
      ).map((zone) => {
        const gSec = telSnap?.zoneSec.find((z) => z.zone === zone)?.sec ?? 0;
        const mSec = myTel.zoneSec[zone] ?? 0;
        return { zone, label: TELEMETRY_ZONE_LABELS[zone], gSec, mSec };
      });
      const zoneMax = Math.max(1, ...zoneEntries.map((z) => z.gSec));

      return `<div class="pulse-stat-grid" style="margin-bottom:10px">
        <div class="pulse-stat-card"><small>参测持灯者 / 批次</small><strong>${gPlayers} 人 / ${telSnap?.totalBatches ?? 0}</strong></div>
        <div class="pulse-stat-card"><small>全服累计游玩 / 我的</small><strong>${fmtDuration(telSnap?.totalPlaySec ?? 0)} / ${fmtDuration(myTel.playSec)}</strong></div>
        <div class="pulse-stat-card"><small>全服弹反率 / 我的</small><strong>${gParryRate}% / ${mParryRate}%</strong></div>
        <div class="pulse-stat-card"><small>最高无限连 / 最高连斩</small><strong>${Math.max(telSnap?.records.maxComboChains ?? 0, myTel.maxComboMacroChains)} 连 / ${Math.max(telSnap?.records.maxKillStreak ?? 0, myTel.maxKillStreak)} 斩</strong></div>
      </div>
      <div class="pulse-telemetry-grid">
        <section class="pulse-telemetry-panel">
          <h4>🔥 高频操作热力（我的 / 全服均 · 全服总）</h4>
          <div class="pulse-telemetry-list">${metricRows
            .map(
              ([label, key, mine, glob]) =>
                `<div class="pulse-tel-row"><span>${label}</span><b>我 ${mine} · 均 ${gAvg(key)} · 总 ${glob}</b></div>`,
            )
            .join("")}</div>
          <div class="pulse-skill-split">
            <small>Q / E / R 全服技能偏好：Q ${qPct}% · E ${ePct}% · R ${rPct}%</small>
            <div class="pulse-skill-bar" aria-hidden="true">
              <i class="sk-q" style="width:${qPct}%"></i>
              <i class="sk-e" style="width:${ePct}%"></i>
              <i class="sk-r" style="width:${rPct}%"></i>
            </div>
          </div>
        </section>
        <section class="pulse-telemetry-panel">
          <h4>🧪 劣等宝具使用 Top 6</h4>
          ${
            topRelics.length === 0
              ? `<p class="pulse-empty">暂无全服宝具上报（按 R / F 激活后将自动同步）</p>`
              : topRelics
                  .map(
                    (r) => `<div class="pulse-bar-row"><div><span>${escapeHtml(relicNameById.get(r.id) ?? r.id)}</span><b>${r.count} 次 (我 ${myTel.relicUses[r.id] ?? 0})</b></div><div class="pulse-death-bar"><i style="width:${Math.max(6, Math.round((r.count / relicMax) * 100))}%"></i></div></div>`,
                  )
                  .join("")
          }
          <h4 style="margin-top:10px">🗺 五区滞留热力 & Boss 讨伐</h4>
          <div class="pulse-telemetry-list">${zoneEntries
            .map(
              (z) =>
                `<div class="pulse-bar-row"><div><span>${z.label}</span><b>全服 ${fmtDuration(z.gSec)} · 我 ${fmtDuration(z.mSec)}</b></div><div class="pulse-death-bar"><i style="width:${z.gSec > 0 ? Math.max(4, Math.round((z.gSec / zoneMax) * 100)) : 0}%"></i></div></div>`,
            )
            .join("")}</div>
          <div class="pulse-boss-chips">${bossEntries
            .map(
              (b) =>
                `<span class="pulse-boss-chip">${escapeHtml(b.label)}：全服 ${b.gCount}（我 ${b.mCount}）</span>`,
            )
            .join("")}</div>
        </section>
      </div>
      ${(() => {
        const regions = pulseSnap.cloudState?.regions ?? [];
        return `<section class="pulse-telemetry-panel" style="margin-top:8px">
          <h4>🌍 全球受苦大区 Top 6（零 IP · 仅国家/地区码匿名聚合）</h4>
          ${
            regions.length === 0
              ? `<p class="pulse-empty">尚无地区统计样本，上报操作遥测后将在此自动汇集。</p>`
              : `<div class="pulse-region-grid">${regions
                  .map(
                    (rg) => `<div class="pulse-region-card"><strong>${escapeHtml(formatRegionLabel(rg.country))}</strong><span>${rg.players} 人 · 动作 ${rg.actions} · 弹反率 ${rg.parryRate}%</span><small>开罐 ${rg.canOpeners} 次 · 热门 ${escapeHtml(relicNameById.get(rg.topRelic) ?? rg.topRelic)}</small></div>`,
                  )
                  .join("")}</div>`
          }
        </section>`;
      })()}`;
    })();

    const achievementsBodyHtml = (() => {
      const totalAch = UNIFIED_ACHIEVEMENT_CATALOG.length;
      const doneCount = unlockedIds.length;
      const pctDone = totalAch > 0 ? Math.round((doneCount / totalAch) * 100) : 0;
      const totalPlayers = telSnap?.totalPlayers ?? 0;
      return `<div class="pulse-ach-summary">
        <div>
          <strong>🏆 个人成就进度：${doneCount} / ${totalAch}（${pctDone}%）</strong>
          <small>统一汇集 v1.2 谍影 · v1.4 装甲 · v1.5 审判 · v1.7 核心操作，全服解锁率按 ${totalPlayers} 名持灯者去重计算</small>
        </div>
        <div class="pulse-death-bar" style="margin-top:6px"><i style="width:${pctDone > 0 ? Math.max(4, pctDone) : 0}%"></i></div>
      </div>
      <div class="pulse-ach-grid">${UNIFIED_ACHIEVEMENT_CATALOG.map((ach) => {
        const unlocked = unlockedSet.has(ach.id);
        const stat = telSnap?.achievements[ach.id];
        const globPct = stat?.pct ?? 0;
        const globCnt = stat?.count ?? 0;
        const rarity = formatAchievementRarity(globPct);
        const cat = catMeta[ach.category] ?? catMeta.core;
        return `<article class="pulse-ach-card ${unlocked ? "is-unlocked" : "is-locked"}">
          <div class="pulse-ach-head">
            <span class="pulse-ach-title">${ach.badge} ${escapeHtml(ach.title)}</span>
            <span class="pulse-ach-cat ${cat.cls}">${cat.label}</span>
          </div>
          <p class="pulse-ach-desc">${escapeHtml(ach.desc)}</p>
          <div class="pulse-ach-foot">
            <span class="pulse-ach-state">${unlocked ? "✅ 已解锁" : "🔒 未解锁"}</span>
            <span class="pulse-rarity-pill pulse-rarity-${rarity.tier}">全服 ${globPct}% (${globCnt}) · ${rarity.label}</span>
          </div>
          <div class="pulse-death-bar pulse-rarity-bar"><i style="width:${globPct > 0 ? Math.max(2, Math.min(100, globPct)) : 0}%"></i></div>
        </article>`;
      }).join("")}</div>`;
    })();

    const cloudState = pulseSnap.cloudState;
    const coinBalance = save.beadCoins ?? save.beads.length;
    const cardTheme: CardTheme = pulseRt.cardTheme === "cyber" ? "cyber" : "wanted";
    const exchangeBodyHtml = (() => {
      const qty = Math.max(1, Math.min(50, Number(pulseRt.exchangeQty ?? 5) || 5));
      const buyTaxPct = exSnap.buyTaxPct ?? exSnap.taxPct ?? 8;
      const sellTaxPct = exSnap.sellTaxPct ?? exSnap.taxPct ?? 8;
      const buyCost = computeBuyBeadsCost(qty, exSnap.rate, buyTaxPct / 100);
      const sellReceive = computeSellBeadsReceive(qty, exSnap.rate, sellTaxPct / 100);
      const maxBuyStars = computeMaxBuyStars(coinBalance, exSnap.rate, buyTaxPct / 100);
      const avgCost = Number(exSnap.wallet.avgCost ?? 0);
      const realizedPnl = Math.round(Number(exSnap.wallet.realizedPnl ?? 0));
      const unrealizedPnl =
        starBalance > 0 && avgCost > 0
          ? Math.round((exSnap.sellRate - avgCost) * starBalance)
          : 0;
      const unrealizedPct =
        starBalance > 0 && avgCost > 0
          ? Math.round(((exSnap.sellRate - avgCost) / avgCost) * 1000) / 10
          : 0;
      const nowMs = Date.now();
      const activeWin = exSnap.taxWindow && exSnap.taxWindow.expiresAt > nowMs ? exSnap.taxWindow : null;
      const winLeftSec = activeWin ? Math.max(0, Math.ceil((activeWin.expiresAt - nowMs) / 1000)) : 0;
      const instTrades = exSnap.institutionTrades ?? [];
      const pnlLeaders = exSnap.pnlLeaders ?? { gurus: [], donors: [] };
      const selectedTarget = (pulseRt.contractTarget as CalamityContractTarget | undefined) ?? "serena-can-opener";
      const stake = Math.max(2, Math.min(10, Number(pulseRt.contractStake ?? 2) || 2));
      const ac = exSnap.activeContract;
      const acLeftSec = ac ? Math.max(0, Math.ceil((ac.expiresAt - nowMs) / 1000)) : 0;
      const topMovers = Object.values(exSnap.intelQuotes ?? {})
        .filter((q) => q.status !== "normal")
        .sort((a, b) => Math.abs(b.mult - 1) - Math.abs(a.mult - 1))
        .slice(0, 6);
      return `<div class="pulse-exchange-grid">
        <section class="pulse-exchange-card">
          <div class="pulse-faction-head">
            <strong>💱 星痕外汇交易所 · 连续做市（中位数 M2 锚定）</strong>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span>✦ 我的星痕：<b>${starBalance}</b> · ◈ 珠币：<b>${coinBalance}</b></span>
              <a class="btn chaos-mini-btn pulse-public-market-link" href="${escapeHtml(resolveEdgeEndpointBase())}/market" target="_blank" rel="noopener noreferrer">🌐 独立行情大屏 ↗</a>
            </div>
          </div>
          <div class="pulse-exchange-rate-row">
            <div>
              <strong style="font-size:17px;color:#ffe494">1 ✦ = ${exSnap.rate} 珠币</strong>
              <small style="display:block;opacity:.82">买入含 ${buyTaxPct}% 税 ≈ ${exSnap.buyRate} 珠 · 卖出含 ${sellTaxPct}% 税 ≈ ${exSnap.sellRate} 珠 · 中枢 ${exSnap.fairRate ?? exSnap.rate} 珠 (${exSnap.activeHolders} 人)</small>
            </div>
            ${buildMiniSparklineSvg(exSnap.ticks)}
          </div>
          <div class="pulse-pnl-strip">
            <span>持仓均价：<b>${avgCost > 0 ? `${avgCost.toFixed(1)} 珠` : "空仓"}</b></span>
            <span class="${unrealizedPnl > 0 ? "pulse-pnl-pos" : unrealizedPnl < 0 ? "pulse-pnl-neg" : ""}">浮动盈亏：<b>${starBalance > 0 && avgCost > 0 ? `${unrealizedPnl >= 0 ? "+" : ""}${unrealizedPnl} 珠 (${unrealizedPct >= 0 ? "+" : ""}${unrealizedPct}%)` : "--"}</b></span>
            <span class="${realizedPnl > 0 ? "pulse-pnl-pos" : realizedPnl < 0 ? "pulse-pnl-neg" : ""}">累计交割：<b>${realizedPnl >= 0 ? "+" : ""}${realizedPnl} 珠</b></span>
          </div>
          ${
            !exSnap.wallet.bonusClaimed && starBalance === 0
              ? `<div style="margin:6px 0"><button class="btn chaos-mini-btn pulse-bonus-btn" data-ex-claim-bonus="1" type="button">🎁 领取央行开户体验金 (+2 ✦ · 限 1 次)</button></div>`
              : ""
          }
          ${
            activeWin
              ? `<div class="pulse-tax-window"><strong>${escapeHtml(activeWin.title)} <em>${escapeHtml(activeWin.badge)} · 剩余 ${winLeftSec}s</em></strong><small>买税 ${buyTaxPct}% / 卖税 ${sellTaxPct}% · ${escapeHtml(activeWin.note)}</small></div>`
              : ""
          }
          <p class="pulse-exchange-headline">🏦 央行公报：${escapeHtml(exSnap.headline)}</p>
          <div class="pulse-cloud-row">
            <span>数量：</span>
            ${[1, 5, 10]
              .map(
                (q) =>
                  `<button class="btn chaos-mini-btn ${qty === q ? "is-active" : ""}" data-ex-qty="${q}" type="button">${q} ✦</button>`,
              )
              .join("")}
            <button class="btn primary chaos-mini-btn" data-ex-buy="${qty}" type="button" ${coinBalance < buyCost ? "disabled" : ""}>买 ${qty} ✦ (-${buyCost} 珠)</button>
            <button class="btn chaos-mini-btn" data-ex-sell="${qty}" type="button" ${starBalance < qty ? "disabled" : ""}>卖 ${qty} ✦ (+${sellReceive} 珠)</button>
          </div>
          <div class="pulse-cloud-row" style="margin-top:6px">
            <button class="btn chaos-mini-btn" data-ex-buy="${maxBuyStars}" type="button" ${maxBuyStars <= 0 ? "disabled" : ""}>⚡ 最大买入 (${maxBuyStars} ✦)</button>
            <button class="btn chaos-mini-btn" data-ex-sell="${starBalance}" type="button" ${starBalance <= 0 ? "disabled" : ""}>💸 全部清仓 (${starBalance} ✦)</button>
          </div>
          ${pulseRt.exchangeMessage ? `<p class="pulse-exchange-msg">${escapeHtml(pulseRt.exchangeMessage)}</p>` : ""}
        </section>

        <section class="pulse-exchange-card">
          <div class="pulse-faction-head">
            <strong>🎲 单局灾难对赌期权（做空自己 · 3 分钟结算）</strong>
            <span>赔率随全服 24h 死因冷热门实时浮动</span>
          </div>
          ${
            ac
              ? `<div class="pulse-contract-active">
                  <strong>📜 合约生效中：${escapeHtml(CALAMITY_TARGETS.find((t) => t.id === ac.target)?.label ?? ac.target)}</strong>
                  <p>押注 <b>${ac.stake} ✦</b> · 赔率 <b>${ac.odds}×</b> · 命中赔付 <b>${ac.potentialPayout} ✦</b> · 剩余 <b>${acLeftSec}s</b></p>
                  <small>提示：请在倒计时内精准死于上述标的死因，立即自动结算星痕并向全服闪烁快讯！</small>
                </div>`
              : `<div class="pulse-contract-targets">
                  ${CALAMITY_TARGETS.map((t) => {
                    const odds = exSnap.targetOdds?.[t.id] ?? t.baseOdds;
                    const active = selectedTarget === t.id;
                    return `<button class="pulse-target-btn ${active ? "is-active" : ""}" data-contract-target="${t.id}" type="button" title="${escapeHtml(t.desc)}">${t.emoji} ${escapeHtml(t.label)} <b>${odds}×</b></button>`;
                  }).join("")}
                </div>
                <div class="pulse-cloud-row" style="margin-top:8px">
                  <span>押注额：</span>
                  ${[2, 5, 10]
                    .map(
                      (st) =>
                        `<button class="btn chaos-mini-btn ${stake === st ? "is-active" : ""}" data-contract-stake="${st}" type="button">${st} ✦</button>`,
                    )
                    .join("")}
                  <button class="btn primary chaos-mini-btn" data-contract-open="1" type="button" ${starBalance < stake ? "disabled" : ""}>✍ 签发对赌 (${stake} ✦ → 赢 ${Math.round(stake * (exSnap.targetOdds?.[selectedTarget] ?? 2.2))} ✦)</button>
                </div>`
          }
        </section>
      </div>
      <section class="pulse-telemetry-panel" style="margin-top:10px">
        <h4>🏦 机构龙虎榜成交流水（五大机构每 10 分钟自动操盘 · 最近 6 笔大单）</h4>
        <div class="pulse-inst-tape">
          ${
            instTrades.length === 0
              ? `<p class="pulse-empty">五大机构正于幕后备战下一轮 10 分钟自动扫盘（西维财政部 / 塞蕾娜私房钱 / SCIB / 黑市暗庄 / 科研基金）</p>`
              : instTrades
                  .map((tr) => {
                    const dirCls = tr.direction === "buy" ? "is-buy" : "is-sell";
                    const dirTxt = tr.direction === "buy" ? `买入 +${tr.starAmount} ✦` : `抛售 -${tr.starAmount} ✦`;
                    const hhmm = new Date(tr.createdAt).toLocaleTimeString("zh-CN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    });
                    return `<div class="pulse-inst-row">
                      <div class="pulse-inst-meta">
                        <strong>${escapeHtml(tr.badge)} ${escapeHtml(tr.institutionName)}</strong>
                        <span class="pulse-inst-dir ${dirCls}">${dirTxt} @ ${tr.rate} 珠${tr.intelId ? ` · 📜 ${escapeHtml(tr.intelId)}` : ""}</span>
                        <small>${escapeHtml(hhmm)}</small>
                      </div>
                      <p class="pulse-inst-reason">${escapeHtml(tr.reason)}</p>
                    </div>`;
                  })
                  .join("")
          }
        </div>
      </section>
      <section class="pulse-telemetry-panel" style="margin-top:10px">
        <h4>🏆 炒汇股神 / 慈善韭菜榜（已实现盈亏）</h4>
        <div class="pulse-pnl-leaders">
          ${
            pnlLeaders.gurus.length === 0 && pnlLeaders.donors.length === 0
              ? `<p class="pulse-empty">尚无已交割盈亏榜——低买高卖星痕即可争夺《股神》或《慈善韭菜》席位！</p>`
              : [
                  ...pnlLeaders.gurus.map(
                    (g) => `<div class="pulse-pnl-row is-guru"><span>👑 ${escapeHtml(g.handle)} · 股神</span><b class="pulse-pnl-pos">+${g.realizedPnl} 珠</b></div>`,
                  ),
                  ...pnlLeaders.donors.map(
                    (d) => `<div class="pulse-pnl-row is-donor"><span>🥬 ${escapeHtml(d.handle)} · 慈善韭菜</span><b class="pulse-pnl-neg">${d.realizedPnl} 珠</b></div>`,
                  ),
                ].join("")
          }
        </div>
      </section>
      <section class="pulse-telemetry-panel" style="margin-top:10px">
        <h4>📊 全服 2 小时情报供需曲线（热门跳水 -45% · 稀缺飙升 ×2.0）</h4>
        <div class="pulse-intel-market-list">
          ${
            topMovers.length === 0
              ? `<p class="pulse-empty">当前全服情报供需平衡</p>`
              : topMovers
                  .map(
                    (q) =>
                      `<div class="pulse-intel-quote ${q.status === "oversupply" ? "is-down" : "is-up"}"><b>${escapeHtml(q.intelId)}</b><span>×${q.mult.toFixed(2)}（2h 成交 ${q.trades2h} 笔）</span><small>${escapeHtml(q.note)}</small></div>`,
                  )
                  .join("")
          }
        </div>
      </section>
      <section class="pulse-telemetry-panel" style="margin-top:10px">
        <div class="pulse-faction-head">
          <h4>💼 三大资本基金与实体杠杆潮汐（星痕 ✦ 唯一清算本位 · 拆借利率 ${exSnap.funds?.borrowRatePct ?? 0.25}%/10m）</h4>
          <span>总锁仓 <b>${exSnap.funds?.totalAumStars ?? 0} ✦</b></span>
        </div>
        ${
          (exSnap.funds?.list?.length ?? 0) > 0
            ? `<div class="pulse-capital-bar" aria-label="三大基金资本分布">${exSnap.funds!.list
                .map(
                  (f) =>
                    `<i style="width:${Math.max(10, f.weightPct)}%;background:${escapeHtml(f.color)}">${escapeHtml(f.badge)} ${escapeHtml(f.fundId)} ${f.weightPct}%</i>`,
                )
                .join("")}</div>
              <div class="pulse-funds-grid">${exSnap.funds!.list
                .map((f) => {
                  const pos = exSnap.funds?.positions?.[f.fundId];
                  const heldSh = pos?.shares ?? 0;
                  const heldVal = pos?.valueStars ?? 0;
                  const unPnl = pos?.unrealizedPnlStars ?? 0;
                  const redPreview = heldSh > 0 ? previewFundRedeem(heldSh, f.nav, exSnap.sellRate, f.redFeePct / 100) : null;
                  const peers = (["sivi-bond", "cold-arb", "abyss-vc"] as CapitalFundId[]).filter((id) => id !== f.fundId);
                  return `<article class="pulse-fund-card ${f.halted ? "pulse-fund-halted" : ""}">
                    <div class="pulse-faction-head">
                      <strong>${escapeHtml(f.badge)} ${escapeHtml(f.name)}</strong>
                      <span class="${f.lastReturnPct >= 0 ? "pulse-pnl-pos" : "pulse-pnl-neg"}">${f.lastReturnPct >= 0 ? "+" : ""}${f.lastReturnPct}%</span>
                    </div>
                    <div class="pulse-fund-metrics">
                      <div><b>NAV ${f.nav.toFixed(4)} ✦</b><small>AUM ${f.aumStars} ✦ (${f.weightPct}%) · 申${f.subFeePct}%/赎${f.redFeePct}%</small></div>
                      ${buildFundNavMiniSvg(f.ticks, f.color)}
                    </div>
                    <small class="pulse-fund-reason">${f.halted ? "⛔ 触发暴跌熔断 · 暂停申购（开放赎回逃生） · " : ""}${escapeHtml(f.lastReason)}</small>
                    <div class="pulse-fund-pos">
                      <span>持仓：<b>${heldSh.toFixed(2)} 份</b>（估值 ${heldVal.toFixed(2)} ✦${heldSh > 0 ? ` · ${unPnl >= 0 ? "+" : ""}${unPnl.toFixed(2)} ✦` : ""}）</span>
                    </div>
                    <div class="pulse-cloud-row">
                      <button class="btn chaos-mini-btn" data-fund-sub="${f.fundId}:1" type="button" ${f.halted || starBalance < 1 ? "disabled" : ""}>申 1 ✦</button>
                      <button class="btn chaos-mini-btn" data-fund-sub="${f.fundId}:5" type="button" ${f.halted || starBalance < 5 ? "disabled" : ""}>申 5 ✦</button>
                      <button class="btn chaos-mini-btn" data-fund-redeem="${f.fundId}:50" type="button" ${heldSh <= 0.001 ? "disabled" : ""}>赎 50%</button>
                      <button class="btn chaos-mini-btn" data-fund-redeem="${f.fundId}:100" type="button" ${heldSh <= 0.001 ? "disabled" : ""}>全赎${redPreview ? ` (${redPreview.wholeStars}✦+${redPreview.beadRefund}◈)` : ""}</button>
                    </div>
                    ${
                      heldSh > 0.001
                        ? `<div class="pulse-cloud-row" style="margin-top:4px">${peers
                            .map(
                              (pid) =>
                                `<button class="btn chaos-mini-btn" data-fund-switch="${f.fundId}:${pid}:100" type="button">🔁 转投 ${pid} (0.3%费)</button>`,
                            )
                            .join("")}</div>`
                        : ""
                    }
                  </article>`;
                })
                .join("")}</div>`
            : `<p class="pulse-empty">资本基金池正在与 Cloudflare D1 同步建档……</p>`
        }
      </section>
      <section class="pulse-telemetry-panel" style="margin-top:10px">
        <h4>🏦 五大实体实时资产负债表与强平猎杀雷达（杠杆 &ge; 1.95&times; 亮红灯 · &ge; 2.50&times; 爆仓甩卖）</h4>
        <div class="pulse-entities-grid">
          ${
            (exSnap.funds?.entities?.length ?? 0) === 0
              ? `<p class="pulse-empty">正在拉取五大实体 D1 资产负债表……</p>`
              : exSnap.funds!.entities
                  .map((e) => {
                    const levPct = Math.min(100, Math.round((e.leverage / 2.6) * 100));
                    return `<article class="pulse-entity-card ${e.nearLiquidation ? "is-danger" : ""}">
                      <div class="pulse-faction-head">
                        <strong>${escapeHtml(e.badge)} ${escapeHtml(e.name)}</strong>
                        <span>${e.nearLiquidation ? "🚨 濒临强平 " : ""}${e.leverage}&times;</span>
                      </div>
                      <div class="pulse-lev-bar"><i style="width:${levPct}%"></i></div>
                      <small>净资产 <b>${e.equity} ✦</b> · 负债 <b class="pulse-pnl-neg">${e.debtStars} ✦</b> · 强平 ${e.liquidationCount} 次</small>
                      <small>现金 ${e.beadCash} ◈ / ${e.starCash} ✦ / 基金持仓 ${e.fundValueStars} ✦</small>
                      <small class="pulse-entity-note">${escapeHtml(e.lastStrategy)}</small>
                    </article>`;
                  })
                  .join("")
          }
        </div>
        ${
          (exSnap.funds?.flows?.length ?? 0) > 0
            ? `<div class="pulse-fund-flows">${exSnap.funds!.flows
                .slice(0, 5)
                .map(
                  (fl) =>
                    `<div class="pulse-fund-flow-row"><span>${escapeHtml(fl.actor)} · <b>${escapeHtml(fl.action)}</b> ${fl.starAmount} ✦</span><small>${escapeHtml(fl.reason)}</small></div>`,
                )
                .join("")}</div>`
            : ""
        }
      </section>`;
    })();
    const sandboxBodyHtml = (() => {
      const f = cloudState?.factions ?? {
        siviScore: 10,
        elvenScore: 10,
        siviPct: 50,
        elvenPct: 50,
        dominant: "balanced" as const,
        tension: 15,
        updatedAt: 0,
      };
      const fMod = computeFactionModifiers(f.dominant);
      const chronicles = cloudState?.chronicles ?? [];
      const ghostLeaders = cloudState?.ghostLeaders ?? [];
      return `<div class="pulse-faction-card">
        <div class="pulse-faction-head">
          <strong>🗺 全服西维 × 精灵冷战版图 · 紧张度 ${f.tension}%</strong>
          <span>${escapeHtml(fMod.badgeLabel)}</span>
        </div>
        <div class="pulse-faction-bar" aria-label="双边势力占比">
          <i class="fac-sivi" style="width:${f.siviPct}%">西维 ${f.siviPct}%</i>
          <i class="fac-elven" style="width:${f.elvenPct}%">精灵 ${f.elvenPct}%</i>
        </div>
        <div class="pulse-faction-scores">
          <span>⚖ 西维王国：${f.siviScore} 势</span>
          <span>🌙 星穹王庭：${f.elvenScore} 势</span>
        </div>
        <small class="pulse-faction-buff">✦ 当前全服战略效果：${escapeHtml(fMod.effectSummary)}</small>
      </div>
      <section class="pulse-telemetry-panel" style="margin-bottom:10px">
        <h4>👻 异步幽灵残影竞速 · 4 大挑战场榜一（当前模式：${
          input.preferences.ghostMode === "off"
            ? "已关闭"
            : input.preferences.ghostMode === "self"
              ? "个人最佳"
              : "全服榜一陪跑"
        }）</h4>
        <div class="pulse-boss-chips">${(["guardian", "princess", "lord-inquisitor", "west-assassin"] as GhostArenaId[])
          .map((ar) => {
            const hit = ghostLeaders.find((g) => g.arena === ar);
            const label = GHOST_ARENA_LABELS[ar];
            return `<span class="pulse-boss-chip">${escapeHtml(label)}：${hit ? `${escapeHtml(hit.handle)} (${(hit.durationMs / 1000).toFixed(1)}s · ${hit.score}分)` : "虚位以待"}</span>`;
          })
          .join("")}</div>
      </section>
      <section class="pulse-telemetry-panel">
        <h4>📜 《本源大陆编年史》（每日 CST 00:00 CF Cron 自动归档）</h4>
        ${
          chronicles.length === 0
            ? `<p class="pulse-empty">尚无每日结算纪事——将在今晚 00:00 CST 自动记录全服胜出势力与头号冤种！</p>`
            : `<div class="pulse-chronicle-list">${chronicles
                .map((chRow) => {
                  const meta = FACTION_META[chRow.dominantFaction] ?? FACTION_META.balanced;
                  return `<div class="pulse-chronicle-row">
                    <div><strong>${escapeHtml(chRow.headline)}</strong> <small>(${escapeHtml(chRow.dayKey)} · ${meta.badge} ${escapeHtml(meta.name)})</small></div>
                    <p>${escapeHtml(chRow.summary)}</p>
                  </div>`;
                })
                .join("")}</div>`
        }
      </section>`;
    })();
    const cloudBodyHtml = (() => {
      const tOut = pulseRt.transferCodeOut ?? "";
      const tIn = pulseRt.transferInput ?? "";
      const sOut = pulseRt.shareCodeOut ?? "";
      const sIn = pulseRt.shareInput ?? "";
      const loadedShare = pulseRt.loadedShare ?? null;
      const activeCardCode = loadedShare?.code || sOut || "";
      const activeCardUrl = activeCardCode
        ? buildCardSvgUrl(activeCardCode, cardTheme)
        : "";
      const loadedMutator = loadedShare?.mutatorId
        ? resolveActiveDailyMutator({ cstDate: resolvedMutator.dateStr, mutatorId: loadedShare.mutatorId, mutatorSource: "kv", holidays: { christmas: "auto", aprilFools: "auto", halloween: "auto" } }).mutator
        : null;
      return `<div class="pulse-cloud-grid">
        <section class="pulse-cloud-box">
          <h4>📦 7 天无账号云引继码（8 位完整存档迁移）</h4>
          <p class="pulse-cloud-desc">生成 8 位口令带走当前 <b>${escapeHtml(pulseHandle)}</b> 的 35 项成就、遥测、珠币与全部进度（Cloudflare D1 托管 7 天有效）。</p>
          <div class="pulse-cloud-row">
            <button class="btn primary chaos-mini-btn" data-transfer-create="1" type="button">☁ 生成我的 8 位云引继码</button>
            ${tOut ? `<code class="pulse-code-pill">${escapeHtml(tOut)}</code>` : ""}
          </div>
          <div class="pulse-cloud-row" style="margin-top:8px">
            <input class="pulse-code-input" data-transfer-input="1" maxlength="9" placeholder="输入引继码如 ABCD-EF23" value="${escapeHtml(tIn)}">
            <button class="btn chaos-mini-btn" data-transfer-claim="1" type="button">⏬ 拉取并覆写存档</button>
          </div>
        </section>
        <section class="pulse-cloud-box">
          <h4>⚡ 6 位高光战报 & 挑战复刻分享码</h4>
          <p class="pulse-cloud-desc">把当前的劣等宝具、祝福配装与极限连招/连斩记录打包成 6 位短码，好友输入即可观摩并一键复刻挑战！</p>
          <div class="pulse-cloud-row">
            <button class="btn primary chaos-mini-btn" data-share-create="1" type="button">🔗 生成当前战报分享码</button>
            ${sOut ? `<code class="pulse-code-pill">${escapeHtml(sOut)}</code>` : ""}
          </div>
          <div class="pulse-cloud-row" style="margin-top:8px">
            <input class="pulse-code-input" data-share-input="1" maxlength="6" placeholder="输入 6 位战报码" value="${escapeHtml(sIn)}">
            <button class="btn chaos-mini-btn" data-share-load="1" type="button">🔍 读取战报</button>
          </div>
          ${
            loadedShare
              ? `<div class="pulse-share-card">
                  <strong>${escapeHtml(loadedShare.handle)} · ${loadedMutator ? `${loadedMutator.badge} ${escapeHtml(loadedMutator.title)}` : "常规日"}</strong>
                  <span>最高无限连 ${loadedShare.maxComboChains} · 最高连斩 ${loadedShare.maxKillStreak} · 成就 ${loadedShare.achievementsCount}/35 · 守关 ${loadedShare.clearedBosses}/4</span>
                  <small>宝具：${loadedShare.relics.length ? loadedShare.relics.map((id) => escapeHtml(relicNameById.get(id) ?? id)).join(" + ") : "未携带"} · 祝福 ${loadedShare.boons.length} 项</small>
                  <button class="btn primary chaos-mini-btn" style="margin-top:6px" data-share-apply="1" type="button">⚡ 一键复刻同款混沌配装</button>
                </div>`
              : ""
          }
          ${
            activeCardCode
              ? `<div class="pulse-svg-wrap">
                  <div class="pulse-cloud-row" style="justify-content:space-between;margin-bottom:6px">
                    <small style="color:#ffd88c">🪪 动态 SVG 通缉海报（实时联动举报星级 & HMAC 防伪）</small>
                    <button class="btn chaos-mini-btn" data-card-theme="1" type="button">🎨 切换主题：${cardTheme === "cyber" ? "赛博卡" : "西维通缉令"}</button>
                  </div>
                  <img class="pulse-svg-preview" src="${escapeHtml(activeCardUrl)}" alt="动态战绩通缉海报 #${escapeHtml(activeCardCode)}">
                  <div class="pulse-cloud-row" style="margin-top:6px">
                    <button class="btn chaos-mini-btn" data-card-copy-url="1" type="button">📋 复制外链 URL</button>
                    <button class="btn chaos-mini-btn" data-card-copy-md="1" type="button">📋 复制 GitHub Markdown</button>
                  </div>
                </div>`
              : ""
          }
        </section>
      </div>
      ${pulseRt.cloudMessage ? `<p class="pulse-cloud-msg" role="status">${escapeHtml(pulseRt.cloudMessage)}</p>` : ""}`;
    })();

    const bodyHtml =
      activeTab === "overview"
        ? `<div class="pulse-headline-banner"><strong>${escapeHtml(pulseSnap.headline.title)}</strong><span>🌙 ${escapeHtml(pulseSnap.headline.serenaBroadcast)}</span>${
            pulseSnap.headline.intelBonusPct > 0 || pulseSnap.headline.bountyBonusPct > 0
              ? `<small>✦ 当前全服轻加成：${pulseSnap.headline.intelBonusPct > 0 ? `SCIB 情报估值 +${pulseSnap.headline.intelBonusPct}% ` : ""}${pulseSnap.headline.bountyBonusPct > 0 ? `城镇悬赏报酬 +${pulseSnap.headline.bountyBonusPct}%` : ""}</small>`
              : "<small>全服风向暂平（完全 0 虚构基线 · 所有统计实时累加）</small>"
          }</div>
          ${
            activeDailyMutator
              ? `<div class="pulse-mutator-banner">
                  <div><small>📜 今日云端混沌政令（${escapeHtml(resolvedMutator.dateStr)} · ${resolvedMutator.source === "kv" ? "KV 紧急热更" : "每日自动轮换"}）</small><strong>${activeDailyMutator.badge} ${escapeHtml(activeDailyMutator.title)}</strong></div>
                  <p>✦ <b>增益</b>：${escapeHtml(activeDailyMutator.buffText)} ｜ ⚠ <b>代价</b>：${escapeHtml(activeDailyMutator.curseText)}</p>
                  <small>${escapeHtml(activeDailyMutator.broadcast)}</small>
                </div>`
              : `<div class="pulse-mutator-banner"><strong>📜 今日云端混沌政令已由运维暂休</strong><p>今天全服难得没有额外每日词条……大概是策划还没起床。</p></div>`
          }
          ${
            cloudState?.dynamicTaunt
              ? `<div class="pulse-taunt-banner"><strong>${escapeHtml(cloudState.dynamicTaunt.title)}</strong><span>${escapeHtml(cloudState.dynamicTaunt.line)}</span></div>`
              : ""
          }
          <div class="pulse-ai-box">
            <div class="pulse-cloud-row" style="justify-content:space-between">
              <strong>🤖 Workers AI 实时毒舌锐评（仅调轻量中文端云缓存）</strong>
              <div style="display:flex;gap:6px">
                <button class="btn chaos-mini-btn" data-ai-roast="serena" type="button" ${pulseRt.aiRoastLoading ? "disabled" : ""}>🌙 求塞蕾娜锐评</button>
                <button class="btn chaos-mini-btn" data-ai-roast="inquisitor" type="button" ${pulseRt.aiRoastLoading ? "disabled" : ""}>⚖ 求大审判官定罪</button>
              </div>
            </div>
            ${
              pulseRt.aiRoastLoading
                ? `<p class="pulse-ai-text">📡 正在向 Cloudflare Workers AI 拟稿判词……</p>`
                : pulseRt.aiRoastText
                  ? `<p class="pulse-ai-text">${escapeHtml(pulseRt.aiRoastText)} <small>(${escapeHtml(pulseRt.aiRoastSource ?? "ai")})</small></p>`
                  : ""
            }
          </div>
          ${
            (cloudState?.goals?.length ?? 0) > 0
              ? `<div class="pulse-goals-grid">${cloudState!.goals
                  .map(
                    (g) => `<div class="pulse-goal-card ${g.active ? "is-active" : ""}">
                      <div class="pulse-bar-row"><div><span>${escapeHtml(g.title)}</span><b>${g.current} / ${g.target} (${g.pct}%)${g.active ? " · 已生效" : ""}</b></div><div class="pulse-death-bar"><i style="width:${Math.max(0, Math.min(100, g.pct))}%"></i></div></div>
                      <small>${escapeHtml(g.rewardText)}</small>
                    </div>`,
                  )
                  .join("")}</div>`
              : ""
          }
          <div class="pulse-stat-grid">
            <div class="pulse-stat-card"><small>全服累计阵亡</small><strong>${sum.totalDeaths}</strong></div>
            <div class="pulse-stat-card"><small>24h 塞蕾娜均怒</small><strong>${sum.avgSerenaDispleasure} / 100</strong></div>
            <div class="pulse-stat-card"><small>坦克炮塔被掀飞</small><strong>${sum.totalCanOpeners}</strong></div>
            <div class="pulse-stat-card"><small>皇家六骑追尾</small><strong>${sum.totalTrafficPileups}</strong></div>
            <div class="pulse-stat-card"><small>全服累计欠债</small><strong>${sum.totalDebtLogged} 珠币</strong></div>
            <div class="pulse-stat-card"><small>科研满意度均分</small><strong>${sum.labSurveyCount > 0 ? `${sum.avgLabRating} ★` : "暂无评分"}</strong></div>
          </div>`
        : activeTab === "exchange"
          ? exchangeBodyHtml
        : activeTab === "sandbox"
          ? sandboxBodyHtml
        : activeTab === "telemetry"
          ? telemetryBodyHtml
          : activeTab === "achievements"
            ? achievementsBodyHtml
            : activeTab === "cloud"
              ? cloudBodyHtml
            : activeTab === "deaths"
          ? `<div class="pulse-death-list">${
              pulseSnap.deathDistribution.length === 0
                ? `<p class="pulse-empty">尚无全服阵亡采样——去殴打瓦伦丁、招惹艾蕾诺亚或按 X 自爆，抢下全服第一笔灾情档案！</p>`
                : pulseSnap.deathDistribution
                    .map(
                      (row) => `<div class="pulse-death-row">
                        <div class="pulse-death-label"><span>${escapeHtml(DEATH_CAUSE_LABELS[row.cause] ?? row.cause)}</span><b>${row.count} 次（${row.pct}%）</b></div>
                        <div class="pulse-death-bar"><i style="width:${Math.max(4, Math.min(100, row.pct))}%"></i></div>
                      </div>`,
                    )
                    .join("")
            }</div>`
          : activeTab === "ranks"
            ? `<div class="pulse-ranks-grid">
                ${(
                  [
                    ["⚖ 法外狂徒榜（罪名+欠款）", pulseSnap.leaderboards.outlaws, "分", true],
                    ["⚔ 异议之王榜（弹反/破防）", pulseSnap.leaderboards.objectors, "分", false],
                    ["🗡 无影客三十连幸存榜", pulseSnap.leaderboards.assassins, "连弹", false],
                  ] as const
                )
                  .map(
                    ([title, rows, unit, canSnitch]) => `<section class="pulse-rank-col"><h4>${title}</h4>${
                      rows.length === 0
                        ? `<p class="pulse-empty">虚位以待</p>`
                        : rows
                            .map((r) => {
                              const snCount = r.snitchCount ?? cloudState?.snitchesByHandle?.[r.handle] ?? 0;
                              const showSnitch = canSnitch && r.rank <= 3 && r.handle !== pulseHandle;
                              return `<div class="pulse-rank-row ${r.handle === pulseHandle ? "is-self" : ""}">
                                <div class="pulse-rank-main">
                                  <span>#${r.rank} ${escapeHtml(r.handle)}${r.suspect ? ` <em class="pulse-suspect-stamp">【疑似篡改数值 · 已移交特别法庭】</em>` : ""}${snCount > 0 ? ` <em class="pulse-snitch-tag">🎯 举报 ×${snCount}</em>` : ""}</span>
                                  ${showSnitch ? `<button class="btn chaos-mini-btn pulse-snitch-btn" data-pulse-snitch="${escapeHtml(r.handle)}" type="button" ${starBalance < 3 ? "disabled" : ""} title="花费 3 ✦ 星痕匿名加急举报，榜首下次进镇将遭空降问候">🗡 举报 (3 ✦ 星痕)</button>` : ""}
                                </div>
                                <b>${r.score} ${unit}</b>
                              </div>`;
                            })
                            .join("")
                    }</section>`,
                  )
                  .join("")}
              </div>`
            : `<div class="pulse-epitaph-panel">
                <div class="pulse-composer">
                  <div class="pulse-composer-selects">
                    <select data-pulse-tpl="1" aria-label="遗言句式">${EPITAPH_TEMPLATES.map((t, i) => `<option value="${i}" ${pulseRt.composerTemplateId === i ? "selected" : ""}>${escapeHtml(t)}</option>`).join("")}</select>
                    <select data-pulse-subj="1" aria-label="主语">${EPITAPH_SUBJECTS.map((s, i) => `<option value="${i}" ${pulseRt.composerSubjectId === i ? "selected" : ""}>${escapeHtml(s)}</option>`).join("")}</select>
                    <select data-pulse-act="1" aria-label="动作">${EPITAPH_ACTIONS.map((a, i) => `<option value="${i}" ${pulseRt.composerActionId === i ? "selected" : ""}>${escapeHtml(a)}</option>`).join("")}</select>
                  </div>
                  <div class="pulse-composer-preview">
                    <span>预览：「${escapeHtml(formatPresetEpitaph(pulseRt.composerTemplateId, pulseRt.composerSubjectId, pulseRt.composerActionId))}」</span>
                    <button class="btn primary chaos-mini-btn" data-pulse-post-epitaph="1" type="button">🪦 在脚下刻石留名</button>
                  </div>
                </div>
                <div class="pulse-epitaph-list">${pulseSnap.epitaphs
                  .slice(0, 16)
                  .map((ep) => {
                    const txt = formatPresetEpitaph(ep.templateId, ep.subjectId, ep.actionId);
                    const done = !!pulseRt.mournedIds[ep.id];
                    return `<div class="pulse-ep-item"><div><strong>${escapeHtml(ep.handle)}</strong> · <small>${escapeHtml(ep.zone)}${ep.isSeed ? " · 先遣碑" : ""}</small><p>「${escapeHtml(txt)}」</p></div><button class="btn chaos-mini-btn" data-pulse-mourn="${ep.id}" type="button" ${done ? "disabled" : ""}>🕯 ${ep.mourns}</button></div>`;
                  })
                  .join("")}</div>
              </div>`;

    return `<div class="chaos-popup-overlay chaos-pulse-overlay" data-pulse-modal="1" role="dialog" aria-label="本源大陆灾情日报"><section class="chaos-popup-card chaos-pulse-card">
      <header class="chaos-popup-head"><div><small>WORLD CALAMITY NETWORK · 匿名代号 ${escapeHtml(pulseHandle)}</small><h2>《本源大陆灾情日报》</h2><p class="chaos-popup-sub">${pulseRt.loading ? "📡 正在同步 Cloudflare 全球汇总…" : escapeHtml(pulseRt.statusNote ?? "全服实时灾情 · 多粒度操作热力 · 35 项全服成就统计")}</p></div><div style="display:flex;gap:6px"><button class="town-close-btn" data-pulse-refresh="1" type="button">↻ 刷新</button><button class="town-close-btn" data-pulse-close="1" type="button">✕ 关闭 (P / Esc)</button></div></header>
      <div class="town-tabs" style="margin-bottom:10px;flex-wrap:wrap">
        <button class="town-tab ${activeTab === "overview" ? "active" : ""}" data-pulse-tab="overview" type="button">灾情总览</button>
        <button class="town-tab ${activeTab === "exchange" ? "active" : ""}" data-pulse-tab="exchange" type="button">星痕交易所 (✦ ${starBalance})</button>
        <button class="town-tab ${activeTab === "sandbox" ? "active" : ""}" data-pulse-tab="sandbox" type="button">冷战沙盘</button>
        <button class="town-tab ${activeTab === "telemetry" ? "active" : ""}" data-pulse-tab="telemetry" type="button">操作热力</button>
        <button class="town-tab ${activeTab === "achievements" ? "active" : ""}" data-pulse-tab="achievements" type="button">成就殿堂 (${unlockedIds.length}/${UNIFIED_ACHIEVEMENT_CATALOG.length})</button>
        <button class="town-tab ${activeTab === "cloud" ? "active" : ""}" data-pulse-tab="cloud" type="button">云端互助</button>
        <button class="town-tab ${activeTab === "deaths" ? "active" : ""}" data-pulse-tab="deaths" type="button">死因分布 (${pulseSnap.deathDistribution.length})</button>
        <button class="town-tab ${activeTab === "ranks" ? "active" : ""}" data-pulse-tab="ranks" type="button">全服榜单</button>
        <button class="town-tab ${activeTab === "epitaphs" ? "active" : ""}" data-pulse-tab="epitaphs" type="button">雾中墓碑 (${pulseSnap.epitaphs.length})</button>
      </div>
      ${bodyHtml}
    </section></div>`;
  })();
  const ds = ch?.deathScreen;
  const chaosDeathMarkup =
    ds && ds.active
      ? (() => {
          const defEp = pickDefaultEpitaphForDeath(ds.cause);
          const epPreview = formatPresetEpitaph(
            defEp.templateId,
            defEp.subjectId,
            defEp.actionId,
          );
          const epPosted = !!pulseRt?.deathEpitaphPosted;
          return `<div class="chaos-mc-death-overlay ${ds.isWhiteoutNuke ? "is-nuke" : ""}" role="dialog" aria-label="${escapeHtml(ds.headline)}"><section class="chaos-mc-death-card"><h1 class="mc-headline">${escapeHtml(ds.headline)}</h1><p class="mc-broadcast">${escapeHtml(ds.mcBroadcast)}</p>${ds.collateralStats ? `<p class="mc-collateral">${escapeHtml(ds.collateralStats)}</p>` : ""}<p class="mc-serena-quip">🌙 ${escapeHtml(ds.serenaQuip)}</p>${
            input.aiDeathVerdict
              ? `<div class="chaos-ai-verdict-box" role="status"><small>✦ Workers AI 专属锐评（${escapeHtml(input.aiDeathVerdict.source)}）</small><p>${escapeHtml(input.aiDeathVerdict.text)}</p></div>`
              : ""
          }${
            ds.isLabAccident
              ? `<div class="chaos-lab-survey-box"><strong>📋 ${escapeHtml(LAB_SURVEY_TITLE)}</strong><p>${ds.surveySubmitted ? escapeHtml(ds.surveyReply ?? LAB_SURVEY_NO_REFUND) : "请先评价您对本次实验事故的满意程度（选完才能重生 · 自动附赠 +1 灾难事故报告）："}</p>${ds.surveySubmitted ? `<small style="color:#ffd878">✦ 已自动入库《灾难性实验事故报告》×1（可在 U 科研台/I 终端卖出 40 珠币）</small>` : `<div class="chaos-survey-stars">${[1, 2, 3, 4, 5].map((n) => `<button class="chaos-mini-sell scib" data-lab-survey="${n}" type="button">${"★".repeat(n)} ${n}分${n === 5 ? " 非常满意" : n === 1 ? " 再来一次" : ""}</button>`).join("")}</div>`}</div>`
              : ""
          }<div class="mc-actions"><button class="mc-btn primary" data-chaos-respawn="1" type="button" ${ds.isLabAccident && !ds.surveySubmitted ? "disabled" : ""}>${ds.isLabAccident && !ds.surveySubmitted ? "请先填写科研满意度调查…" : "重生 (Space)"}</button><button class="mc-btn" data-death-post-epitaph="1" type="button" ${epPosted ? "disabled" : ""}>${epPosted ? "✓ 预设遗言已刻入雾中墓碑" : `🪦 留下遗言：「${escapeHtml(epPreview)}」`}</button><button class="mc-btn" data-action="title" type="button">返回标题界面</button></div></section></div>`;
        })()
      : "";
  const chaosPopupMarkup =
    ch && ch.popup
      ? `<div class="chaos-popup-overlay" role="dialog" aria-label="${escapeHtml(ch.popup.title)}"><section class="chaos-popup-card kind-${escapeHtml(ch.popup.kind)}"><header class="chaos-popup-head"><div><small>${escapeHtml(ch.popup.badge)}</small><h2>${escapeHtml(ch.popup.title)}</h2><p class="chaos-popup-sub">${escapeHtml(ch.popup.subtitle)}</p></div>${ch.popup.dismissible ? `<button class="town-close-btn" data-chaos-dismiss="1" type="button">✕ 滚蛋 (Esc)</button>` : ""}</header><p class="chaos-popup-body">${escapeHtml(ch.popup.body)}</p><div class="chaos-popup-options">${ch.popup.options
          .map(
            (opt) =>
              `<button class="chaos-choice-btn tone-${escapeHtml(opt.tone)}" data-chaos-choice="${escapeHtml(opt.id)}" type="button"><div class="chaos-choice-head"><kbd>${escapeHtml(opt.key)}</kbd><strong>${escapeHtml(opt.label)}</strong></div><span>${escapeHtml(opt.hint)}</span></button>`,
          )
          .join("")}</div></section></div>`
      : "";

  const chaosDisclaimerMarkup = input.chaosDisclaimerOpen
    ? buildChaosDisclaimerOverlayMarkup(
        !!input.chaosDisclaimerChecked,
        escapeHtml,
      )
    : "";
  const es = input.edgeStatus;
  const chaosEdgeLockMarkup =
    es?.status === "tamper-locked"
      ? `<div class="chaos-edge-lock-overlay is-locked" role="alertdialog" aria-modal="true" aria-label="版本完整性校验未通过"><section class="chaos-edge-lock-card"><h2>⚠ 版本完整性校验未通过</h2><p>本画面为非正式 OOC 恶搞衍生版。当前运行环境与官方分发包存在异常偏差，本次运行已被锁定。</p><div class="chaos-edge-lock-actions"><a class="btn" href="${OFFICIAL_REPO_URL}" target="_blank" rel="noopener noreferrer">查看正式本体仓库 ↗</a></div></section></div>`
      : es?.status === "network-blocked"
        ? `<div class="chaos-edge-lock-overlay is-network" role="dialog" aria-modal="true" aria-label="校准服务连接异常"><section class="chaos-edge-lock-card"><h2>📡 无法连接旅程校准服务</h2><p>${escapeHtml(es.error ?? "当前网络波动，未能取得本段旅程的校准参数。")}${es.retryAfterSec ? `（建议等待 ${es.retryAfterSec} 秒后重试）` : ""}</p><div class="chaos-edge-lock-actions"><button class="btn chaos-edge-retry-btn" data-edge-retry="1" type="button">重新连接并继续</button><button class="btn" data-action="title" type="button">返回标题界面</button></div></section></div>`
        : es?.status === "connecting"
          ? `<div class="chaos-edge-lock-overlay is-connecting" role="status" aria-live="polite"><section class="chaos-edge-lock-card compact"><h2>📡 正在校准本段旅程……</h2><p>正在同步核心机制与边镇参数，请稍候。</p></section></div>`
          : "";
  const chaosWatermarkMarkup = cornerBadge;
  const modalBlocking = !!(
    chaosDisclaimerMarkup ||
    chaosEdgeLockMarkup ||
    chaosDeathMarkup ||
    chaosDecreeMarkup ||
    chaosPopupMarkup ||
    chaosEtiquetteDock ||
    chaosBourneTerminalMarkup ||
    chaosBournePopupMarkup ||
    chaosLabWorkbenchMarkup ||
    chaosLabPopupMarkup ||
    chaosTankTerminalMarkup ||
    chaosInqOverlayMarkup ||
    chaosPulseModalMarkup
  );
  const markup = `<div class="screen-aura" aria-hidden="true"></div>${chaosWatermarkMarkup}${chaosWhiteoutMarkup}${chaosAstralFlashMarkup}${skillbar}${bossHud}${townCombatHud}${chaosGhostRacePill}${chaosLateNightBanner}${chaosXmasBanner}${chaosXmasTreeHint}${chaosV12Ticker}${chaosV12AchToast}${chaosFakeEndingBanner}${chaosTauntPill}${chaosGardenTrapHud}${chaosPatrolHud}${chaosLabDockHud}${chaosTankDockHud}${chaosInqMobilizeHud}${chaosInqBossHud}${chaosGravestoneHud}${chaosHotspotHud}${chaosSerenaBanner}${chaosLoanHud}${chaosHotfixBanner}${chaosMutatorPill}${encounterHud}${guidance}${roomBanner}${gradeMarkup}${progressRail}<header class="topbar" data-chaos-brand="${chaosBrandStamp}"><div class="brand">晨露 · CHAOS<small>DEWLIGHT v1.5 · INQUISITION</small></div><div class="hud"><span class="hearts" aria-label="生命 ${hp} / ${maxHp}">${Array.from({ length: maxHp }, (_, i) => `<svg class="heart ${i < hp ? "full" : "empty"}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C8 17 2 13 2 7.5C2 2 9 1 12 6C15 1 22 2 22 7.5C22 13 16 17 12 21Z"/></svg>`).join("")}</span>${shieldBadge}${snareBadge}${chillBadge}<span>光能 <strong>${Math.floor(energy)}</strong><span class="energy"><i style="width:${energy}%"></i></span></span><span>◈ <strong>${(save.beadCoins ?? save.beads.length).toString().padStart(2, "0")}</strong></span><span title="后端硬通货 · 星痕 (按 P 前往星痕交易所)">✦ <strong>${starBalance}</strong></span><span>守关 <strong>${save.clearedBosses.length}/4</strong></span>${boonStrip}${chaosMoodBadge}${chaosScibBadge}${chaosLabBadge}${chaosTankBadge}${chaosInqBadge}${chaosPulseBadge}${chaosXmasBadge}${chaosWheelchairBadge}${chaosCombatBadges}${moonMirrorBadge}${siviSignetBadge}${contractShardBadge}${townGearBadges}${streakMarkup}<button class="iconbtn" data-action="pause" aria-label="暂停旅程">Ⅱ</button></div></header><div class="location"><span>${inTown ? "SIVI FRONTIER · MORNING MIST TOWN" : inOut ? "ABYSSAL HEAVY INDUSTRIES" : "CHAOS v1.5 · THE INQUISITION"}</span><b>${inTown ? "晨雾驿镇" : inOut ? "极渊外域" : ["晨露庭院", "玻璃阶地", "藤冠高台"][scene?.region ?? 0]}</b><p>${inTown ? `${townDistrictName} · ${townPlaneLabel} · ${townChaosRepMeta(save.town?.reputation ?? 0).label}` : inOut ? ((scene?.y ?? 1100) >= 1520 ? "极渊铸心殿 · B2 装甲总装线" : "渊铁前哨 · B1 试车跑道") : save.clearedBosses.length >= 4 ? "晨光已经归来，但大审判官的第 0001 号公诉书仍在追逐。" : `${rooms[curRoom].name} · ${scene?.lensObjective ?? "前往下一幕"}`}</p></div><footer class="bottom"><div class="keys"><span><kbd>A D</kbd>移动 / 履带</span><span><kbd>SPACE</kbd>跳 / 喷射</span><span><kbd>左/右键</kbd>${tankRt?.mounted ? "开炮·切弹" : "攻·招架"}</span><span><kbd>K</kbd>坦克</span><span><kbd>J</kbd>切弹</span><span><kbd>L</kbd>军工</span><span><kbd>O</kbd>司法卷宗</span><span><kbd>P</kbd>全服</span><span><kbd>G</kbd>挑衅</span><span><kbd>H</kbd>行礼</span><span><kbd>X/Z</kbd>宝具</span><span><kbd>U</kbd>科研</span><span><kbd>I</kbd>谍影</span><span><kbd>B</kbd>博物志</span></div><div class="chapter">${inqRt?.boss.active ? "⚖ 西维大审判官开庭！右键弹反触发『异议成立！』· 3 连暂时休庭！" : inqRt?.squadron.active ? "🐎 皇家六骑冲锋中 · 连弹前两骑引爆重大交通事故！" : tankRt?.mounted ? "🚜 MBT-99M 驾驶中 · 小心附魔骑枪破履带 & 按 G 易遭开罐！" : scene?.snared ? "⛓ 魔链禁锢 · 连按 空格 / Shift 挣脱，或右键绝境弹反破链" : scene?.dollActive ? (scene.dollRecoverReady ? "\u7a7a\u683c / Shift \u00b7 \u53d7\u8eab" : "\u5931\u8861\u4e2d \u00b7 \u7a0d\u540e\u53ef\u53d7\u8eab") : scene && scene.clock < scene.riposteUntil ? "✦ 反击势能就绪 · 下击强化" : "⚖ 西维特别法庭与皇家铁蹄待命中 · 按 O 查阅公诉卷宗 · 按 P 看全服灾情"}</div></footer>${scene?.started && mode === "play" && (hp <= 2 || energy < 25) ? `<div class="resource-status" role="status">${hp <= 2 ? "生命偏低 · V 消耗 45 光能回血，或按 X 赌一把不死灵药" : "光能恢复中 · 束缚与宝具需要光能"}</div>` : ""}${scene?.started && mode === "play" && scene.clock - scene.pickupAt < 1.2 ? `<div class="pickup-note" aria-label="收集反馈">✧ +${scene.pickupCount} 玻璃珠</div>` : ""}${input.toastVisible && !cinema && !tp && !modalBlocking ? `<div class="toast" role="status">${escapeHtml(input.toastText)}</div>` : ""}${chaosDisclaimerMarkup || chaosEdgeLockMarkup || chaosDeathMarkup || chaosDecreeMarkup || chaosEtiquetteDock || chaosInqOverlayMarkup || chaosPulseModalMarkup || chaosTankTerminalMarkup || chaosLabPopupMarkup || chaosLabWorkbenchMarkup || chaosBournePopupMarkup || chaosBourneTerminalMarkup || chaosPopupMarkup || cinemaMarkup || townPanelMarkup || codexMarkup || (panel ? `<div class="overlay"><section class="panel">${panel}${boonChoices || princessChoice ? "" : `<div class="settings"><div class="chaos-settings-banner"><div><strong>⚠ ${CHAOS_SHORT_BADGE}</strong><span>当前为策划发大病娱乐衍生分支（独立存档，不污染正式本体）。</span></div><div class="chaos-settings-links"><a href="${OFFICIAL_REPO_URL}" target="_blank" rel="noopener noreferrer">正式版仓库 ↗</a><button class="btn chaos-mini-btn" data-action="chaos-disclaimer" type="button">重看免责声明</button></div></div><div class="settings-group"><small class="group-title">战斗与引导</small>${difficultySettings}<label><input id="guidance" type="checkbox" ${scene?.guideEnabled ? "checked" : ""}>寻路引导</label><label><input id="shake" type="checkbox" ${input.preferences.shake ? "checked" : ""}>镜头震动</label><label><input id="telemetry" type="checkbox" ${input.preferences.telemetry !== false ? "checked" : ""}>匿名云端行为统计</label><label><input id="astral-presence" type="checkbox" ${input.preferences.astralPresence !== false ? "checked" : ""}>同屏灵光与全服快讯</label><label>幽灵残影 <select id="ghost-mode" aria-label="幽灵残影模式"><option value="top" ${(input.preferences.ghostMode ?? "top") === "top" ? "selected" : ""}>榜一幽灵</option><option value="self" ${input.preferences.ghostMode === "self" ? "selected" : ""}>个人最佳</option><option value="off" ${input.preferences.ghostMode === "off" ? "selected" : ""}>关闭</option></select></label></div><div class="settings-group"><small class="group-title">声音与曲目</small><label><input id="mute" type="checkbox" ${input.muted ? "checked" : ""}>静音</label><label>音效音量 <input id="volume" type="range" min="0" max="1" step=".05" value="${input.volume}"></label><label>音乐音量 <input id="bgm-volume" type="range" min="0" max="1" step=".05" value="${input.bgmVolume}"></label></div><div class="settings-group"><small class="group-title">画面与舒适度</small><label>画质 <select id="quality" aria-label="画质" ${input.graphicsBusy ? "disabled" : ""}><option value="soft" ${input.quality === "soft" ? "selected" : ""}>轻盈 · 兼容</option><option value="dream" ${input.quality === "dream" ? "selected" : ""}>绮梦 · 推荐</option><option value="webgpu" ${input.quality === "webgpu" ? "selected" : ""}>绮梦 · WebGPU</option></select></label><label><input id="motion" type="checkbox" ${input.reduced ? "checked" : ""}>减少动态效果</label><label><input id="contrast" type="checkbox" ${input.preferences.contrast ? "checked" : ""}>清晰界面</label></div><div class="settings-foot"><small class="graphics-status" role="status">${input.graphicsBusy ? "正在准备 WebGPU 光影…" : input.quality === "webgpu" ? "WebGPU 光影已启用 · 多重光晕与细微折射" : input.quality === "soft" ? "减少飘花、悬露与雾层，保留场景完整美术" : "完整花园层次与光效 · WebGPU 档需浏览器支持"}</small><small class="bgm-status" role="status">${musicBarsMarkup()}当前曲目：${BGM_TRACKS[input.bgmCue.track].title}</small></div></div>${storageOK ? "" : '<div class="notice">浏览器无法保存进度，本次旅程仍可正常游玩。</div>'}`}</section></div>` : "")}`;

  return { panel, markup };
}
