import { chaosSpendBeadCoins, chaosGrantBeadCoins, type Save } from "../state.ts";
import {
  getEdgeAuthority,
  getEdgeInquisitionConfig,
  triggerEdgeTamperLock,
} from "../game/edge-authority.ts";
import { ensureChaosSave } from "./pm-madness.ts";

export const CHAOS_V15_TITLE = "CHAOS v1.5 — The Inquisition Has Arrived";
export const CHAOS_V15_SUBTITLE = "《西维铁蹄：审判日》";
export const CHAOS_V15_PATCH_HEADLINE =
  "修复了持灯者能够殴打西维北境执政官，并在事后保持身体完整的严重漏洞。";
export const INQ_LEGAL_DISCLAIMER =
  "本庭不接受「这是 CHAOS 版本」作为无罪辩护理由。";

export const VALENTIN_MANOR_X = -4160;
export const VALENTIN_FIRST_HIT_LINE =
  "「持灯者阁下，我建议您珍惜接下来的三十秒。」";
export const VALENTIN_EXTRA_HIT_LINE =
  "「很好。我已经在公文中为您填写了全部必要的罪名。」";

export const CAVALRY_PILEUP_BROADCAST =
  "🚨 西维皇家重骑兵团发生重大交通事故！";
export const THUNDER_FROST_COMPAT_LINE =
  "⚡❄ 皇家魔导设备兼容性事故！西维皇家魔法科学院声明拒绝承担任何责任！";
export const TANK_APS_MAGIC_LANCE_ALARM =
  "⚠ APS 告警：未识别魔法骑枪型号，拒绝拦截！履带受损！";

export const JURISDICTION_DISPUTE_SCRIPT: readonly {
  speaker: string;
  line: string;
}[] = [
  {
    speaker: "Lord Inquisitor",
    line: "「根据西维王国法律，该持灯者应当接受本庭的司法审判。」",
  },
  {
    speaker: "塞蕾娜",
    line: "「不行。这个小东西是本殿下的私人惩戒对象。」",
  },
  {
    speaker: "Lord Inquisitor",
    line: "「星穹王庭没有在西维领土内行使司法权的资格。」",
  },
  {
    speaker: "塞蕾娜",
    line: "「《封关律》都在本殿下桌脚下面了，你还跟我讲这个？」",
  },
  {
    speaker: "Lord Inquisitor",
    line: "「本庭将向贵国提交正式外交抗议。」",
  },
  {
    speaker: "塞蕾娜",
    line: "「随便呀。另一边桌脚刚好也有点不稳。」",
  },
];

// ── 10 Cross-Version Criminal Charges ────────────────────────────────────────
export type InqChargeId =
  | "assault-archon"
  | "obstruct-royal-duty"
  | "financial-fraud"
  | "illegal-intel-trade"
  | "false-testimony"
  | "illegal-military-vehicle"
  | "unlicensed-magic-exp"
  | "public-traffic-hazard"
  | "royal-usurpation"
  | "contempt-of-court";

export interface InqChargeDef {
  readonly id: InqChargeId;
  readonly title: string;
  readonly triggerDesc: string;
  readonly fineWeight: number;
}

export const INQ_CHARGE_CATALOG: readonly InqChargeDef[] = [
  {
    id: "assault-archon",
    title: "袭击王国高级官员",
    triggerDesc: "在执政官府邸殴打或炮轰北境执政官瓦伦丁",
    fineWeight: 35,
  },
  {
    id: "obstruct-royal-duty",
    title: "妨碍皇家公务",
    triggerDesc: "在西维边镇袭击卫兵、通缉拒捕或阻挠执法",
    fineWeight: 20,
  },
  {
    id: "financial-fraud",
    title: "重大金融欺诈",
    triggerDesc: "拖欠露珠高利贷、科研账单或 0 首付坦克分期贷款",
    fineWeight: 40,
  },
  {
    id: "illegal-intel-trade",
    title: "非法情报交易",
    triggerDesc: "向 SCIB 或敌对势力倒卖双边/军工机密",
    fineWeight: 25,
  },
  {
    id: "false-testimony",
    title: "提供虚假证词",
    triggerDesc: "提交瞎编伪造情报或持伪造印章声称外交豁免",
    fineWeight: 30,
  },
  {
    id: "illegal-military-vehicle",
    title: "非法持有军用装备",
    triggerDesc: "未持有西维驾照便驾驶魔王军 MBT-99M 坦克进镇",
    fineWeight: 55,
  },
  {
    id: "unlicensed-magic-exp",
    title: "未经许可的魔法实验",
    triggerDesc: "在人口密集城镇区激活劣等未测宝具",
    fineWeight: 22,
  },
  {
    id: "public-traffic-hazard",
    title: "危害公共交通安全",
    triggerDesc: "穿戴因果超越靴撞进府邸或 50 吨履带违章占道",
    fineWeight: 28,
  },
  {
    id: "royal-usurpation",
    title: "非法僭越王权",
    triggerDesc: "佩戴黑市拼装《临时王权冠冕》",
    fineWeight: 30,
  },
  {
    id: "contempt-of-court",
    title: "严重扰乱司法秩序",
    triggerDesc: "在审判期间拔剑攻击大审判官或拒交无牌载具",
    fineWeight: 60,
  },
];

export function recordInqCharge(save: Save, id: InqChargeId): boolean {
  const c = ensureChaosSave(save);
  if (!c.inqCharges) c.inqCharges = [];
  if (c.inqCharges.includes(id)) return false;
  c.inqCharges.push(id);
  if (c.inqCharges.length >= INQ_CHARGE_CATALOG.length) {
    unlockInqAchievement(save, "outlaw-ten");
  }
  evaluateInqAchievements(save);
  return true;
}

