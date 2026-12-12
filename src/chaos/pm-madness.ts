import { chaosGrantBeadCoins, type Save } from "../state.ts";

export type ChaosHotfixId =
  | "nerf-speed"
  | "nerf-aggro"
  | "inflation-buff"
  | "tax-audit"
  | "pm-kpi-boost";

export interface ActiveChaosHotfix {
  id: ChaosHotfixId;
  tag: string;
  title: string;
  detail: string;
  bornAt: number;
  untilAt: number;
  enemySpeedMult: number;
  energyRegenMult: number;
  shieldGrant?: number;
}

export type ChaosPopupKind = "wheelchair" | "dew-loan";

export interface ChaosPopupOption {
  id: string;
  key: string;
  label: string;
  hint: string;
  tone: "gold" | "danger" | "neutral";
}

export interface ChaosPopupState {
  kind: ChaosPopupKind;
  title: string;
  subtitle: string;
  body: string;
  badge: string;
  options: ChaosPopupOption[];
  dismissible: boolean;
}

export interface DewLoanRuntime {
  active: boolean;
  usedThisFight: boolean;
  expiresAt: number;
  durationSec: number;
  defaultedThisFight: boolean;
  lastCollectorWaveAt: number;
}

export interface ChaosPmRuntime {
  activeHotfix: ActiveChaosHotfix | null;
  lastHotfixAt: number;
  hotfixSeq: number;
  popup: ChaosPopupState | null;
  loan: DewLoanRuntime;
}

interface HotfixTemplate {
  id: ChaosHotfixId;
  negative: boolean;
  tag: string;
  title: string;
  detail: string;
  duration: number;
  enemySpeedMult: number;
  energyRegenMult: number;
  shieldGrant?: number;
}

const HOTFIX_POOL: readonly HotfixTemplate[] = [
  {
    id: "nerf-speed",
    negative: true,
    tag: "HOTFIX #404 · 紧急削弱",
    title: "检测到玩家打得过爽！",
    detail: "全体敌影攻速与机动 +22% · 光能恢复 -8%",
    duration: 12,
    enemySpeedMult: 1.22,
    energyRegenMult: 0.92,
  },
  {
    id: "nerf-aggro",
    negative: true,
    tag: "HOTFIX #512 · 节奏失衡",
    title: "平衡组：玩家闪避太顺滑了！",
    detail: "敌影出手节奏 +18% · 光能恢复 -15%",
    duration: 11,
    enemySpeedMult: 1.18,
    energyRegenMult: 0.85,
  },
  {
    id: "inflation-buff",
    negative: false,
    tag: "HOTFIX #777 · 数值手滑",
    title: "数值策划手滑把玩家回能调高了！",
    detail: "光能恢复 +45% · 附赠晨露护盾 1 层！",
    duration: 13,
    enemySpeedMult: 1.0,
    energyRegenMult: 1.45,
    shieldGrant: 1,
  },
  {
    id: "tax-audit",
    negative: true,
    tag: "HOTFIX #606 · 狂暴热修",
    title: "策划现场给怪物打鸡血！",
    detail: "敌方机动与攻速 +26%，打起来要更拼命了！",
    duration: 10,
    enemySpeedMult: 1.26,
    energyRegenMult: 1.0,
  },
  {
    id: "pm-kpi-boost",
    negative: false,
    tag: "HOTFIX #888 · 双倍超频",
    title: "全部拉满！敌我共同超频乱斗！",
    detail: "光能恢复 +60% · 敌速 +15%，加快拼刀节奏！",
    duration: 12,
    enemySpeedMult: 1.15,
    energyRegenMult: 1.6,
  },
];

export function ensureChaosSave(save: Save) {
  if (!save.chaos) {
    save.chaos = {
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
      decreeRepealed: false,
    };
  }
  return save.chaos;
}

export function createChaosPmRuntime(): ChaosPmRuntime {
  return {
    activeHotfix: null,
    lastHotfixAt: -20,
    hotfixSeq: 0,
    popup: null,
    loan: {
      active: false,
      usedThisFight: false,
      expiresAt: 0,
      durationSec: 30,
      defaultedThisFight: false,
      lastCollectorWaveAt: -999,
    },
  };
}

