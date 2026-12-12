export type BoonId =
  | "wind-feather"
  | "mirror-riposte"
  | "light-dance"
  | "streak-frenzy"
  | "dew-vitality"
  | "heavy-cleave"
  | "vine-siphon"
  | "prism-echo"
  | "flash-step"
  | "bullet-reflect"
  | "spore-chain"
  | "aerial-grace"
  | "chaos-tri-wave"
  | "chaos-coin-parry"
  | "chaos-fake-potion"
  | "chaos-debt-blade";

export interface BoonDef {
  id: BoonId;
  name: string;
  tag: string;
  summary: string;
  accent: string;
}

export const BOON_IDS: readonly BoonId[] = [
  "wind-feather",
  "mirror-riposte",
  "light-dance",
  "streak-frenzy",
  "dew-vitality",
  "heavy-cleave",
  "vine-siphon",
  "prism-echo",
  "flash-step",
  "bullet-reflect",
  "spore-chain",
  "aerial-grace",
  "chaos-tri-wave",
  "chaos-coin-parry",
  "chaos-fake-potion",
  "chaos-debt-blade",
];

export const BOONS: Record<BoonId, BoonDef> = {
  "wind-feather": {
    id: "wind-feather",
    name: "风羽轻身",
    tag: "机动",
    summary: "冲刺冷却 -38%，空中跃升暴涨，滑翔直逼飞人",
    accent: "#9fe8f2",
  },
  "mirror-riposte": {
    id: "mirror-riposte",
    name: "霜镜反刃",
    tag: "招架",
    summary: "招架后 3.5 秒内下次斩击额外 +3 伤害并狂回 22 光能",
    accent: "#fff0b5",
  },
  "light-dance": {
    id: "light-dance",
    name: "嗜光剑舞",
    tag: "技能",
    summary: "Q / E / R 消耗 -35%，技能命中立刻缩减全技能冷却 1.0 秒",
    accent: "#b2eee0",
  },
  "streak-frenzy": {
    id: "streak-frenzy",
    name: "连斩狂潮",
    tag: "连斩",
    summary: "3 连斩以上移速 +22%、光能光速回复；6 连斩普攻直接碎甲",
    accent: "#ffd494",
  },
  "dew-vitality": {
    id: "dew-vitality",
    name: "凝露回春",
    tag: "续航",
    summary: "生命上限 +1，击杀精英或达成 5 连斩自动回复 1 点生命",
    accent: "#a8f0c6",
  },
  "heavy-cleave": {
    id: "heavy-cleave",
    name: "重锋裂地",
    tag: "重击",
    summary: "第三段重斩与下落斩额外 +2 伤且冲击波范围大膨胀",
    accent: "#f7c59f",
  },
  "vine-siphon": {
    id: "vine-siphon",
    name: "藤影汲能",
    tag: "控制",
    summary: "T 键藤蔓消耗降至 12 光能且几乎无冷却，命中狂回 14 光能",
    accent: "#c6e8a6",
  },
  "prism-echo": {
    id: "prism-echo",
    name: "碎光共鸣",
    tag: "探索",
    summary: "玻璃珠与风语签成吨强化回能，冲刺收尾炸出碎光冲击",
    accent: "#d5e8ff",
  },
  "flash-step": {
    id: "flash-step",
    name: "瞬影再临",
    tag: "极速",
    summary: "击杀敌人或招架成功立刻重置冲刺冷却，并飙出爆发移速",
    accent: "#e3d6ff",
  },
  "bullet-reflect": {
    id: "bullet-reflect",
    name: "流光折返",
    tag: "反制",
    summary: "右键弹反敌方晶针或 Boss 晶刃伤害 +3 并引爆高能光爆",
    accent: "#a6f4e4",
  },
  "spore-chain": {
    id: "spore-chain",
    name: "花爆连锁",
    tag: "群伤",
    summary: "击杀或重斩绽放超广域晨露花爆，清怪全屏开花",
    accent: "#ffb8d0",
  },
  "aerial-grace": {
    id: "aerial-grace",
    name: "凌风剑意",
    tag: "制空",
    summary: "空中挥剑与空中技能额外 +2 伤害，滞空缓降直接制霸空域",
    accent: "#ccebff",
  },
  "chaos-tri-wave": {
    id: "chaos-tri-wave",
    name: "【大病】三刀流数值溢出",
    tag: "数值膨胀",
    summary: "平 A 与重斩自动向前方扇形齐射 3 道穿透晨露剑气，刀刀覆盖半个屏幕！",
    accent: "#ff9e5e",
  },
  "chaos-coin-parry": {
    id: "chaos-coin-parry",
    name: "【大病】招架撒币震八方",
    tag: "物理超度",
    summary: "完美弹反触发全屏冲击波震退敌影，并顺手撒出 +2 枚真·珠币！",
    accent: "#ffe066",
  },
  "chaos-fake-potion": {
    id: "chaos-fake-potion",
    name: "【大病】过期假药狂暴剂",
    tag: "医疗事故",
    summary: "按 V 回血有 35% 概率喝到假露水：不回血但立刻 8 秒狂暴攻速与伤害飙升 +2！",
    accent: "#ff6ec7",
  },
  "chaos-debt-blade": {
    id: "chaos-debt-blade",
    name: "【大病】高利贷讨债之刃",
    tag: "邪道爆发",
    summary: "1 血残血、背负高利贷或镇内通缉期间，全攻击暴涨 +3 伤且移速起飞！",
    accent: "#ff5c77",
  },
};