export function syncChargesFromSave(save: Save): string[] {
  const c = ensureChaosSave(save);
  if ((c.inqValentinHits ?? 0) > 0) recordInqCharge(save, "assault-archon");
  if ((save.town?.wantedPeak ?? 0) >= 1) recordInqCharge(save, "obstruct-royal-duty");
  if (
    (c.loanDefaults ?? 0) > 0 ||
    (c.armoredDebtCoins ?? 0) > 0 ||
    (c.labDebtCoins ?? 0) > 0
  ) {
    recordInqCharge(save, "financial-fraud");
  }
  if ((c.intelRevenue ?? 0) > 0 || (c.armoredIntelRevenue ?? 0) > 0) {
    recordInqCharge(save, "illegal-intel-trade");
  }
  if ((c.intelFakeSubmitted ?? 0) > 0) recordInqCharge(save, "false-testimony");
  if (c.armoredTankCaptured || c.armoredTankLeased) {
    recordInqCharge(save, "illegal-military-vehicle");
  }
  if ((c.labUseCount ?? 0) > 0) recordInqCharge(save, "unlicensed-magic-exp");
  if (c.armoredAchievements?.includes("tank-into-town")) {
    recordInqCharge(save, "public-traffic-hazard");
  }
  if (c.labUnlockedRelics?.includes("royal-crown") && (c.labUseCount ?? 0) > 0) {
    recordInqCharge(save, "royal-usurpation");
  }
  return c.inqCharges ?? [];
}

export interface IndictmentSnapshot {
  caseNo: string;
  defendant: string;
  chargeCount: number;
  charges: InqChargeDef[];
  totalDebt: number;
  illegalVehicle: string;
  diplomacyStatus: string;
  defenseLawyer: string;
}

export function buildIndictmentSnapshot(save: Save): IndictmentSnapshot {
  const c = ensureChaosSave(save);
  const ownedIds = syncChargesFromSave(save);
  const charges = INQ_CHARGE_CATALOG.filter((ch) => ownedIds.includes(ch.id));
  const totalDebt =
    (c.armoredDebtCoins ?? 0) +
    (c.labDebtCoins ?? 0) +
    (c.inqFineDebt ?? 0) +
    (c.loanDefaults ?? 0) * 18;
  const hasVehicle = !!(c.armoredTankCaptured || c.armoredTankLeased);
  return {
    caseNo: "王国公诉 · 第 0001 号",
    defendant: "持灯者（晨露旅者）",
    chargeCount: charges.length,
    charges,
    totalDebt,
    illegalVehicle: hasVehicle ? "MBT-99M 极渊主战坦克（无牌照）" : "暂无重型违章载具（待查）",
    diplomacyStatus:
      c.diplomacyState === "anti-fraud-coop" || (c.serenaDispleasure ?? 0) >= 40
        ? "两国抗议与管辖权争夺同时进行中"
        : "外交摩擦持续发生中",
    defenseLawyer: "无人愿意担任",
  };
}

// ── Squadron AI (6 Differentiated Enchanted Riders) ─────────────────────────
export type SquadronRiderKind =
  | "dawn"
  | "thunder"
  | "frost"
  | "holy"
  | "banner"
  | "commander";

export interface SquadronRiderMeta {
  readonly kind: SquadronRiderKind;
  readonly name: string;
  readonly role: string;
  readonly color: number;
  readonly absurdity: string;
}

export const SQUADRON_ROSTER: readonly SquadronRiderMeta[] = [
  {
    kind: "dawn",
    name: "晨辉重骑 · 赫利俄斯",
    role: "光属性广域冲锋",
    color: 0xffdf72,
    absurdity: "冲锋时产生刺眼到掉帧的金色圣光",
  },
  {
    kind: "thunder",
    name: "雷霆重骑 · 沃尔特",
    role: "雷属性附魔骑枪",
    color: 0x8ae2ff,
    absurdity: "命中附带短暂麻痹；撞上霜铁重骑必炸兼容事故",
  },
  {
    kind: "frost",
    name: "霜铁重骑 · 格拉西亚",
    role: "冰属性附魔骑枪",
    color: 0xb0f4ff,
    absurdity: "路过留下冰面减速带；跟雷霆放一块有 bug",
  },
  {
    kind: "holy",
    name: "圣裁重骑 · 尤里安",
    role: "破盾/反宝具/反坦克",
    color: 0xffe9d4,
    absurdity: "骑枪自带破魔符文，坦克 APS 也看不懂这玩意",
  },
  {
    kind: "banner",
    name: "王旗重骑 · 巴尔德",
    role: "全队士气强化旗手",
    color: 0xff627a,
    absurdity: "持旗时全队提速 20%；倒下后其余骑兵红眼暴怒",
  },
  {
    kind: "commander",
    name: "皇家骑士长 · 莱昂哈特",
    role: "集群编队统领",
    color: 0xffb347,
    absurdity: "边以 500 码时速冲锋边用扩音术宣读十项罪名",
  },
];

export type SquadronRiderPhase =
  | "formation"
  | "charge"
  | "dismounted"
  | "frozen-compat"
  | "defeated";

export interface SquadronRider {
  id: string;
  slotIndex: number;
  meta: SquadronRiderMeta;
  x: number;
  y: number;
  vx: number;
  facing: -1 | 1;
  hp: number;
  maxHp: number;
  phase: SquadronRiderPhase;
  phaseUntil: number;
  parriedThisWave: boolean;
  hitThisCharge: boolean;
  enraged: boolean;
  chantBubble: string | null;
}

export interface FrostPatch {
  x: number;
  y: number;
  until: number;
}

export interface RoyalSquadronRuntime {
  active: boolean;
  waveCount: number;
  parriesThisWave: number;
  pileupTriggered: boolean;
  compatAccidentTriggered: boolean;
  bannerFell: boolean;
  riders: SquadronRider[];
  frostPatches: FrostPatch[];
  waveChargeDir: -1 | 1;
  nextWaveAt: number;
  callout: string | null;
  calloutUntil: number;
}