export function resetFightChaosFlags(rt: ChaosPmRuntime): void {
  rt.loan.active = false;
  rt.loan.usedThisFight = false;
  rt.loan.expiresAt = 0;
  rt.loan.defaultedThisFight = false;
  rt.loan.lastCollectorWaveAt = -999;
}

export function forceChaosHotfix(
  rt: ChaosPmRuntime,
  save: Save,
  now: number,
  tplIndex?: number,
): ActiveChaosHotfix {
  const tpl = HOTFIX_POOL[(tplIndex ?? rt.hotfixSeq) % HOTFIX_POOL.length];
  rt.hotfixSeq++;
  rt.lastHotfixAt = now;
  const hotfix: ActiveChaosHotfix = {
    id: tpl.id,
    tag: tpl.tag,
    title: tpl.title,
    detail: tpl.detail,
    bornAt: now,
    untilAt: now + tpl.duration,
    enemySpeedMult: tpl.enemySpeedMult,
    energyRegenMult: tpl.energyRegenMult,
    shieldGrant: tpl.shieldGrant,
  };
  rt.activeHotfix = hotfix;
  const c = ensureChaosSave(save);
  c.hotfixCount += 1;
  return hotfix;
}

export function stepChaosHotfix(
  rt: ChaosPmRuntime,
  save: Save,
  dt: number,
  now: number,
  inCombat: boolean,
  killStreak: number,
  rng: () => number = Math.random,
): { triggered?: ActiveChaosHotfix; expired?: boolean } {
  let expired = false;
  if (rt.activeHotfix && now >= rt.activeHotfix.untilAt) {
    rt.activeHotfix = null;
    expired = true;
  }
  if (!inCombat || rt.activeHotfix || dt <= 0) {
    return expired ? { expired } : {};
  }
  const cooldown = killStreak >= 3 ? 12 : 26;
  if (now - rt.lastHotfixAt < cooldown) {
    return expired ? { expired } : {};
  }
  const immune = !!save.chaos?.hotfixImmune;
  const candidates = immune
    ? HOTFIX_POOL.filter((t) => !t.negative)
    : HOTFIX_POOL;
  const picked = candidates[Math.floor(rng() * candidates.length) % candidates.length];
  const idx = HOTFIX_POOL.indexOf(picked);
  const triggered = forceChaosHotfix(rt, save, now, idx);
  return { triggered, expired };
}

export function maybeTriggerWheelchairPopup(
  rt: ChaosPmRuntime,
  save: Save,
): ChaosPopupState | null {
  if (rt.popup) return null;
  const c = ensureChaosSave(save);
  if (c.consecutiveDeaths < 2 || c.wheelchairActive) return null;
  rt.popup = {
    kind: "wheelchair",
    badge: "连死补丁 · 轮椅辅助机制",
    title: "连续倒下！平衡组决定塞给你「电动轮椅」！",
    subtitle: `检测到你已连续倒下 ${c.consecutiveDeaths} 次，要不要开启隐藏外挂轮椅？`,
    body: "「电动轮椅」自带 2 层晨露护盾 + 满光能 + 35% 额外回能；或者直接踢翻轮椅，硬气拿 8 珠币赏金自己刚过去！",
    dismissible: true,
    options: [
      {
        id: "accept",
        key: "1",
        label: "🦽 真香！收下电动轮椅",
        hint: "获得 +2 层护盾、满光能与「轮椅保护中」长期回能 +35%",
        tone: "gold",
      },
      {
        id: "reject",
        key: "2",
        label: "⚔ 滚！谁要你的破轮椅！",
        hint: "硬气拒绝：获赏 8 珠币真金白银继续硬刚",
        tone: "neutral",
      },
    ],
  };
  return rt.popup;
}

export function resolveWheelchairChoice(
  rt: ChaosPmRuntime,
  save: Save,
  choiceId: "accept" | "reject",
): {
  grantShield: number;
  fillEnergy: boolean;
  coinsDelta: number;
  toast: string;
} {
  rt.popup = null;
  const c = ensureChaosSave(save);
  c.consecutiveDeaths = 0;
  if (choiceId === "accept") {
    c.wheelchairActive = true;
    return {
      grantShield: 2,
      fillEnergy: true,
      coinsDelta: 0,
      toast: "🦽 已坐上「平衡组电动轮椅」！获得 2 层晨露护盾 + 长期回能 +35%！",
    };
  }
  c.wheelchairRejects += 1;
  chaosGrantBeadCoins(save, 8);
  return {
    grantShield: 0,
    fillEnergy: false,
    coinsDelta: 8,
    toast: "⚔ 硬气踢翻轮椅！拿走 8 珠币继续无伤硬刚！",
  };
}