export type SynergyId =
  | "mirror-volley"
  | "sky-dancer"
  | "petal-storm"
  | "root-quake"
  | "eternal-dew"
  | "blink-waltz";

export interface SynergyDef {
  id: SynergyId;
  name: string;
  requires: readonly [BoonId, BoonId];
  accent: string;
  summary: string;
}

export const SYNERGY_IDS: readonly SynergyId[] = [
  "mirror-volley",
  "sky-dancer",
  "petal-storm",
  "root-quake",
  "eternal-dew",
  "blink-waltz",
];

export const SYNERGIES: Record<SynergyId, SynergyDef> = {
  "mirror-volley": {
    id: "mirror-volley",
    name: "千镜回响",
    requires: ["mirror-riposte", "bullet-reflect"],
    accent: "#fff0b5",
    summary:
      "每次完美招架额外向左右齐射 2 枚追踪反击晶针，并额外回复 15 光能。",
  },
  "sky-dancer": {
    id: "sky-dancer",
    name: "青空舞者",
    requires: ["wind-feather", "aerial-grace"],
    accent: "#bfefff",
    summary: "解锁空中三段跳，且在空中命中敌人会立刻刷新冲刺冷却。",
  },
  "petal-storm": {
    id: "petal-storm",
    name: "绯花风暴",
    requires: ["streak-frenzy", "spore-chain"],
    accent: "#ffc2cf",
    summary:
      "连斩延至 12 秒，且花爆半径扩至 190 像素、连斩期间击杀稳定连锁绽放。",
  },
  "root-quake": {
    id: "root-quake",
    name: "根脉震颤",
    requires: ["heavy-cleave", "vine-siphon"],
    accent: "#d0f0a8",
    summary:
      "T 键藤蔓束缚立刻造成 1 点破甲伤害，重斩与下落冲击波半径大幅扩大。",
  },
  "eternal-dew": {
    id: "eternal-dew",
    name: "晨露永泉",
    requires: ["dew-vitality", "prism-echo"],
    accent: "#a8f7dc",
    summary:
      "满血拾取回血露滴或点亮棱镜时获得 1 层「晨露护盾」，抵挡一次伤害。",
  },
  "blink-waltz": {
    id: "blink-waltz",
    name: "瞬步剑影",
    requires: ["flash-step", "light-dance"],
    accent: "#e2d4ff",
    summary: "冲刺后 1.2 秒内施放 Q / E / R 技能耗能再减半。",
  },
};

export function chaosActiveSynergies(boons: readonly BoonId[]): SynergyDef[] {
  return SYNERGY_IDS.map((id) => SYNERGIES[id]).filter((s) =>
    s.requires.every((req) => boons.includes(req)),
  );
}

export function pendingSynergyFor(
  owned: readonly BoonId[],
  candidate: BoonId,
): SynergyDef | undefined {
  if (owned.includes(candidate)) return undefined;
  return SYNERGY_IDS.map((id) => SYNERGIES[id]).find((s) => {
    const [a, b] = s.requires;
    return (
      (a === candidate && owned.includes(b)) ||
      (b === candidate && owned.includes(a))
    );
  });
}

export interface BoonProgress {
  beads?: number;
  prisms?: number;
  seals?: number;
}