export function createRoyalSquadronRuntime(): RoyalSquadronRuntime {
  return {
    active: false,
    waveCount: 0,
    parriesThisWave: 0,
    pileupTriggered: false,
    compatAccidentTriggered: false,
    bannerFell: false,
    riders: [],
    frostPatches: [],
    waveChargeDir: -1,
    nextWaveAt: -999,
    callout: null,
    calloutUntil: -999,
  };
}

export function spawnRoyalSquadron(
  sq: RoyalSquadronRuntime,
  heroX: number,
  heroY: number,
  now: number,
  chargeDir?: -1 | 1,
): void {
  const dir: -1 | 1 = chargeDir ?? (heroX < -2000 ? 1 : -1);
  sq.active = true;
  sq.waveCount = 1;
  sq.parriesThisWave = 0;
  sq.pileupTriggered = false;
  sq.compatAccidentTriggered = false;
  sq.bannerFell = false;
  sq.waveChargeDir = dir;
  sq.frostPatches = [];
  sq.callout = "🎺 西维皇家重骑兵团（6 骑统一编队）破门杀到！连弹前两骑可引爆连环追尾！";
  sq.calloutUntil = now + 4.0;

  sq.riders = SQUADRON_ROSTER.map((meta, idx) => ({
    id: `squad-${idx}-${Math.floor(now * 10)}`,
    slotIndex: idx,
    meta,
    x: heroX - dir * (440 + idx * 88),
    y: heroY,
    vx: 0,
    facing: dir,
    hp: meta.kind === "commander" ? 18 : meta.kind === "banner" ? 14 : 11,
    maxHp: meta.kind === "commander" ? 18 : meta.kind === "banner" ? 14 : 11,
    phase: "formation",
    phaseUntil: now + 0.95 + idx * 0.08,
    parriedThisWave: false,
    hitThisCharge: false,
    enraged: false,
    chantBubble:
      meta.kind === "commander"
        ? "「皇家骑士长宣读：涉嫌袭击执政官、无牌驾驶等数罪并罚——」"
        : null,
  }));
}

export interface SquadronStepResult {
  heroHits: {
    rider: SquadronRider;
    damage: number;
    isThunderParalyze: boolean;
    isFrostChill: boolean;
    isHolyShieldBreak: boolean;
    isMagicLance: boolean;
  }[];
  pileupTriggeredNow: boolean;
  compatAccidentNow: boolean;
  squadronDefeatedNow: boolean;
  broadcast: string | null;
}

export function stepRoyalSquadron(
  sq: RoyalSquadronRuntime,
  heroX: number,
  heroY: number,
  save: Save,
  dt: number,
  now: number,
): SquadronStepResult {
  const res: SquadronStepResult = {
    heroHits: [],
    pileupTriggeredNow: false,
    compatAccidentNow: false,
    squadronDefeatedNow: false,
    broadcast: null,
  };
  sq.frostPatches = sq.frostPatches.filter((f) => now < f.until);
  if (!sq.active) return res;

  const bannerAlive = sq.riders.some(
    (r) => r.meta.kind === "banner" && r.phase !== "defeated",
  );
  if (!bannerAlive && !sq.bannerFell) {
    sq.bannerFell = true;
    for (const r of sq.riders) {
      if (r.phase !== "defeated") r.enraged = true;
    }
    res.broadcast = "🚩 王旗重骑倒下！其余西维皇家重骑兵全员红眼暴怒！";
    sq.callout = res.broadcast;
    sq.calloutUntil = now + 3.0;
  }

  let aliveCount = 0;
  let allDoneThisWave = true;

  for (const r of sq.riders) {
    if (r.phase === "defeated") continue;
    aliveCount++;

    if (r.phase === "dismounted" || r.phase === "frozen-compat") {
      r.vx *= Math.exp(-dt * 7);
      r.x += r.vx * dt;
      if (now >= r.phaseUntil) {
        r.phase = "formation";
        r.phaseUntil = now + 0.85;
        r.parriedThisWave = false;
        r.hitThisCharge = false;
      } else {
        allDoneThisWave = false;
      }
      continue;
    }

    const speedMult = (bannerAlive ? 1.2 : 1.0) * (r.enraged ? 1.32 : 1.0);
    if (r.phase === "formation") {
      allDoneThisWave = false;
      const desiredX = heroX - sq.waveChargeDir * (420 + r.slotIndex * 82);
      r.facing = heroX >= r.x ? 1 : -1;
      r.x += Math.max(-280 * dt, Math.min(280 * dt, (desiredX - r.x) * 3 * dt));
      r.y = heroY;
      if (now >= r.phaseUntil) {
        r.phase = "charge";
        r.facing = heroX >= r.x ? 1 : -1;
        r.hitThisCharge = false;
        r.parriedThisWave = false;
        r.phaseUntil = now + 1.45;
        if (r.meta.kind === "commander") {
          const cnt = Math.max(1, save.chaos?.inqCharges?.length ?? 1);
          r.chantBubble = `「持灯者身负 ${cnt} 项罪名！全队贯穿冲锋！」`;
        }
      }
      continue;
    }

    if (r.phase === "charge") {
      allDoneThisWave = false;
      r.vx = r.facing * (r.meta.kind === "dawn" ? 560 : 510) * speedMult;
      r.x += r.vx * dt;
      if (r.meta.kind === "frost" && sq.frostPatches.length < 18) {
        const last = sq.frostPatches[sq.frostPatches.length - 1];
        if (!last || Math.abs(last.x - r.x) > 54) {
          sq.frostPatches.push({ x: r.x, y: r.y, until: now + 4.5 });
        }
      }

      if (
        !r.hitThisCharge &&
        Math.abs(r.x - heroX) < (r.meta.kind === "dawn" ? 64 : 46) &&
        Math.abs(r.y - heroY) < 62
      ) {
        r.hitThisCharge = true;
        res.heroHits.push({
          rider: r,
          damage: r.meta.kind === "holy" || r.enraged ? 2 : 1,
          isThunderParalyze: r.meta.kind === "thunder",
          isFrostChill: r.meta.kind === "frost",
          isHolyShieldBreak: r.meta.kind === "holy",
          isMagicLance: true,
        });
      }

      if (now >= r.phaseUntil) {
        r.phase = "formation";
        r.phaseUntil = now + 0.75 + r.slotIndex * 0.08;
      }
    }
  }

  if (aliveCount === 0) {
    sq.active = false;
    res.squadronDefeatedNow = true;
    res.broadcast = "⚖ 西维皇家重骑兵团已被击溃！最高特别司法权「Lord Inquisitor」即将降临开庭！";
    return res;
  }

  if (allDoneThisWave) {
    sq.waveCount += 1;
    sq.parriesThisWave = 0;
    sq.waveChargeDir = (sq.waveChargeDir * -1) as -1 | 1;
  }

  return res;
}

