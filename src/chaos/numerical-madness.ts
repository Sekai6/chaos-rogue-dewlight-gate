import type { BoonStats } from "../boons.ts";
import { chaosGrantBeadCoins, type Save } from "../state.ts";
import type { TownWantedOocLevel } from "../town/wanted.ts";
import { ensureChaosSave } from "./pm-madness.ts";

export type ChaosMutatorId =
  | "giant-recoil"
  | "hyper-ice"
  | "glass-billionaire"
  | "infinite-jump"
  | "pacifist-tax";

export interface ChaosMutatorDef {
  id: ChaosMutatorId;
  name: string;
  perk: string;
  curse: string;
  reachMult: number;
  extraDamage: number;
  damageMult: number;
  swingRecoilVx: number;
  moveSpeedMult: number;
  groundFrictionScale: number;
  selfDamageTakenBonus: number;
  bonusAirJumps: number;
  gravityOscillation: number;
  skillCostMult: number;
  periodicCoinSec: number;
}

export const CHAOS_MUTATORS: readonly ChaosMutatorDef[] = [
  {
    id: "giant-recoil",
    name: "巨刃后坐力协议",
    perk: "剑气覆盖 ×1.55 · 伤害 +1",
    curse: "每次挥剑自带反冲倒飞！",
    reachMult: 1.55,
    extraDamage: 1,
    damageMult: 1,
    swingRecoilVx: -340,
    moveSpeedMult: 1,
    groundFrictionScale: 1,
    selfDamageTakenBonus: 0,
    bonusAirJumps: 0,
    gravityOscillation: 0,
    skillCostMult: 1,
    periodicCoinSec: 0,
  },
  {
    id: "hyper-ice",
    name: "涂油溜冰鞋补丁",
    perk: "移动速度 ×1.65！",
    curse: "地面阻力仅剩 18%，刹车必滑半屏！",
    reachMult: 1,
    extraDamage: 0,
    damageMult: 1,
    swingRecoilVx: 0,
    moveSpeedMult: 1.65,
    groundFrictionScale: 0.18,
    selfDamageTakenBonus: 0,
    bonusAirJumps: 0,
    gravityOscillation: 0,
    skillCostMult: 1,
    periodicCoinSec: 0,
  },
  {
    id: "glass-billionaire",
    name: "玻璃大炮暴富流",
    perk: "全伤害直接 ×2！",
    curse: "每次挨打多掉 1 血且喷飞假币！",
    reachMult: 1.15,
    extraDamage: 0,
    damageMult: 2,
    swingRecoilVx: 0,
    moveSpeedMult: 1.08,
    groundFrictionScale: 1,
    selfDamageTakenBonus: 1,
    bonusAirJumps: 0,
    gravityOscillation: 0,
    skillCostMult: 1,
    periodicCoinSec: 0,
  },
  {
    id: "infinite-jump",
    name: "月球空战 4 段跳",
    perk: "额外 +3 段空中跳跃！",
    curse: "重力每隔半秒随机抽风浮动！",
    reachMult: 1,
    extraDamage: 0,
    damageMult: 1,
    swingRecoilVx: 0,
    moveSpeedMult: 1.12,
    groundFrictionScale: 1,
    selfDamageTakenBonus: 0,
    bonusAirJumps: 3,
    gravityOscillation: 0.35,
    skillCostMult: 1,
    periodicCoinSec: 0,
  },
  {
    id: "pacifist-tax",
    name: "躺平白嫖低保法",
    perk: "每 3 秒白领 1 珠币 · 技能耗能 -40%",
    curse: "强迫症：攻击会微微扣回一点后摇位移",
    reachMult: 1,
    extraDamage: 0,
    damageMult: 1,
    swingRecoilVx: -90,
    moveSpeedMult: 1,
    groundFrictionScale: 1,
    selfDamageTakenBonus: 0,
    bonusAirJumps: 0,
    gravityOscillation: 0,
    skillCostMult: 0.6,
    periodicCoinSec: 3,
  },
];

export function rollRoomMutator(
  roomIdx: number,
  seed: number,
): ChaosMutatorDef {
  const hash = Math.abs(Math.floor(roomIdx * 31 + seed * 17 + 7));
  return CHAOS_MUTATORS[hash % CHAOS_MUTATORS.length];
}

export function formatChaosDamagePop(
  rawDamage: number,
  isHeavy: boolean,
  isCrit = false,
  rng: () => number = Math.random,
): { text: string; color: string } {
  const dmg = Math.max(1, Math.round(rawDamage));
  if (isHeavy || isCrit) {
    const tags = isCrit ? ["暴击", "超频斩", "破防"] : ["重斩", "破甲"];
    const tag = tags[Math.floor(rng() * tags.length) % tags.length];
    return { text: `${tag} -${dmg}!`, color: "#ffcf4d" };
  }
  return { text: `-${dmg}`, color: "#9ef8e2" };
}

export interface ChaosCombatModifiers {
  flatDamageBonus: number;
  damageMultiplier: number;
  attackSpeedMult: number;
  moveSpeedMult: number;
  lowHpBerserk: boolean;
  wantedBonus: number;
  enhanceBonus: number;
  frenzyActive: boolean;
  drunkActive: boolean;
}