export interface BoonStats {
  maxHp: number;
  maxAirJumps: number;
  dashCooldown: number;
  doubleJumpSpeed: number;
  skillCostScale: number;
  skillHitCooldownRefund: number;
  bindCost: number;
  bindCooldown: number;
  bindHitEnergy: number;
  riposteBonus: number;
  riposteWindow: number;
  riposteParryEnergy: number;
  heavyBonusDamage: number;
  heavyWaveRadius: number;
  streakMoveBonus: number;
  streakEnergyRate: number;
  streakDuration: number;
  streakArmorBreak: boolean;
  healOnEliteOrStreak: boolean;
  dashResetOnKillOrParry: boolean;
  dashBurst: boolean;
  energyRegenMultiplier: number;
  windGlideMultiplier: number;
  reflectBonusDamage: number;
  reflectSplash: boolean;
  sporeExplosionRadius: number;
  aerialBonusDamage: number;
  aerialFallScale: number;
  synergyMirrorVolley: boolean;
  synergySkyDancer: boolean;
  synergyPetalStorm: boolean;
  synergyRootQuake: boolean;
  synergyEternalDew: boolean;
  synergyBlinkWaltz: boolean;
  chaosTriWave: boolean;
  chaosCoinParry: boolean;
  chaosFakePotion: boolean;
  chaosDebtBlade: boolean;
}

export function computeChaosBoonStats(
  boons: readonly BoonId[],
  progress: BoonProgress = {},
): BoonStats {
  const has = (id: BoonId) => boons.includes(id);
  const syn = (id: SynergyId) =>
    SYNERGIES[id].requires.every((req) => boons.includes(req));
  const beads = Math.max(0, progress.beads ?? 0);
  const prisms = Math.max(0, progress.prisms ?? 0);
  const seals = Math.max(0, progress.seals ?? 0);
  const maxHp = Math.min(
    7,
    5 + (has("dew-vitality") ? 1 : 0) + (seals >= 3 ? 1 : 0),
  );
  const rootQuake = syn("root-quake");
  const petalStorm = syn("petal-storm");
  const skyDancer = syn("sky-dancer");
  return {
    maxHp,
    maxAirJumps: skyDancer ? 2 : 1,
    dashCooldown: has("wind-feather") ? 0.43 : 0.7,
    doubleJumpSpeed: has("wind-feather") ? -565 : -475,
    skillCostScale: has("light-dance") ? 0.65 : 1,
    skillHitCooldownRefund: has("light-dance") ? 1.0 : 0,
    bindCost: has("vine-siphon") ? 12 : 25,
    bindCooldown: has("vine-siphon") ? 0.25 : 0.45,
    bindHitEnergy: has("vine-siphon") ? 14 : 0,
    riposteBonus: has("mirror-riposte") ? 3 : 1,
    riposteWindow: has("mirror-riposte") ? 3.5 : 2.4,
    riposteParryEnergy: has("mirror-riposte") ? 22 : 0,
    heavyBonusDamage: has("heavy-cleave") ? 2 : 0,
    heavyWaveRadius: has("heavy-cleave") ? (rootQuake ? 260 : 210) : 0,
    streakMoveBonus: has("streak-frenzy") ? 1.22 : 1.08,
    streakEnergyRate: has("streak-frenzy") ? 34 : 20,
    streakDuration: petalStorm ? 12 : 10,
    streakArmorBreak: has("streak-frenzy"),
    healOnEliteOrStreak: has("dew-vitality"),
    dashResetOnKillOrParry: has("flash-step"),
    dashBurst: has("prism-echo"),
    energyRegenMultiplier:
      1 +
      prisms * 0.02 +
      Math.floor(beads / 20) * 0.05 +
      (has("prism-echo") ? Math.floor(beads / 15) * 0.1 + seals * 0.14 : 0),
    windGlideMultiplier: 1 + seals * 0.04,
    reflectBonusDamage: has("bullet-reflect") ? 3 : 0,
    reflectSplash: has("bullet-reflect"),
    sporeExplosionRadius: has("spore-chain") ? (petalStorm ? 225 : 165) : 0,
    aerialBonusDamage: has("aerial-grace") ? 2 : 0,
    aerialFallScale: has("aerial-grace") ? 0.72 : 1,
    synergyMirrorVolley: syn("mirror-volley"),
    synergySkyDancer: skyDancer,
    synergyPetalStorm: petalStorm,
    synergyRootQuake: rootQuake,
    synergyEternalDew: syn("eternal-dew"),
    synergyBlinkWaltz: syn("blink-waltz"),
    chaosTriWave: has("chaos-tri-wave"),
    chaosCoinParry: has("chaos-coin-parry"),
    chaosFakePotion: has("chaos-fake-potion"),
    chaosDebtBlade: has("chaos-debt-blade"),
  };
}

/** Pick up to `count` distinct unowned boons using a deterministic seeded shuffle. */
export function pickChaosOocBoonChoices(
  owned: readonly BoonId[],
  seed: number,
  count = 3,
): BoonDef[] {
  const pool = BOON_IDS.filter((id) => !owned.includes(id));
  if (!pool.length) return [];
  let state = (Math.abs(Math.floor(seed)) + 0x9e3779b9) >>> 0;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled
    .slice(0, Math.min(count, shuffled.length))
    .map((id) => BOONS[id]);
}