export function parrySquadronRider(
  sq: RoyalSquadronRuntime,
  heroX: number,
  save: Save,
  now: number,
): {
  parriedRider: SquadronRider | null;
  pileupCount: number;
  compatAccident: boolean;
  callout: string | null;
} {
  if (!sq.active) {
    return { parriedRider: null, pileupCount: 0, compatAccident: false, callout: null };
  }
  const cand = sq.riders.find(
    (r) =>
      r.phase === "charge" &&
      !r.parriedThisWave &&
      Math.abs(r.x - heroX) < 130,
  );
  if (!cand) {
    return { parriedRider: null, pileupCount: 0, compatAccident: false, callout: null };
  }

  cand.parriedThisWave = true;
  cand.phase = "dismounted";
  cand.phaseUntil = now + 3.2;
  cand.vx = -cand.facing * 180;
  cand.hp = Math.max(1, cand.hp - 2);
  sq.parriesThisWave += 1;

  const inqCfg = getEdgeInquisitionConfig();
  const pileupNeed = inqCfg?.doubleParryPileupCount ?? 2;
  // Hardcore double-parry requirement: 1st parry warns, 2nd parry in same wave triggers domino pileup!
  if (sq.parriesThisWave < pileupNeed) {
    const callout = `⚔ 弹反 ${cand.meta.name} 落马！再弹一骑即可引发连环追尾交通事故！`;
    sq.callout = callout;
    sq.calloutUntil = now + 2.5;
    return { parriedRider: cand, pileupCount: 0, compatAccident: false, callout };
  }

  // Trigger multi-rider chain pileup!
  let pileupCount = 0;
  const trailing = sq.riders.filter(
    (r) =>
      r.id !== cand.id &&
      (r.phase === "charge" || r.phase === "formation") &&
      Math.abs(r.x - cand.x) < 420,
  );
  const involvedKinds = new Set<SquadronRiderKind>([cand.meta.kind]);
  for (const t of trailing.slice(0, 3)) {
    t.phase = "dismounted";
    t.phaseUntil = now + 3.6;
    t.vx = (t.slotIndex % 2 === 0 ? -1 : 1) * 230;
    t.hp = Math.max(1, t.hp - 3);
    pileupCount += 1;
    involvedKinds.add(t.meta.kind);
  }
  sq.parriesThisWave = 0;
  sq.pileupTriggered = true;
  unlockInqAchievement(save, "royal-traffic-accident");

  // Check Thunder + Frost friendly collision compatibility accident!
  const thunderR = sq.riders.find((r) => r.meta.kind === "thunder");
  const frostR = sq.riders.find((r) => r.meta.kind === "frost");
  let compatAccident = false;
  if (
    thunderR &&
    frostR &&
    thunderR.phase !== "defeated" &&
    frostR.phase !== "defeated" &&
    (involvedKinds.has("thunder") ||
      involvedKinds.has("frost") ||
      Math.abs(thunderR.x - frostR.x) < 320)
  ) {
    compatAccident = true;
    sq.compatAccidentTriggered = true;
    for (const r of [thunderR, frostR]) {
      if (r.phase !== "defeated") {
        r.phase = "frozen-compat";
        r.phaseUntil = now + 3.0;
        r.hp = Math.max(1, r.hp - 3);
      }
    }
  }

  const callout = compatAccident
    ? `${CAVALRY_PILEUP_BROADCAST} 并触发 ${THUNDER_FROST_COMPAT_LINE}`
    : `${CAVALRY_PILEUP_BROADCAST} 追尾翻车 ×${pileupCount + 1} 骑（倒地双倍伤）！`;
  sq.callout = callout;
  sq.calloutUntil = now + 4.2;
  return { parriedRider: cand, pileupCount, compatAccident, callout };
}

export function hitSquadronRider(
  rider: SquadronRider,
  rawDmg: number,
): { dealt: number; defeated: boolean } {
  if (rider.phase === "defeated") return { dealt: 0, defeated: false };
  const mult =
    rider.phase === "dismounted" || rider.phase === "frozen-compat" ? 2 : 1;
  const dealt = Math.max(1, Math.round(rawDmg * mult));
  rider.hp = Math.max(0, rider.hp - dealt);
  if (rider.hp <= 0) {
    rider.phase = "defeated";
    rider.vx = 0;
    return { dealt, defeated: true };
  }
  return { dealt, defeated: false };
}