export function canOfferDewLoan(
  rt: ChaosPmRuntime,
  inFight: boolean,
  isWestAssassin: boolean,
): boolean {
  return (
    inFight &&
    !isWestAssassin &&
    !rt.loan.usedThisFight &&
    !rt.loan.active &&
    !rt.popup
  );
}

export function openDewLoanPopup(rt: ChaosPmRuntime): ChaosPopupState {
  rt.popup = {
    kind: "dew-loan",
    badge: "💸 露珠高利贷 · 极速放款",
    title: "血条清空！要借「露珠高利贷」续命吗？",
    subtitle: "30 秒免抵押极速放款 3 颗心 · 赢了全额免单，逾期当场破门追债！",
    body: "别在这里倒下！点击「借 3 颗心原地续命」，只要在 30 秒内解决当前强敌，高利贷一笔勾销；要是 30 秒没打完——债主「西维王国重骑兵」会直接踹门冲进场里把你撞飞讨债！",
    dismissible: false,
    options: [
      {
        id: "borrow",
        key: "1",
        label: "💸 借 3 颗心！30 秒内我肯定杀穿！",
        hint: "立刻以 3 点生命 + 满光能原地复活，开启 30 秒催债倒计时",
        tone: "gold",
      },
      {
        id: "decline",
        key: "2",
        label: "💀 不借，回石碑躺平",
        hint: "体面接受本轮倒下（会累计连死次数）",
        tone: "neutral",
      },
    ],
  };
  return rt.popup;
}

export function resolveDewLoanChoice(
  rt: ChaosPmRuntime,
  save: Save,
  choiceId: "borrow" | "decline",
  now: number,
): { borrowed: boolean; reviveHp: number; toast: string } {
  rt.popup = null;
  if (choiceId === "borrow") {
    const c = ensureChaosSave(save);
    c.loanTotalCount += 1;
    rt.loan.active = true;
    rt.loan.usedThisFight = true;
    rt.loan.defaultedThisFight = false;
    rt.loan.durationSec = 30;
    rt.loan.expiresAt = now + 30;
    rt.loan.lastCollectorWaveAt = -999;
    return {
      borrowed: true,
      reviveHp: 3,
      toast: "💸 露珠高利贷放款成功！借得 3 颗心！请于 30 秒内解决战斗，逾期重骑兵破门追债！",
    };
  }
  return {
    borrowed: false,
    reviveHp: 0,
    toast: "拒绝借贷，晨风将你送回安全石碑。",
  };
}

export function clearDewLoanOnVictory(rt: ChaosPmRuntime): {
  forgiven: boolean;
  toast?: string;
} {
  const wasActive = rt.loan.active;
  resetFightChaosFlags(rt);
  if (!wasActive) return { forgiven: false };
  return {
    forgiven: true,
    toast: "💸 30 秒内极限还款成功！露珠高利贷当场撕毁借条，债主重骑兵骂骂咧咧退场！",
  };
}

export function stepDewLoan(
  rt: ChaosPmRuntime,
  save: Save,
  now: number,
): {
  active: boolean;
  remainingSec: number;
  defaultedNow: boolean;
  collectorStrikeNow: boolean;
} {
  if (!rt.loan.active) {
    return {
      active: false,
      remainingSec: 0,
      defaultedNow: false,
      collectorStrikeNow: false,
    };
  }
  const remainingSec = Math.max(0, rt.loan.expiresAt - now);
  if (remainingSec > 0) {
    return {
      active: true,
      remainingSec,
      defaultedNow: false,
      collectorStrikeNow: false,
    };
  }
  let defaultedNow = false;
  if (!rt.loan.defaultedThisFight) {
    rt.loan.defaultedThisFight = true;
    defaultedNow = true;
    ensureChaosSave(save).loanDefaults += 1;
  }
  let collectorStrikeNow = false;
  if (now - rt.loan.lastCollectorWaveAt >= 6.0) {
    rt.loan.lastCollectorWaveAt = now;
    collectorStrikeNow = true;
  }
  return {
    active: true,
    remainingSec: 0,
    defaultedNow,
    collectorStrikeNow,
  };
}