export function computeChaosCombatModifiers(opts: {
  save: Save;
  hp: number;
  inTown: boolean;
  wantedLevel: TownWantedOocLevel;
  loanActive: boolean;
  mutator: ChaosMutatorDef;
  boons: BoonStats;
  frenzyActive: boolean;
  drunkActive: boolean;
}): ChaosCombatModifiers {
  const c = opts.save.chaos;
  const enhLevel = c?.weaponEnhanceLevel ?? 0;
  const enhanceBonus = c?.weaponBrokenSmoke
    ? -1
    : enhLevel >= 12
      ? 4
      : enhLevel >= 8
        ? 3
        : enhLevel >= 4
          ? 2
          : enhLevel >= 1
            ? 1
            : 0;
  const lowHpBerserk = opts.hp === 1;
  const wantedBonus = opts.inTown && opts.wantedLevel > 0 ? opts.wantedLevel : 0;
  const debtBladeBonus =
    opts.boons.chaosDebtBlade &&
    (lowHpBerserk || opts.loanActive || wantedBonus > 0)
      ? 3
      : 0;
  const lowHpBonus = lowHpBerserk ? 2 : 0;
  const frenzyBonus = opts.frenzyActive ? 2 : 0;
  const drunkBonus = opts.drunkActive ? 1 : 0;
  const flatDamageBonus =
    opts.mutator.extraDamage +
    wantedBonus +
    lowHpBonus +
    enhanceBonus +
    debtBladeBonus +
    frenzyBonus +
    drunkBonus;
  const attackSpeedMult =
    (lowHpBerserk ? 1.55 : 1) *
    (opts.frenzyActive ? 1.85 : 1) *
    (opts.drunkActive ? 1.15 : 1);
  const moveSpeedMult =
    opts.mutator.moveSpeedMult *
    (lowHpBerserk ? 1.25 : 1) *
    (opts.frenzyActive ? 1.25 : 1) *
    (debtBladeBonus > 0 ? 1.18 : 1);
  return {
    flatDamageBonus,
    damageMultiplier: opts.mutator.damageMult,
    attackSpeedMult,
    moveSpeedMult,
    lowHpBerserk,
    wantedBonus,
    enhanceBonus,
    frenzyActive: opts.frenzyActive,
    drunkActive: opts.drunkActive,
  };
}

export function rollBlacksmithEnhance(
  save: Save,
  rng: () => number = Math.random,
): {
  success: boolean;
  newLevel: number;
  brokenSmoke: boolean;
  toast: string;
} {
  const c = ensureChaosSave(save);
  if (c.weaponEnhanceLevel >= 15 && !c.weaponBrokenSmoke) {
    return {
      success: true,
      newLevel: 15,
      brokenSmoke: false,
      toast: "🔥 武器已达至臻 +15 极限，乌尔夫跪在地上表示再敲要飞升了！",
    };
  }
  if (c.weaponBrokenSmoke) {
    c.weaponBrokenSmoke = false;
    c.weaponEnhanceLevel = Math.max(1, c.weaponEnhanceLevel);
    return {
      success: true,
      newLevel: c.weaponEnhanceLevel,
      brokenSmoke: false,
      toast: `⚒ 乌尔夫连敲带补修好了冒黑烟的剑锋！当前强化 +${c.weaponEnhanceLevel}！`,
    };
  }
  const failChance =
    c.weaponEnhanceLevel < 3
      ? 0
      : Math.min(0.72, 0.18 + (c.weaponEnhanceLevel - 2) * 0.06);
  const ok = rng() >= failChance;
  if (ok) {
    c.weaponEnhanceLevel = Math.min(15, c.weaponEnhanceLevel + 1);
    c.weaponBrokenSmoke = false;
    return {
      success: true,
      newLevel: c.weaponEnhanceLevel,
      brokenSmoke: false,
      toast: `✦ 强化成功！斩击附加 +${c.weaponEnhanceLevel} 炉火威能！`,
    };
  }
  c.weaponEnhanceLevel = Math.max(0, c.weaponEnhanceLevel - 2);
  c.weaponBrokenSmoke = true;
  return {
    success: false,
    newLevel: c.weaponEnhanceLevel,
    brokenSmoke: true,
    toast: `💥 叮——强化炸了！武器当场冒黑烟并跌回 +${c.weaponEnhanceLevel}！（可再买强化券修复）`,
  };
}

export function rollChaosHealOutcome(
  boons: BoonStats,
  rng: () => number = Math.random,
): {
  isFakePotion: boolean;
  healAmount: number;
  frenzyDurationSec: number;
  fillEnergy: boolean;
  toast: string;
} {
  const chance = boons.chaosFakePotion ? 0.35 : 0.2;
  if (rng() < chance) {
    return {
      isFakePotion: true,
      healAmount: 0,
      frenzyDurationSec: 8,
      fillEnergy: true,
      toast: "🧪 喝到过期假露水！！没回血但触发 8 秒【狂暴 3 倍飙血】+ 满光能！",
    };
  }
  return {
    isFakePotion: false,
    healAmount: 1,
    frenzyDurationSec: 0,
    fillEnergy: false,
    toast: "",
  };
}

export function grantBrokenPropBonusCoins(save: Save, amount = 2): void {
  if (amount > 0) chaosGrantBeadCoins(save, amount);
}