// ── Lord Inquisitor Boss + Courtroom Plea + Jurisdiction Dispute ─────────────
export type TrialPleaId =
  | "confess"
  | "lawyer"
  | "blame-serena"
  | "immunity"
  | "trial-by-combat"
  | "attack-inquisitor";

export type InquisitorAttackKind =
  | "gavel-slash"
  | "evidence-barrage"
  | "final-verdict";

export interface InquisitorBossRuntime {
  active: boolean;
  enragedStart: boolean;
  courtStage: 1 | 2 | 3 | 4 | 5 | 6;
  x: number;
  y: number;
  vx: number;
  facing: -1 | 1;
  hp: number;
  maxHp: number;
  barrierLeft: number;
  barrierRight: number;
  phase:
    | "announce"
    | "duel"
    | "windup"
    | "strike"
    | "objection-stun"
    | "recess"
    | "defeated";
  phaseUntil: number;
  attackKind: InquisitorAttackKind;
  parryWindowOpen: boolean;
  hitThisAttack: boolean;
  objectionChain: number;
  totalObjections: number;
  banRelicsUntil: number;
  frozenCoinsHeld: number;
  nextSummonAt: number;
  lastDecreeLine: string;
}

export interface InquisitionRuntime {
  dossierOpen: boolean;
  dossierTab: "indictment" | "forces" | "achievements";
  mobilizationActive: boolean;
  mobilizationRemaining: number;
  valentinFeedback: string | null;
  valentinFeedbackUntil: number;
  squadron: RoyalSquadronRuntime;
  activeTrial: boolean;
  trialOutcomeNote: string | null;
  tankAuditOpen: boolean;
  tankImpoundedUntil: number;
  jurisdictionOpen: boolean;
  boss: InquisitorBossRuntime;
  pendingSummonPhantoms: boolean;
}

export function createInquisitorBossRuntime(
  heroX = 760,
  heroY = 1100,
): InquisitorBossRuntime {
  return {
    active: false,
    enragedStart: false,
    courtStage: 1,
    x: heroX + 260,
    y: heroY,
    vx: 0,
    facing: -1,
    hp: 360,
    maxHp: 360,
    barrierLeft: heroX - 420,
    barrierRight: heroX + 420,
    phase: "announce",
    phaseUntil: -999,
    attackKind: "gavel-slash",
    parryWindowOpen: false,
    hitThisAttack: false,
    objectionChain: 0,
    totalObjections: 0,
    banRelicsUntil: -999,
    frozenCoinsHeld: 0,
    nextSummonAt: -999,
    lastDecreeLine: "「第一庭：禁止逃避审判——临时司法结界展开！」",
  };
}

export function createInquisitionRuntime(): InquisitionRuntime {
  return {
    dossierOpen: false,
    dossierTab: "indictment",
    mobilizationActive: false,
    mobilizationRemaining: 0,
    valentinFeedback: null,
    valentinFeedbackUntil: -999,
    squadron: createRoyalSquadronRuntime(),
    activeTrial: false,
    trialOutcomeNote: null,
    tankAuditOpen: false,
    tankImpoundedUntil: -999,
    jurisdictionOpen: false,
    boss: createInquisitorBossRuntime(),
    pendingSummonPhantoms: false,
  };
}

export function hitValentinInManor(
  save: Save,
  rt: InquisitionRuntime,
  now: number,
): { firstStrike: boolean; line: string } {
  const c = ensureChaosSave(save);
  const firstStrike = !rt.mobilizationActive && !rt.squadron.active;
  c.inqValentinHits = (c.inqValentinHits ?? 0) + 1;
  recordInqCharge(save, "assault-archon");
  unlockInqAchievement(save, "archon-unwelcome");

  if (!rt.mobilizationActive && !rt.squadron.active && !rt.boss.active) {
    const inqCfg = getEdgeInquisitionConfig();
    if (!getEdgeAuthority().sessionToken) {
      triggerEdgeTamperLock("司法校准凭证未就绪");
    }
    rt.mobilizationActive = true;
    rt.mobilizationRemaining = inqCfg?.mobilizeSec ?? 30.0;
    rt.valentinFeedback = `⚖ 瓦伦丁理了理衣领：${VALENTIN_FIRST_HIT_LINE}`;
    rt.valentinFeedbackUntil = now + 5.0;
    return { firstStrike: true, line: rt.valentinFeedback };
  }

  rt.valentinFeedback = `✍ 瓦伦丁挥笔狂记（第 ${c.inqValentinHits} 击）：${VALENTIN_EXTRA_HIT_LINE}`;
  rt.valentinFeedbackUntil = now + 4.5;
  return { firstStrike: false, line: rt.valentinFeedback };
}

export function skipMobilizationNow(rt: InquisitionRuntime): void {
  if (rt.mobilizationActive) {
    rt.mobilizationRemaining = 0.01;
  }
}

export function stepMobilization(
  rt: InquisitionRuntime,
  heroX: number,
  heroY: number,
  dt: number,
  now: number,
): { deployedNow: boolean; broadcast: string | null } {
  if (!rt.mobilizationActive) return { deployedNow: false, broadcast: null };
  rt.mobilizationRemaining = Math.max(0, rt.mobilizationRemaining - dt);
  if (rt.mobilizationRemaining <= 0) {
    rt.mobilizationActive = false;
    spawnRoyalSquadron(rt.squadron, heroX, heroY, now);
    return {
      deployedNow: true,
      broadcast: "🎺 30 秒倒计时归零！西维皇家重骑兵团全境破门集群冲锋！",
    };
  }
  return { deployedNow: false, broadcast: null };
}

export function startInquisitorBossFight(
  save: Save,
  rt: InquisitionRuntime,
  heroX: number,
  heroY: number,
  now: number,
  enragedStart: boolean,
  barrierMinX = -5600,
  barrierMaxX = 45000,
): void {
  const inqCfg = getEdgeInquisitionConfig();
  if (!inqCfg) {
    triggerEdgeTamperLock("司法庭审校准凭证缺失");
    return;
  }
  const b = createInquisitorBossRuntime(
    Math.max(barrierMinX + 90, Math.min(barrierMaxX - 90, heroX + 260)),
    heroY,
  );
  b.active = true;
  b.enragedStart = enragedStart;
  b.courtStage = enragedStart ? 3 : 1;
  b.hp = enragedStart ? inqCfg.bossEnragedHp : inqCfg.bossBaseHp;
  b.maxHp = b.hp;
  b.barrierLeft = Math.max(barrierMinX + 36, heroX - 420);
  b.barrierRight = Math.min(barrierMaxX - 36, heroX + 420);
  b.banRelicsUntil = now + inqCfg.courtBanRelicSec;
  // Property preservation: temporarily freeze up to 15 coins
  const held = Math.min(15, save.beadCoins ?? 0);
  if (held > 0) {
    chaosSpendBeadCoins(save, held);
    b.frozenCoinsHeld = held;
  }
  b.phase = "announce";
  b.phaseUntil = now + 1.5;
  b.nextSummonAt = now + 12;
  b.lastDecreeLine = enragedStart
    ? "⚖ 「竟敢拔剑抗法！一二三四庭全开——司法结界锁定，禁用劣等宝具 8 秒！」"
    : "⚖ 「决斗审判成立！第一庭结界展开 · 第二庭禁封劣等宝具 8 秒！」";
  rt.boss = b;
}

export function openInquisitorTrialOrAudit(
  save: Save,
  rt: InquisitionRuntime,
  tankMounted: boolean,
): void {
  syncChargesFromSave(save);
  rt.dossierOpen = false;
  if (tankMounted) {
    rt.tankAuditOpen = true;
    rt.activeTrial = false;
  } else {
    rt.activeTrial = true;
    rt.tankAuditOpen = false;
  }
}

export function resolveTankAuditChoice(
  save: Save,
  rt: InquisitionRuntime,
  choice: "surrender-tank" | "refuse-tank",
  heroX: number,
  heroY: number,
  now: number,
): { dismountTank: boolean; startBoss: boolean; line: string } {
  rt.tankAuditOpen = false;
  unlockInqAchievement(save, "tank-no-license");
  if (choice === "surrender-tank") {
    rt.tankImpoundedUntil = now + 20;
    rt.activeTrial = true;
    rt.trialOutcomeNote =
      "📋 无牌照 MBT-99M 已被西维司法机关暂扣封存 20 秒！现在请对《第 0001 号公诉》做出答辩。";
    return {
      dismountTank: true,
      startBoss: false,
      line: "🔒 坦克已贴上西维高院金色封条（查封 20 秒），请继续受审！",
    };
  }
  recordInqCharge(save, "illegal-military-vehicle");
  recordInqCharge(save, "contempt-of-court");
  startInquisitorBossFight(save, rt, heroX, heroY, now, true);
  return {
    dismountTank: false,
    startBoss: true,
    line: "⚖ 大审判官：「很好！再追加一条涉嫌非法取得军用资产——连人带坦克一起就地执行！」",
  };
}

export function resolveTrialPlea(
  save: Save,
  rt: InquisitionRuntime,
  plea: TrialPleaId,
  heroX: number,
  heroY: number,
  now: number,
): {
  outcome: "settled" | "jurisdiction-dispute" | "boss-duel" | "boss-enraged";
  line: string;
} {
  const c = ensureChaosSave(save);
  rt.activeTrial = false;

  if (plea === "confess") {
    const penalty = Math.max(5, Math.floor((save.beadCoins ?? 0) * 0.4));
    chaosSpendBeadCoins(save, penalty);
    const line = `⚖ 大审判官：「本庭已记录您的认罪态度——罚缴诉讼费 ${penalty} 珠币。备注：坦克贷款与科研债务依然保留，一分不少！」`;
    rt.trialOutcomeNote = line;
    return { outcome: "settled", line };
  }

  if (plea === "lawyer") {
    c.inqFineDebt = (c.inqFineDebt ?? 0) + 15;
    c.inqTrialRefusals = (c.inqTrialRefusals ?? 0) + 1;
    if (c.inqTrialRefusals >= 3) unlockInqAchievement(save, "demand-appeal");
    const line =
      "⚖ 书记官宣布：「全大陆律协已一致退回您的委托——无人愿意担任您的辩护律师！」司法欠款 +15 珠币。";
    rt.trialOutcomeNote = line;
    return { outcome: "settled", line };
  }

  if (plea === "blame-serena") {
    c.inqTrialRefusals = (c.inqTrialRefusals ?? 0) + 1;
    if (c.inqTrialRefusals >= 3) unlockInqAchievement(save, "demand-appeal");
    rt.jurisdictionOpen = true;
    unlockInqAchievement(save, "jurisdiction-dispute");
    evaluateInqAchievements(save);
    const line =
      "🌙⚖ 《谁有权惩罚持灯者》爆发！塞蕾娜与大审判官为「桌脚下的《封关律》」吵翻法庭，你趁乱获得暂缓脱身！";
    rt.trialOutcomeNote = line;
    return { outcome: "jurisdiction-dispute", line };
  }

  if (plea === "immunity") {
    c.inqTrialRefusals = (c.inqTrialRefusals ?? 0) + 1;
    if (c.inqTrialRefusals >= 3) unlockInqAchievement(save, "demand-appeal");
    recordInqCharge(save, "false-testimony");
    startInquisitorBossFight(save, rt, heroX, heroY, now, true);
    return {
      outcome: "boss-enraged",
      line: "⚖ 大审判官：「经核验，阁下的外交通行印章系黑市胡萝卜刻制！追加『提供虚假证词』当庭拿下！」",
    };
  }

  if (plea === "attack-inquisitor") {
    recordInqCharge(save, "contempt-of-court");
    startInquisitorBossFight(save, rt, heroX, heroY, now, true);
    return {
      outcome: "boss-enraged",
      line: "⚖ 大审判官：「当庭殴打大审判官！全部六庭紧急授权——终审判决预备！」",
    };
  }

  // trial-by-combat
  startInquisitorBossFight(save, rt, heroX, heroY, now, false);
  return {
    outcome: "boss-duel",
    line: "⚖ 大审判官抽出金色圣裁法典剑：「决斗审判正式开庭！提示：精准弹反可提出『异议成立！』」",
  };
}

export interface InquisitorStepEvent {
  heroDamage?: {
    amount: number;
    attackKind: InquisitorAttackKind;
    parryable: boolean;
  };
  callout?: string;
  summonPhantoms?: boolean;
  defeatedNow?: boolean;
}

export function stepInquisitorBoss(
  b: InquisitorBossRuntime,
  heroX: number,
  heroY: number,
  save: Save,
  dt: number,
  now: number,
): InquisitorStepEvent {
  const ev: InquisitorStepEvent = {};
  if (!b.active || b.phase === "defeated") return ev;

  if (b.hp <= 0) {
    b.active = false;
    b.phase = "defeated";
    if (b.frozenCoinsHeld > 0) {
      chaosGrantBeadCoins(save, b.frozenCoinsHeld);
      b.frozenCoinsHeld = 0;
    }
    const c = ensureChaosSave(save);
    c.inqBossDefeated = (c.inqBossDefeated ?? 0) + 1;
    chaosGrantBeadCoins(save, 38);
    ev.defeatedNow = true;
    ev.callout = "⚖ Lord Inquisitor 暂且收剑休庭：「本次决斗记录在案。退还查封财产并赏 38 珠币，下回继续上诉！」";
    return ev;
  }

  b.facing = heroX >= b.x ? 1 : -1;
  const chargesCount = Math.max(1, save.chaos?.inqCharges?.length ?? 1);

  // Advance Court Stage smoothly based on HP & time
  const hpRatio = b.hp / b.maxHp;
  if (hpRatio <= 0.45 && b.courtStage < 6) {
    b.courtStage = 6;
    b.lastDecreeLine = "⚖ 「第六庭：上诉驳回！所有反抗一律按终审判决重处！」";
    ev.callout = b.lastDecreeLine;
  } else if (hpRatio <= 0.7 && b.courtStage < 5) {
    b.courtStage = 5;
    b.lastDecreeLine = "⚖ 「第五庭：武装抗法！传唤皇家重骑兵幻影助审！」";
    ev.callout = b.lastDecreeLine;
    ev.summonPhantoms = true;
  } else if (hpRatio <= 0.85 && b.courtStage < 3) {
    b.courtStage = 3;
    b.lastDecreeLine = `⚖ 「第三庭：证据确凿！依 ${chargesCount} 项罪状档案加码裁决剑势！」`;
    ev.callout = b.lastDecreeLine;
  }

  if (b.phase === "announce" || b.phase === "objection-stun" || b.phase === "recess") {
    b.parryWindowOpen = false;
    b.vx *= Math.exp(-dt * 8);
    if (now >= b.phaseUntil) {
      b.phase = "duel";
      b.phaseUntil = now + 0.85;
    }
    return ev;
  }

  if (now >= b.nextSummonAt && b.courtStage >= 5) {
    b.nextSummonAt = now + 13;
    ev.summonPhantoms = true;
  }

  const dist = Math.abs(heroX - b.x);
  if (b.phase === "duel") {
    b.parryWindowOpen = false;
    if (dist > 140) {
      b.vx = b.facing * (b.courtStage >= 6 ? 245 : 195);
    } else {
      b.vx *= Math.exp(-dt * 8);
    }
    b.x = Math.max(b.barrierLeft + 44, Math.min(b.barrierRight - 44, b.x + b.vx * dt));
    if (now >= b.phaseUntil) {
      b.phase = "windup";
      b.hitThisAttack = false;
      b.attackKind =
        b.courtStage >= 6
          ? "final-verdict"
          : dist > 230 || chargesCount >= 5
            ? "evidence-barrage"
            : "gavel-slash";
      b.phaseUntil = now + (b.attackKind === "final-verdict" ? 0.72 : 0.56);
      b.parryWindowOpen = true;
    }
    return ev;
  }

  if (b.phase === "windup") {
    b.parryWindowOpen = true;
    b.vx *= Math.exp(-dt * 10);
    if (now >= b.phaseUntil) {
      b.phase = "strike";
      b.phaseUntil = now + 0.34;
    }
    return ev;
  }

  if (b.phase === "strike") {
    b.parryWindowOpen = true;
    const lungeSpeed = b.attackKind === "final-verdict" ? 460 : 320;
    b.x = Math.max(
      b.barrierLeft + 44,
      Math.min(b.barrierRight - 44, b.x + b.facing * lungeSpeed * dt),
    );
    const hitRange = b.attackKind === "evidence-barrage" ? 260 : 128;
    if (!b.hitThisAttack && Math.abs(b.x - heroX) < hitRange && Math.abs(b.y - heroY) < 88) {
      b.hitThisAttack = true;
      ev.heroDamage = {
        amount: b.attackKind === "final-verdict" ? 2 : 1,
        attackKind: b.attackKind,
        parryable: true,
      };
    }
    if (now >= b.phaseUntil) {
      b.parryWindowOpen = false;
      b.phase = "duel";
      b.phaseUntil = now + (b.courtStage >= 6 ? 0.75 : 1.05);
    }
  }
  return ev;
}

export function parryInquisitorAttack(
  b: InquisitorBossRuntime,
  save: Save,
  now: number,
): { objection: boolean; recess: boolean; callout: string } {
  if (!b.active || !b.parryWindowOpen) {
    return { objection: false, recess: false, callout: "" };
  }
  b.parryWindowOpen = false;
  b.objectionChain += 1;
  b.totalObjections += 1;
  unlockInqAchievement(save, "objection-sustained");

  const inqCfg = getEdgeInquisitionConfig();
  const chainNeed = inqCfg?.recessParryChain ?? 3;
  if (b.objectionChain >= chainNeed) {
    b.objectionChain = 0;
    b.phase = "recess";
    b.phaseUntil = now + 3.2;
    b.hp = Math.max(0, b.hp - 48);
    b.lastDecreeLine = "⚖ 「三连异议成立——本庭要求暂时休庭！！（大破防 -48）」";
    return {
      objection: true,
      recess: true,
      callout: "⚖ 异议三连击！「本庭要求暂时休庭！」大审判官陷入 3.2 秒休庭大硬直！",
    };
  }

  b.phase = "objection-stun";
  b.phaseUntil = now + 1.85;
  b.hp = Math.max(0, b.hp - 18);
  b.lastDecreeLine = `⚖ 「异议成立！（${b.objectionChain}/3）本庭需重新审查刚才的裁决是否合法！」`;
  return {
    objection: true,
    recess: false,
    callout: `⚖ 异议成立！(${b.objectionChain}/3) 大审判官陷入程序合法性审查硬直！`,
  };
}

export function hitInquisitorBoss(
  b: InquisitorBossRuntime,
  rawDmg: number,
): { dealt: number; defeated: boolean } {
  if (!b.active || b.phase === "defeated") return { dealt: 0, defeated: false };
  const mult =
    b.phase === "recess" ? 2.0 : b.phase === "objection-stun" ? 1.5 : 1.0;
  const dealt = Math.max(1, Math.round(rawDmg * mult));
  b.hp = Math.max(0, b.hp - dealt);
  return { dealt, defeated: b.hp <= 0 };
}

// ── 9 Judicial Achievements ──────────────────────────────────────────────────
export interface InqAchievementDef {
  readonly id: string;
  readonly badge: string;
  readonly title: string;
  readonly condition: string;
}

export const INQ_ACHIEVEMENTS: readonly InqAchievementDef[] = [
  {
    id: "archon-unwelcome",
    badge: "🏛",
    title: "《执政官不欢迎你》",
    condition: "在执政官府邸首次殴打北境执政官瓦伦丁。",
  },
  {
    id: "six-riders-funeral",
    badge: "🐎",
    title: "《六骑送终》",
    condition: "在西维皇家重骑兵团六骑集群冲锋事件中光荣阵亡。",
  },
  {
    id: "royal-traffic-accident",
    badge: "🚨",
    title: "《皇家交通事故》",
    condition: "同轮连弹前两骑引爆多米诺连锁坠马事故。",
  },
  {
    id: "objection-sustained",
    badge: "⚖",
    title: "《异议成立！》",
    condition: "成功弹反大审判官的司法攻击使其陷入合法性审查硬直。",
  },
  {
    id: "outlaw-ten",
    badge: "📜",
    title: "《法外狂徒》",
    condition: "累计集齐全部 10 项西维王国公诉罪名。",
  },
  {
    id: "demand-appeal",
    badge: "📢",
    title: "《我要求上诉》",
    condition: "连续三次拒绝或驳回审判结果。",
  },
  {
    id: "tank-no-license",
    badge: "🚜",
    title: "《坦克没有牌照》",
    condition: "驾驶无牌照 MBT-99M 坦克接受大审判官资产保全审查。",
  },
  {
    id: "jurisdiction-dispute",
    badge: "👑",
    title: "《司法管辖权之争》",
    condition: "同时成为月之王女与西维大审判官争夺惩戒权的被告。",
  },
  {
    id: "continent-only-defendant",
    badge: "🌍",
    title: "《全大陆唯一被告》",
    condition: "同时受到精灵王庭不悦、SCIB 嫌疑与西维司法罪状三方制裁。",
  },
];

export function unlockInqAchievement(save: Save, id: string): boolean {
  const c = ensureChaosSave(save);
  if (!c.inqAchievements) c.inqAchievements = [];
  if (c.inqAchievements.includes(id)) return false;
  c.inqAchievements.push(id);
  return true;
}

export function evaluateInqAchievements(save: Save): void {
  const c = ensureChaosSave(save);
  const charges = c.inqCharges ?? [];
  if (charges.length >= INQ_CHARGE_CATALOG.length) {
    unlockInqAchievement(save, "outlaw-ten");
  }
  const hasCourtWrath = (c.serenaDispleasure ?? 0) >= 20 || (c.serenaAnger ?? 0) >= 2 || !!c.serenaLawEnacted;
  const hasScibWrath = (c.scibSuspicion ?? 0) >= 20 || (save.town?.wantedPeak ?? 0) >= 1;
  const hasSiviJudicial = charges.length >= 1;
  if (hasCourtWrath && hasScibWrath && hasSiviJudicial) {
    unlockInqAchievement(save, "continent-only-defendant");
  }
}

export function inquisitionBehavioralDigest(): string {
  return [
    CHAOS_V15_TITLE,
    CHAOS_V15_PATCH_HEADLINE,
    INQ_LEGAL_DISCLAIMER,
    String(VALENTIN_MANOR_X),
    INQ_CHARGE_CATALOG.map((c) => `${c.id}:${c.fineWeight}`).join(","),
    SQUADRON_ROSTER.map((r) => `${r.kind}:${r.name}`).join(","),
    INQ_ACHIEVEMENTS.map((a) => a.id).join(","),
  ].join("\n");
}
