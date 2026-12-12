import {
  chaosGrantBeadCoins,
  chaosSpendBeadCoins,
  type Save,
} from "../state.ts";
import {
  getEdgeAuthority,
  getEdgeRelicConfig,
  triggerEdgeTamperLock,
} from "../game/edge-authority.ts";
import {
  bumpSerenaDispleasure,
  evaluateBourneAchievements,
  type BourneRuntime,
} from "./bourne-madness.ts";
import { ensureChaosSave } from "./pm-madness.ts";

export const CHAOS_V13_TITLE = "CHAOS v1.3 — Experimental Malpractice";
export const CHAOS_V13_SUBTITLE = "《劣等宝具的试验》";
export const CHAOS_V13_PATCH_HEADLINE =
  "修复了本源大陆魔法科研部门仍然遵守基本实验安全规范的严重漏洞。";

export const LAB_ETHICS_DECLARATION =
  "所有实验均由持灯者自愿参加。按下激活键即视为同意。未按下激活键但因宝具故障导致自动激活的情况，也暂时视为同意。";
export const LAB_SURVEY_TITLE =
  "本源大陆科研伦理委员会 · 实验参与者满意度调查（强制弹窗）";
export const LAB_SURVEY_NO_REFUND =
  "感谢您对本研究项目的支持。本委员会不接受退款申请。";

export type LabInstituteId =
  | "sivi-academy"
  | "elven-high-institute"
  | "abyss-life-lab"
  | "scib-tech"
  | "blackmarket-lab";

export interface LabInstituteDef {
  readonly id: LabInstituteId;
  readonly name: string;
  readonly specialty: string;
  readonly statement: string;
}

export const LAB_INSTITUTES: readonly LabInstituteDef[] = [
  {
    id: "sivi-academy",
    name: "西维皇家魔法科学院",
    specialty: "实用魔导技术、时序、经济与机械魔法",
    statement: "「我们拥有完善的科研经费申请制度。安全制度尚在编写。」",
  },
  {
    id: "elven-high-institute",
    name: "星穹精灵高庭研究院",
    specialty: "王室宝具、超位魔法、空间和月相研究",
    statement: "「事故原因：使用者的魔法素养不足。」",
  },
  {
    id: "abyss-life-lab",
    name: "极渊异常生命研究所",
    specialty: "再生、复活、灵魂与生命形态研究",
    statement: "「死亡是数据，不是失败。」",
  },
  {
    id: "scib-tech",
    name: "SCIB 技术研究处",
    specialty: "反幻术装置、情报魔导器和仿制宝具",
    statement: "「本局否认曾经仿制月之王女的私人用品。」",
  },
  {
    id: "blackmarket-lab",
    name: "晨雾黑市独立实验室",
    specialty: "未经许可的逆向工程和二手宝具拼装",
    statement: "「保修期：激活前。」",
  },
];

export type InferiorRelicId =
  | "time-watch"
  | "forged-sword"
  | "cheap-mirror"
  | "causal-boots"
  | "immortality-elixir"
  | "wealth-coin"
  | "royal-crown"
  | "annihilation-core"
  | "stats-console"
  | "folding-door"
  | "revive-license"
  | "combo-macro";

export interface InferiorRelicDef {
  readonly id: InferiorRelicId;
  readonly code: string;
  readonly name: string;
  readonly instituteId: LabInstituteId;
  readonly unlockRep: number;
  readonly isStarter?: boolean;
  readonly isRoyalCopy?: boolean;
  readonly manaCost: number;
  readonly cooldownSec: number;
  readonly powerRating: string;
  readonly stabilityRating: string;
  readonly effectSummary: string;
  readonly sideEffectDesc: string;
  readonly manualNote: string;
}

export const INFERIOR_RELICS: readonly InferiorRelicDef[] = [
  {
    id: "time-watch",
    code: "01",
    name: "劣等时序怀表",
    instituteId: "sivi-academy",
    unlockRep: 0,
    isStarter: true,
    manaCost: 15,
    cooldownSec: 12,
    powerRating: "A · 冻结敌群 5 秒",
    stabilityRating: "62%（时间债警告）",
    effectSummary: "冻结周围敌人 5 秒，持灯者可自由移动与输出。",
    sideEffectDesc: "「时间债务必须偿还」：时间恢复后有概率反噬自身冻结 3 秒。",
    manualNote: "说明书小字：表盘背面的『安全锁』其实只是一张金色贴纸。",
  },
  {
    id: "forged-sword",
    code: "02",
    name: "伪造的王室圣剑",
    instituteId: "blackmarket-lab",
    unlockRep: 20,
    isRoyalCopy: true,
    manaCost: 20,
    cooldownSec: 14,
    powerRating: "S · 8 秒巨型光刃",
    stabilityRating: "48%（高调侵权）",
    effectSummary: "召唤巨型王室魔力光刃持续 8 秒，攻击距离与伤害大幅提升。",
    sideEffectDesc: "王庭监测到盗版魔力特征，可能拉高治安通缉并遭塞蕾娜查水表。",
    manualNote: "黑市保修卡：「只要斩击够快，王庭版权律师就追不上你。」",
  },
  {
    id: "cheap-mirror",
    code: "03",
    name: "廉价仿制王室月镜",
    instituteId: "scib-tech",
    unlockRep: 0,
    isStarter: true,
    isRoyalCopy: true,
    manaCost: 10,
    cooldownSec: 10,
    powerRating: "B · 情报透视扫描",
    stabilityRating: "54%（串频风险）",
    effectSummary: "短暂揭露周边敌影弱点、隐藏线索与镇民 6 重潜在身份。",
    sideEffectDesc: "「……小东西，你在偷看谁？」高概率接通塞蕾娜正版月镜并遭当场没收。",
    manualNote: "SCIB 技术处批注：「本品仅为镀银玻璃片，绝非星穹王室月镜仿制品。」",
  },
  {
    id: "causal-boots",
    code: "04",
    name: "因果超越靴",
    instituteId: "sivi-academy",
    unlockRep: 0,
    isStarter: true,
    manaCost: 12,
    cooldownSec: 10,
    powerRating: "S · 移速 +300% 冲锋",
    stabilityRating: "40%（无刹车片）",
    effectSummary: "移动速度暴涨至 300%，持续 6 秒。",
    sideEffectDesc: "「停止移动不属于本项目研究范围」：期间完全无法正常刹车，极易撞墙飞天。",
    manualNote: "交通魔法联合实验室：「刹车模块预计在 v2.0 经费到位后立项。」",
  },
  {
    id: "immortality-elixir",
    code: "05",
    name: "不完全不死灵药",
    instituteId: "abyss-life-lab",
    unlockRep: 20,
    manaCost: 22,
    cooldownSec: 16,
    powerRating: "SS · 10 秒锁血不死",
    stabilityRating: "50%（生命记账）",
    effectSummary: "10 秒内无论受到多少伤害，生命值绝不会低于 1。",
    sideEffectDesc: "「不死不代表不会死，只代表现在不会死」：效果结束时结算欠下的生命债务。",
    manualNote: "极渊生命研究所：「临终痛觉屏蔽模块已在试制中，请耐心忍耐结算瞬间。」",
  },
  {
    id: "wealth-coin",
    code: "06",
    name: "永动财富珠币",
    instituteId: "sivi-academy",
    unlockRep: 0,
    isStarter: true,
    manaCost: 5,
    cooldownSec: 18,
    powerRating: "★ · 立领 50 珠币",
    stabilityRating: "35%（金融核弹）",
    effectSummary: "激活后立即在钱袋凭空生成 +50 珠币！",
    sideEffectDesc: "「它只是转移到了研究院」：自动生成一份 100 珠币的魔法高利贷债务合同。",
    manualNote: "经济研究院免责声明：「年化利率解释权归院长个人所有。」",
  },
  {
    id: "royal-crown",
    code: "07",
    name: "临时王权冠冕",
    instituteId: "blackmarket-lab",
    unlockRep: 0,
    isStarter: true,
    isRoyalCopy: true,
    manaCost: 18,
    cooldownSec: 15,
    powerRating: "A · 低阶敌人跪拜停火",
    stabilityRating: "45%（僭越重罪）",
    effectSummary: "7 秒内普通敌人停下攻击并肃然行礼。",
    sideEffectDesc: "塞蕾娜：「本殿下还没死呢，你戴什么皇冠？！」立刻触发王权对峙弹窗。",
    manualNote: "黑市宣传语：「只要戴着别被正主看见，你就是拉法瑞尔北境代理王。」",
  },
  {
    id: "annihilation-core",
    code: "08",
    name: "微型星穹湮灭核心",
    instituteId: "elven-high-institute",
    unlockRep: 35,
    manaCost: 35,
    cooldownSec: 20,
    powerRating: "SSS · 全屏超位核爆",
    stabilityRating: "22%（六亲不认）",
    effectSummary: "释放毁灭性星穹魔力冲击，瞬间清空周围普通敌人与重创守关者。",
    sideEffectDesc: "「实验数据十分理想，实验人员状态暂不明确」：装置无法区分敌我，高频自爆。",
    manualNote: "精灵高庭备注：「目前尚无一位研究院正式职员愿意亲自按开关。」",
  },
  {
    id: "stats-console",
    code: "09",
    name: "便携式数值控制台",
    instituteId: "blackmarket-lab",
    unlockRep: 30,
    manaCost: 16,
    cooldownSec: 14,
    powerRating: "EX · 自身全属性猛涨",
    stabilityRating: "38%（双端联动）",
    effectSummary: "10 秒内赋予持灯者「攻击力 +100% / 全伤飙升」荒唐增益。",
    sideEffectDesc: "同步把附近 Boss（含艾蕾诺亚）强化「攻击速度 +200%」——测试结果符合预期！",
    manualNote: "调试说明：「请不要在艾蕾诺亚半血时按上面那颗绿色按钮。」",
  },
  {
    id: "folding-door",
    code: "10",
    name: "空间折叠门",
    instituteId: "elven-high-institute",
    unlockRep: 25,
    manaCost: 14,
    cooldownSec: 11,
    powerRating: "A · 随机跨区折跃",
    stabilityRating: "52%（坐标飘忽）",
    effectSummary: "立即随机空间传送至已探索的安全落点或晨雾驿镇街区。",
    sideEffectDesc: "故障时会把你直接空投到垂星界关或艾蕾诺亚/塞蕾娜脸前。",
    manualNote: "空间部告示：「落地姿态与头朝下概率视当日月相而定。」",
  },
  {
    id: "revive-license",
    code: "11",
    name: "实验型复活许可证",
    instituteId: "abyss-life-lab",
    unlockRep: 35,
    manaCost: 25,
    cooldownSec: 24,
    powerRating: "SSR · 免死续命一次",
    stabilityRating: "44%（技术性拒批）",
    effectSummary: "预签 25 秒生效的临终许可证，致命伤瞬间满血原地复活！",
    sideEffectDesc: "复活后立刻扣除高额科研手续费；若事故触发，则『因技术原因未获批准』当场暴毙！",
    manualNote: "极渊档案室：「请提前预缴殓葬费与表格式死亡通知工本费。」",
  },
  {
    id: "combo-macro",
    code: "12",
    name: "劣等无限连宏核心",
    instituteId: "blackmarket-lab",
    unlockRep: 0,
    isStarter: true,
    manaCost: 18,
    cooldownSec: 12,
    powerRating: "EX · 8 秒零 CD 强取消无限连",
    stabilityRating: "36%（热点未加密）",
    effectSummary:
      "8 秒内 Q/E/R 零冷却、零光能耗且可强行取消后摇，畅搓无限 Q 折光连穿！",
    sideEffectDesc:
      "无线魔导热点未设密码：故障时误将零 CD 补丁共享给全场敌人与 Boss，导致对面同步开启 2.2×~3.0× 鬼畜连招！",
    manualNote:
      "黑市实验室便签：「后摇检测针脚已用回形针物理短接；热点密码字段在编译时忘写了。」",
  },
];

export interface RelicResonanceDef {
  readonly id: string;
  readonly pair: readonly [InferiorRelicId, InferiorRelicId];
  readonly title: string;
  readonly summary: string;
}

export const RELIC_RESONANCES: readonly RelicResonanceDef[] = [
  {
    id: "time-rebound",
    pair: ["time-watch", "causal-boots"],
    title: "共振事故 · 【超速时间回弹】",
    summary: "怀表与超越靴互相撕扯时空线！持灯者在高速狂奔后被强行拽回 3 秒前旧坐标并陷入震荡！",
  },
  {
    id: "undead-dispute",
    pair: ["immortality-elixir", "revive-license"],
    title: "共振事故 · 【生死系统当场吵架】",
    summary: "不死灵药与复活许可证争论你『到底死没死』——血条疯狂抽搐，科研部门喜提双份异常数据！",
  },
  {
    id: "financial-crisis",
    pair: ["wealth-coin", "revive-license"],
    title: "共振事故 · 【死亡债务金融危机】",
    summary: "珠币债单叠加复活手续费引发晨雾次贷危机！科研债务立刻翻倍并惊动西维讨债机构！",
  },
  {
    id: "royal-identity-audit",
    pair: ["cheap-mirror", "royal-crown"],
    title: "共振事故 · 【王室身份误登记审查】",
    summary: "仿制月镜把戴假冠冕的你错登记成精灵王室成员！SCIB 嫌疑度与王女不悦度同步 +25！",
  },
  {
    id: "overtier-alarm",
    pair: ["forged-sword", "annihilation-core"],
    title: "共振事故 · 【超位魔力共振警报】",
    summary: "盗版圣剑引爆星穹核心！全屏亮起科研红警并震伤周围全员（含主角 -1 血）！",
  },
  {
    id: "spacetime-collapse",
    pair: ["folding-door", "stats-console"],
    title: "共振事故 · 【时空数值双端坍缩】",
    summary: "策划控制台和折跃门共同发癫——敌我移速与坐标一起被随机洗牌！",
  },
  {
    id: "timestop-dps-ban",
    pair: ["combo-macro", "time-watch"],
    title: "共振事故 · 【时停刷 DPS 禁令】",
    summary:
      "时停内连按无限 Q 触发科研反作弊警报！时间恢复瞬间按连段数引爆全场青金冲击波！",
  },
  {
    id: "blade-storm-overload",
    pair: ["combo-macro", "forged-sword"],
    title: "共振事故 · 【剑气风暴过载】",
    summary:
      "盗版圣剑接入无限连宏！每次释放 Q/E/R 额外挥出巨型王室剑气波，王庭警报同步拉满！",
  },
];

export interface LabIntelDataDef {
  readonly id: string;
  readonly title: string;
  readonly price: number;
  readonly instituteId: LabInstituteId;
  readonly desc: string;
  readonly royalSensitive?: boolean;
}

export const LAB_INTEL_CATALOG: readonly LabIntelDataDef[] = [
  {
    id: "lab-normal-report",
    title: "普通宝具使用报告",
    price: 5,
    instituteId: "sivi-academy",
    desc: "记录劣等宝具在勉强没炸膛时的基础能耗、发热与手感样本。",
  },
  {
    id: "lab-anomaly-report",
    title: "宝具异常报告",
    price: 12,
    instituteId: "blackmarket-lab",
    desc: "副作用当场发作的珍贵记录，各大实验室最爱拿去甩锅「使用者素养不足」。",
  },
  {
    id: "lab-resonance-data",
    title: "跨宝具共振数据",
    price: 25,
    instituteId: "elven-high-institute",
    desc: "两件未经安全测试的宝具贴在一起发疯时喷出的多维魔力波形。",
  },
  {
    id: "lab-catastrophe-report",
    title: "灾难性实验事故报告",
    price: 40,
    instituteId: "abyss-life-lab",
    desc: "带血泪与焦痕的一手事故验尸单（事故失败反而提供双倍科研声望！）。",
  },
  {
    id: "lab-mirror-copy-record",
    title: "仿制王室月镜成功记录",
    price: 60,
    instituteId: "scib-tech",
    desc: "详述「如何在镀银破铜镜上骗过星穹加密波段」，SCIB 嘴上否认但高价狂收。",
    royalSensitive: true,
  },
  {
    id: "lab-overtier-core-data",
    title: "精灵超位魔法核心研究资料",
    price: 100,
    instituteId: "elven-high-institute",
    desc: "引爆微型星穹湮灭核心换来的终极样本——卖得出 100 珠币前提是还活着。",
    royalSensitive: true,
  },
  {
    id: "lab-serena-mirror-reaction",
    title: "塞蕾娜使用仿制月镜时的反应",
    price: 2,
    instituteId: "scib-tech",
    desc: "全大陆最便宜也最作死的吃瓜记录：「居然还仿制得这么丑？！」",
    royalSensitive: true,
  },
];

export interface LabOddsSnapshot {
  instability: number;
  overload: boolean;
  normalPct: number;
  sideEffectPct: number;
  catastrophePct: number;
  powerMultiplier: number;
  evaluationText: string;
}

export function computeLabOdds(
  instability: number,
  overload: boolean,
): LabOddsSnapshot {
  const inst = Math.max(0, Math.min(100, Math.round(instability)));
  const relicCfg = getEdgeRelicConfig();
  if (!relicCfg) {
    return {
      instability: inst,
      overload,
      normalPct: 0,
      sideEffectPct: 0,
      catastrophePct: 0,
      powerMultiplier: 1,
      evaluationText: "📡 等待科研校准参数同步…",
    };
  }
  // Match canonical model at inst=20, overload=false => 82% / 15% / 3% / 1.20x
  const baseSide = overload
    ? relicCfg.sideEffectBaseOverload + inst * 0.48 + 18
    : relicCfg.sideEffectBaseNormal + inst * 0.4;
  const baseCat = overload
    ? 5 + inst * 0.32 + 12
    : Math.max(1, inst * relicCfg.catastropheSlope);
  const sideEffectPct = Math.min(72, Math.round(baseSide * 10) / 10);
  const catastrophePct = Math.min(55, Math.round(baseCat * 10) / 10);
  const normalPct = Math.max(
    4,
    Math.round((100 - sideEffectPct - catastrophePct) * 10) / 10,
  );
  const powerMultiplier =
    Math.round(
      (1 + inst * 0.01 + (overload ? relicCfg.overloadPowerBonus : 0)) * 100,
    ) / 100;

  let evaluationText = "科研部门评价实验条件良好";
  if (inst >= 85 || overload) {
    evaluationText = "🚨 科研部门正在撤离观测室 · 请实验体继续按键！";
  } else if (inst >= 55) {
    evaluationText = "⚠ 实验不稳定度飙升 · 事故率高度危险（威力超模！）";
  } else if (inst >= 35) {
    evaluationText = "📊 科研数据开始有趣起来了 · 注意刹车与时间债务";
  }

  return {
    instability: inst,
    overload,
    normalPct,
    sideEffectPct,
    catastrophePct,
    powerMultiplier,
    evaluationText,
  };
}

export interface LabPendingPopup {
  kind: "mirror-confiscation" | "crown-usurpation" | "out-of-control-notice";
  title: string;
  subtitle: string;
  body: string;
  serenaLine: string;
  scibNote?: string;
}

export interface LabRuntime {
  cooldownUntil: Record<string, number>;
  recentActivationAt: Record<string, number>;
  lastActivatedId: InferiorRelicId | null;
  timeWatchUntil: number;
  timeDebtPendingAt: number;
  forgedSwordUntil: number;
  cheapMirrorUntil: number;
  causalBootsUntil: number;
  immortalityUntil: number;
  immortalityDebt: number;
  royalCrownUntil: number;
  statsConsoleUntil: number;
  reviveArmedUntil: number;
  annihilationFlashUntil: number;
  comboMacroUntil: number;
  comboMacroChains: number;
  comboMacroTrails: Array<{
    x: number;
    y: number;
    facing: number;
    bornAt: number;
    until: number;
  }>;
  enemyMacroUntil: number;
  enemyMacroRate: number;
  timestopDpsBanArmed: boolean;
  bladeStormUntil: number;
  resonanceBanner: string | null;
  resonanceBannerUntil: number;
  outOfControlUntil: number;
  nextAutoFireAt: number;
  workbenchOpen: boolean;
  workbenchTab: "relics" | "institutes" | "data";
  pendingPopup: LabPendingPopup | null;
  lastBroadcast: string;
  posHistory: Array<{ t: number; x: number; y: number }>;
  pendingAction?:
    | { kind: "teleport-door"; dangerDrop: boolean }
    | { kind: "annihilation-blast"; friendlyFire: boolean; mult: number }
    | { kind: "time-rebound"; targetX: number; targetY: number }
    | null;
}

export function createLabRuntime(): LabRuntime {
  return {
    cooldownUntil: {},
    recentActivationAt: {},
    lastActivatedId: null,
    timeWatchUntil: -999,
    timeDebtPendingAt: -999,
    forgedSwordUntil: -999,
    cheapMirrorUntil: -999,
    causalBootsUntil: -999,
    immortalityUntil: -999,
    immortalityDebt: 0,
    royalCrownUntil: -999,
    statsConsoleUntil: -999,
    reviveArmedUntil: -999,
    annihilationFlashUntil: -999,
    comboMacroUntil: -999,
    comboMacroChains: 0,
    comboMacroTrails: [],
    enemyMacroUntil: -999,
    enemyMacroRate: 1,
    timestopDpsBanArmed: false,
    bladeStormUntil: -999,
    resonanceBanner: null,
    resonanceBannerUntil: -999,
    outOfControlUntil: -999,
    nextAutoFireAt: -999,
    workbenchOpen: false,
    workbenchTab: "relics",
    pendingPopup: null,
    lastBroadcast:
      "本源大陆科研伦理委员会：「实验室已全面拆除保险丝，祝您测试愉快。」",
    posHistory: [],
    pendingAction: null,
  };
}

export function getEquippedRelics(save: Save): [InferiorRelicId, InferiorRelicId] {
  const raw = ensureChaosSave(save).labEquippedRelics ?? [
    "time-watch",
    "causal-boots",
  ];
  return [raw[0] as InferiorRelicId, raw[1] as InferiorRelicId];
}

export function getActiveRelicId(save: Save): InferiorRelicId {
  const c = ensureChaosSave(save);
  const eq = getEquippedRelics(save);
  return c.labActiveSlot === 1 ? eq[1] : eq[0];
}

export function swapActiveRelicSlot(save: Save): 0 | 1 {
  const c = ensureChaosSave(save);
  c.labActiveSlot = c.labActiveSlot === 1 ? 0 : 1;
  return c.labActiveSlot;
}

export function isRelicUnlocked(save: Save, id: InferiorRelicId): boolean {
  const c = ensureChaosSave(save);
  const def = INFERIOR_RELICS.find((r) => r.id === id);
  if (!def) return false;
  if (def.isStarter) return true;
  if (c.labUnlockedRelics?.includes(id)) return true;
  const rep = c.labInstituteRep?.[def.instituteId] ?? 0;
  return rep >= def.unlockRep;
}

export function equipRelicInSlot(
  save: Save,
  slot: 0 | 1,
  relicId: InferiorRelicId,
  bypassSafety = false,
): { ok: boolean; reason?: string; unlockedByBypass?: boolean } {
  const c = ensureChaosSave(save);
  const def = INFERIOR_RELICS.find((r) => r.id === relicId);
  if (!def) return { ok: false, reason: "未知宝具编号" };

  let unlockedByBypass = false;
  if (!isRelicUnlocked(save, relicId)) {
    if (!bypassSafety) {
      return {
        ok: false,
        reason: `需要该科研机构声望 ${def.unlockRep}（或点击「无视安全审查强行领用」+25% 不稳定度）`,
      };
    }
    const list = (c.labUnlockedRelics ??= []);
    if (!list.includes(relicId)) list.push(relicId);
    c.labInstability = Math.min(100, (c.labInstability ?? 20) + 25);
    unlockedByBypass = true;
  }

  const eq = [...getEquippedRelics(save)] as [string, string];
  const otherSlot: 0 | 1 = slot === 0 ? 1 : 0;
  if (eq[otherSlot] === relicId) {
    eq[otherSlot] = eq[slot];
  }
  eq[slot] = relicId;
  c.labEquippedRelics = eq as [string, string];
  c.labActiveSlot = slot;
  return { ok: true, unlockedByBypass };
}

export function isComboMacroActive(
  runtime: LabRuntime,
  nowSec: number,
): boolean {
  return nowSec < runtime.comboMacroUntil;
}

export function recordComboMacroChain(
  runtime: LabRuntime,
  x: number,
  y: number,
  facing: number,
  nowSec: number,
): number {
  runtime.comboMacroChains += 1;
  runtime.comboMacroTrails.push({
    x,
    y,
    facing,
    bornAt: nowSec,
    until: nowSec + 0.42,
  });
  if (runtime.comboMacroTrails.length > 12) {
    runtime.comboMacroTrails.shift();
  }
  return runtime.comboMacroChains;
}

export function grantLabData(
  save: Save,
  dataId: string,
  count = 1,
): void {
  const c = ensureChaosSave(save);
  const map = (c.labDataCounts ??= {});
  map[dataId] = Math.max(0, (map[dataId] ?? 0) + count);
}

export function grantInstituteRep(
  save: Save,
  instituteId: LabInstituteId,
  amount: number,
): number {
  const c = ensureChaosSave(save);
  const reps = (c.labInstituteRep ??= {});
  const next = Math.max(0, (reps[instituteId] ?? 0) + amount);
  reps[instituteId] = next;
  return next;
}

export function findResonanceBetween(
  a: InferiorRelicId,
  b: InferiorRelicId,
): RelicResonanceDef | null {
  if (a === b) return null;
  for (const res of RELIC_RESONANCES) {
    if (
      (res.pair[0] === a && res.pair[1] === b) ||
      (res.pair[0] === b && res.pair[1] === a)
    ) {
      return res;
    }
  }
  return null;
}

export interface RelicActivationResult {
  ok: boolean;
  reason?: string;
  relic: InferiorRelicDef;
  outcome: "normal" | "side-effect" | "catastrophe";
  manaPaid: number;
  powerMultiplier: number;
  headline: string;
  detail: string;
  resonance?: RelicResonanceDef | null;
  triggeredOutOfControl?: boolean;
  triggeredDebtLoan?: boolean;
  wantedBump?: number;
  triggeredMirrorConfiscation?: boolean;
  triggeredCrownDialog?: boolean;
  immediateDeathCause?:
    | "lab-annihilation-core"
    | "lab-resonance-catastrophe"
    | "lab-gravity-fault"
    | null;
}

export function activateInferiorRelic(
  save: Save,
  runtime: LabRuntime,
  opts: {
    nowSec: number;
    currentEnergy: number;
    consumeEnergy: (cost: number) => void;
    bourneRt?: BourneRuntime | null;
    relicIdOverride?: InferiorRelicId;
    fromAutoMalfunction?: boolean;
    mutatorAccidentMult?: number;
    mutatorExtraInstability?: number;
    mutatorPowerBonus?: number;
    rng?: () => number;
  },
): RelicActivationResult {
  const c = ensureChaosSave(save);
  const relicId = opts.relicIdOverride ?? getActiveRelicId(save);
  const relic =
    INFERIOR_RELICS.find((r) => r.id === relicId) ?? INFERIOR_RELICS[0]!;
  const nowSec = opts.nowSec;
  const rng = opts.rng ?? Math.random;
  const relicCfg = getEdgeRelicConfig();
  if (!relicCfg) {
    if (!getEdgeAuthority().sessionToken) {
      triggerEdgeTamperLock("科研校准凭证未就绪");
    }
    return {
      ok: false,
      reason: "科研校准尚未就绪，请先完成校准连接",
      relic,
      outcome: "normal",
      manaPaid: 0,
      powerMultiplier: 1,
      headline: "",
      detail: "",
    };
  }

  const cdUntil = runtime.cooldownUntil[relic.id] ?? -999;
  if (!opts.fromAutoMalfunction && nowSec < cdUntil) {
    return {
      ok: false,
      reason: `「${relic.name}」冷却散热中（${(cdUntil - nowSec).toFixed(1)}s）`,
      relic,
      outcome: "normal",
      manaPaid: 0,
      powerMultiplier: 1,
      headline: "",
      detail: "",
    };
  }

  const manaCost = opts.fromAutoMalfunction ? 0 : relic.manaCost;
  if (opts.currentEnergy < manaCost) {
    return {
      ok: false,
      reason: `激活「${relic.name}」需要 ${manaCost} 光能`,
      relic,
      outcome: "normal",
      manaPaid: 0,
      powerMultiplier: 1,
      headline: "",
      detail: "",
    };
  }
  if (manaCost > 0) opts.consumeEnergy(manaCost);

  const baseOdds = computeLabOdds(
    Math.min(100, (c.labInstability ?? 20) + (opts.mutatorExtraInstability ?? 0)),
    !!c.labOverload,
  );
  const accMult = Math.max(0.5, opts.mutatorAccidentMult ?? 1);
  const odds = {
    ...baseOdds,
    catastrophePct: Math.min(80, Math.round(baseOdds.catastrophePct * accMult * 10) / 10),
    sideEffectPct: Math.min(85, Math.round(baseOdds.sideEffectPct * accMult * 10) / 10),
    powerMultiplier:
      Math.round((baseOdds.powerMultiplier + (opts.mutatorPowerBonus ?? 0)) * 100) / 100,
  };
  runtime.cooldownUntil[relic.id] = nowSec + relic.cooldownSec;
  c.labUseCount = (c.labUseCount ?? 0) + 1;

  // Roll outcome: normal vs side-effect vs catastrophe
  const roll = Math.max(0, Math.min(0.9999, rng())) * 100;
  const outcome: "normal" | "side-effect" | "catastrophe" =
    roll < odds.catastrophePct
      ? "catastrophe"
      : roll < odds.catastrophePct + odds.sideEffectPct
        ? "side-effect"
        : "normal";

  // Instability climbs per activation
  const instGain = opts.fromAutoMalfunction
    ? 6
    : c.labOverload
      ? 18
      : 13;
  c.labInstability = Math.min(100, (c.labInstability ?? 20) + instGain);

  // Grant research rep + data (accidents yield 2x rep!)
  if (outcome === "normal") {
    grantInstituteRep(save, relic.instituteId, 8);
    grantLabData(save, "lab-normal-report", 1);
  } else if (outcome === "side-effect") {
    c.labAccidentCount = (c.labAccidentCount ?? 0) + 1;
    grantInstituteRep(save, relic.instituteId, 16);
    grantLabData(save, "lab-anomaly-report", 1);
  } else {
    c.labAccidentCount = (c.labAccidentCount ?? 0) + 1;
    grantInstituteRep(save, relic.instituteId, 24);
    grantLabData(save, "lab-catastrophe-report", 1);
  }

  // Apply primary effect + side effects
  let headline = `🧪 激活「${relic.name}」（倍率 ${odds.powerMultiplier.toFixed(2)}×）`;
  let detail = relic.effectSummary;
  let triggeredDebtLoan = false;
  let wantedBump = 0;
  let triggeredMirrorConfiscation = false;
  let triggeredCrownDialog = false;
  let immediateDeathCause: RelicActivationResult["immediateDeathCause"] = null;

  switch (relic.id) {
    case "time-watch": {
      const dur = Math.min(8, Math.round(5 * odds.powerMultiplier * 10) / 10);
      runtime.timeWatchUntil = nowSec + dur;
      if (outcome !== "normal") {
        runtime.timeDebtPendingAt = nowSec + dur;
        headline = "⏱ 怀表副作用：时间债务将在恢复时讨还！";
        detail = `敌影冻结 ${dur}s，但倒计时一到主角将被反噬冻结 3s！`;
      }
      break;
    }
    case "forged-sword": {
      runtime.forgedSwordUntil = nowSec + 8;
      grantLabData(save, "lab-normal-report", 1);
      if (outcome !== "normal") {
        wantedBump = outcome === "catastrophe" ? 2 : 1;
        bumpSerenaDispleasure(save, 18);
        headline = "⚔ 盗版圣剑触发王室特征警报！";
        detail = "塞蕾娜：「谁允许你用本殿下家的东西了？」治安通缉飙升！";
      }
      break;
    }
    case "cheap-mirror": {
      runtime.cheapMirrorUntil = nowSec + 7;
      if (outcome !== "normal") {
        triggeredMirrorConfiscation = true;
        triggerMirrorConfiscation(save, runtime, opts.bourneRt ?? null, nowSec);
        headline = "🪞 警告：仿制月镜意外拨通了塞蕾娜正版！";
        detail = "「……小东西，你在偷看谁？给本殿下拿过来没收！」";
      }
      break;
    }
    case "causal-boots": {
      runtime.causalBootsUntil = nowSec + 6;
      if (outcome !== "normal") {
        headline = "👢 因果超越靴进入【无刹车失控态】！";
        detail = "「停止移动不属于本项目研究范围！」移速 300% · 撞墙自损警告！";
      }
      break;
    }
    case "immortality-elixir": {
      runtime.immortalityUntil = nowSec + 10;
      if (outcome === "catastrophe") {
        runtime.immortalityDebt += 2;
      }
      headline = "🧪 不完全不死灵药生效：10 秒内生命不低于 1！";
      detail = "「不死不代表不会死，只代表现在不会死。」到期将结算生命债务。";
      break;
    }
    case "wealth-coin": {
      chaosGrantBeadCoins(save, 50);
      c.labDebtCoins = (c.labDebtCoins ?? 0) + 100;
      triggeredDebtLoan = true;
      headline = "🪙 永动财富珠币：立刻 +50 珠币！";
      detail =
        "「财富不会凭空消失，它只是转移到了研究院。」自动签下 100 珠币魔法债务合同！";
      break;
    }
    case "royal-crown": {
      runtime.royalCrownUntil = nowSec + 7;
      if (outcome !== "normal" || rng() < 0.55) {
        triggeredCrownDialog = true;
        runtime.pendingPopup = {
          kind: "crown-usurpation",
          title: "非法王权僭越 · 塞蕾娜亲自查岗",
          subtitle: "「摘下来。本殿下只说一次。」",
          body: "晨雾或庭院空气瞬间凝结，月之王女死死盯着你头顶那顶从黑市拼装的歪斜纸板皇冠：",
          serenaLine: "塞蕾娜：「本殿下还没死呢，你戴什么皇冠？！」",
        };
        headline = "👑 临时王权冠冕被王女抓个现行！";
        detail = "高阶王庭频道接入——快选怎么糊弄塞蕾娜！";
      }
      break;
    }
    case "annihilation-core": {
      runtime.annihilationFlashUntil = nowSec + 0.85;
      grantLabData(save, "lab-overtier-core-data", 1);
      const friendly = outcome !== "normal";
      runtime.pendingAction = {
        kind: "annihilation-blast",
        friendlyFire: friendly,
        mult: odds.powerMultiplier,
      };
      if (outcome === "catastrophe") {
        headline = "💥 星穹湮灭核心发生无差别敌我爆轰！";
        detail = "「实验数据十分理想，实验人员状态暂不明确！」";
      }
      break;
    }
    case "stats-console": {
      runtime.statsConsoleUntil = nowSec + 10;
      headline = "🎛 数值控制台：你获得 +100% 攻击力！（以及旁边的副作用…）";
      detail =
        "附近 Boss/艾蕾诺亚同步获得攻击速度 +200%！「科研人员表示测试结果符合预期。」";
      break;
    }
    case "folding-door": {
      const danger = outcome !== "normal";
      runtime.pendingAction = {
        kind: "teleport-door",
        dangerDrop: danger,
      };
      headline = danger
        ? "🚪 空间折叠门定位偏移：正把你往王女/高危区空投！"
        : "🚪 空间折叠门开启：随机传送到已探索战区！";
      break;
    }
    case "revive-license": {
      runtime.reviveArmedUntil = nowSec + 25;
      headline =
        outcome === "catastrophe"
          ? "📜 复活许可证批文遭印章卡纸（故障高危预备）"
          : "📜 实验型复活许可证已生效 25 秒！";
      detail = "有效期内阵亡将自动续命，代价是后续高额科研账单。";
      break;
    }
    case "combo-macro": {
      runtime.comboMacroUntil = nowSec + 8;
      runtime.comboMacroChains = 0;
      if (outcome === "normal") {
        headline = "⚡ 劣等无限连宏核心超频：8 秒 Q/E/R 零冷却零耗能强取消！";
        detail = "狂按 Q 无限折光穿枝！后摇已用回形针物理短接！";
      } else if (outcome === "side-effect") {
        runtime.enemyMacroUntil = Math.max(runtime.enemyMacroUntil, nowSec + 5.0);
        runtime.enemyMacroRate = Math.max(runtime.enemyMacroRate, 2.2);
        headline = "⚠ 警告：无线连招宏未设密码！敌我共享零 CD 补丁已推送！";
        detail = "附近敌人与 Boss 自动连上热点，开启 2.2× 零冷却鬼畜连招 5 秒！";
      } else {
        runtime.enemyMacroUntil = Math.max(runtime.enemyMacroUntil, nowSec + 6.5);
        runtime.enemyMacroRate = 3.0;
        headline = "🚨 灾难事故：全大陆开源零 CD 宏广播！";
        detail = "全场敌人与 Boss 攻速飙升至 3.0× 且零冷却！欢迎见证开源社区的力量！";
      }
      break;
    }
  }

  // Check 6 cross-relic resonances when active/standby pair interacted within 12s
  runtime.recentActivationAt[relic.id] = nowSec;
  let resonance: RelicResonanceDef | null = null;
  if (runtime.lastActivatedId && runtime.lastActivatedId !== relic.id) {
    const prevAt = runtime.recentActivationAt[runtime.lastActivatedId] ?? -999;
    if (nowSec - prevAt <= 12) {
      resonance = findResonanceBetween(relic.id, runtime.lastActivatedId);
    }
  }
  runtime.lastActivatedId = relic.id;

  let triggeredOutOfControl = false;
  if (resonance) {
    c.labResonanceCount = (c.labResonanceCount ?? 0) + 1;
    grantLabData(save, "lab-resonance-data", 1);
    grantInstituteRep(save, relic.instituteId, 18);
    runtime.resonanceBanner = `${resonance.title}：${resonance.summary}`;
    runtime.resonanceBannerUntil = nowSec + 7.5;
    c.labInstability = Math.min(100, (c.labInstability ?? 20) + 20);
    detail = `${resonance.title} · ${resonance.summary}`;

    if (resonance.id === "time-rebound") {
      const target =
        runtime.posHistory.find((p) => nowSec - p.t >= 2.2) ??
        runtime.posHistory[0];
      if (target) {
        runtime.pendingAction = {
          kind: "time-rebound",
          targetX: target.x,
          targetY: target.y,
        };
      }
    } else if (resonance.id === "undead-dispute") {
      grantLabData(save, "lab-anomaly-report", 1);
    } else if (resonance.id === "financial-crisis") {
      c.labDebtCoins = (c.labDebtCoins ?? 0) + 120;
      triggeredDebtLoan = true;
    } else if (resonance.id === "royal-identity-audit") {
      c.scibSuspicion = Math.min(100, (c.scibSuspicion ?? 0) + 25);
      bumpSerenaDispleasure(save, 25);
    } else if (resonance.id === "overtier-alarm") {
      runtime.annihilationFlashUntil = nowSec + 1.0;
      runtime.pendingAction = {
        kind: "annihilation-blast",
        friendlyFire: true,
        mult: odds.powerMultiplier * 1.5,
      };
    } else if (resonance.id === "timestop-dps-ban") {
      runtime.timestopDpsBanArmed = true;
      runtime.comboMacroUntil = Math.max(
        runtime.comboMacroUntil,
        runtime.timeWatchUntil + 1.5,
      );
    } else if (resonance.id === "blade-storm-overload") {
      runtime.bladeStormUntil = Math.max(runtime.bladeStormUntil, nowSec + 10);
      wantedBump = Math.max(wantedBump, 1);
      bumpSerenaDispleasure(save, 22);
    }
  }

  if ((c.labInstability ?? 0) >= 100 && nowSec >= runtime.outOfControlUntil) {
    triggeredOutOfControl = true;
    runtime.outOfControlUntil = nowSec + 18;
    runtime.nextAutoFireAt = nowSec + 5;
    c.labInstability = 65; // reset down slightly so cycle keeps escalating wildly
  }

  runtime.lastBroadcast = `${headline} — ${detail}`;

  if (opts.bourneRt) {
    evaluateBourneAchievements(save, opts.bourneRt, nowSec);
  }

  return {
    ok: true,
    relic,
    outcome,
    manaPaid: manaCost,
    powerMultiplier: odds.powerMultiplier,
    headline,
    detail,
    resonance,
    triggeredOutOfControl,
    triggeredDebtLoan,
    wantedBump,
    triggeredMirrorConfiscation,
    triggeredCrownDialog,
    immediateDeathCause,
  };
}

export function triggerMirrorConfiscation(
  save: Save,
  runtime: LabRuntime,
  bourneRt: BourneRuntime | null,
  nowSec = 0,
): void {
  bumpSerenaDispleasure(save, 40);
  const c = ensureChaosSave(save);
  c.serenaGrudge = true;
  grantLabData(save, "lab-serena-mirror-reaction", 1);
  grantLabData(save, "lab-mirror-copy-record", 1);
  runtime.cooldownUntil["cheap-mirror"] = Math.max(
    runtime.cooldownUntil["cheap-mirror"] ?? -999,
    nowSec + 45,
  );
  runtime.pendingPopup = {
    kind: "mirror-confiscation",
    title: "王室知识产权紧急没收 · 仿制月镜曝光！",
    subtitle: "系统提示：王女不悦度 +40 · SCIB 技术研究处发表紧急免责声明",
    body: "「……等等。你手里拿着的是什么东西？本殿下怎么看着那么眼熟？」\n「西维那群废物不仅敢仿制本殿下的月镜，居然还仿制得这么丑？！」\n「给本殿下拿过来，小东西。没收。顺便把生产厂家、销售人员和购买记录全部交出来。」",
    serenaLine:
      "🌙 已获《塞蕾娜使用仿制月镜时的反应》(2 珠币) & 《仿制王室月镜成功记录》(60 珠币)！",
    scibNote:
      "SCIB 技术研究处紧急声明：「该镀银化妆镜系持灯者自行粘贴星穹贴纸所致，本局对此概不负责。」",
  };
  if (bourneRt) {
    bourneRt.lastSerenaQuip =
      "「西维那群废物居然敢把本殿下的月镜仿制得这么丑？！」";
    bourneRt.lastScibQuip =
      "SCIB 技术处：「否认！彻底否认！那只是一面有点辐射的小圆镜！」";
  }
}

export function resolveRoyalCrownChoice(
  save: Save,
  runtime: LabRuntime,
  choice:
    | "order-retreat"
    | "demand-salute"
    | "lost-brother"
    | "lab-cooperate",
): {
  line: string;
  triggerRoyalEtiquette: boolean;
  executeCause: "lab-crown-auth" | null;
} {
  runtime.pendingPopup = null;
  if (choice === "order-retreat") {
    bumpSerenaDispleasure(save, 25);
    return {
      line: "塞蕾娜冷笑：「命令本殿下退下？戴个纸壳王冠真当自己是国王了？给我跪好行礼！」",
      triggerRoyalEtiquette: true,
      executeCause: null,
    };
  }
  if (choice === "demand-salute") {
    bumpSerenaDispleasure(save, 30);
    return {
      line: "塞蕾娜青筋暴起：「叫本殿下向一个山寨冒牌货行礼？！立刻体验全套正版皇室礼仪！」",
      triggerRoyalEtiquette: true,
      executeCause: null,
    };
  }
  if (choice === "lost-brother") {
    bumpSerenaDispleasure(save, 45);
    return {
      line: "塞蕾娜与晨星系统同时判定：『胡说八道过头了』——王权认证失败当场核爆！",
      triggerRoyalEtiquette: false,
      executeCause: "lab-crown-auth",
    };
  }
  // lab-cooperate -> Serena baffled & fines 10 coins
  chaosSpendBeadCoins(save, Math.min(save.beadCoins ?? 0, 10));
  grantLabData(save, "lab-anomaly-report", 1);
  grantInstituteRep(save, "blackmarket-lab", 14);
  const line =
    "塞蕾娜扶额：「……『这是科研实验请配合』？本殿下居然差点被你这本正经的公文语气糊弄过去！交 10 珠币场地费滚去继续炸自己吧！」";
  runtime.lastBroadcast = line;
  return {
    line,
    triggerRoyalEtiquette: false,
    executeCause: null,
  };
}

export function sellLabIntelData(
  save: Save,
  runtime: LabRuntime,
  bourneRt: BourneRuntime | null,
  dataId: string,
  buyer: "institute" | "scib" | "court" | "both",
  nowSec = 0,
): {
  ok: boolean;
  reason?: string;
  coinsEarned: number;
  repGained: number;
  notice: string;
} {
  const def = LAB_INTEL_CATALOG.find((x) => x.id === dataId);
  if (!def) {
    return {
      ok: false,
      reason: "未找到科研情报条目",
      coinsEarned: 0,
      repGained: 0,
      notice: "",
    };
  }
  const c = ensureChaosSave(save);
  const counts = (c.labDataCounts ??= {});
  const owned = counts[dataId] ?? 0;
  if (owned <= 0) {
    return {
      ok: false,
      reason: `暂无「${def.title}」，先激活宝具或搞砸一场实验吧！`,
      coinsEarned: 0,
      repGained: 0,
      notice: "",
    };
  }

  counts[dataId] = owned - 1;
  let coinsEarned = def.price;
  let repGained =
    dataId === "lab-catastrophe-report" || dataId === "lab-anomaly-report"
      ? 20
      : 10;

  if (buyer === "both") {
    coinsEarned = def.price * 2;
    c.scibSuspicion = Math.min(100, (c.scibSuspicion ?? 0) + 14);
    bumpSerenaDispleasure(save, def.royalSensitive ? 24 : 10);
    c.intelFakeSubmitted = (c.intelFakeSubmitted ?? 0);
    if (!(c.intelSoldToScib ??= []).includes(dataId)) c.intelSoldToScib.push(dataId);
    if (!(c.intelSoldToCourt ??= []).includes(dataId)) c.intelSoldToCourt.push(dataId);
  } else if (buyer === "scib") {
    c.scibTrust = Math.min(100, (c.scibTrust ?? 25) + 8);
    if (def.royalSensitive) bumpSerenaDispleasure(save, 16);
    if (!(c.intelSoldToScib ??= []).includes(dataId)) c.intelSoldToScib.push(dataId);
  } else if (buyer === "court") {
    c.courtTrust = Math.min(100, (c.courtTrust ?? 35) + 8);
    if (!(c.intelSoldToCourt ??= []).includes(dataId)) c.intelSoldToCourt.push(dataId);
  } else {
    grantInstituteRep(save, def.instituteId, repGained);
  }

  if (buyer !== "institute") {
    // Also grant half research rep for leaking it sideways
    repGained = Math.max(5, Math.floor(repGained / 2));
    grantInstituteRep(save, def.instituteId, repGained);
  }

  chaosGrantBeadCoins(save, coinsEarned);
  c.labDataRevenue = (c.labDataRevenue ?? 0) + coinsEarned;
  c.intelRevenue = (c.intelRevenue ?? 0) + coinsEarned;

  const buyerLabel =
    buyer === "institute"
      ? "原研机构"
      : buyer === "scib"
        ? "SCIB"
        : buyer === "court"
          ? "精灵王庭"
          : "SCIB + 精灵王庭（一鱼两吃）";
  const notice = `已向 ${buyerLabel} 出售《${def.title}》：+${coinsEarned} 珠币 · 科研声望 +${repGained}`;
  runtime.lastBroadcast = notice;
  if (bourneRt) {
    bourneRt.lastSystemNotice = notice;
    evaluateBourneAchievements(save, bourneRt, nowSec);
  }
  return { ok: true, coinsEarned, repGained, notice };
}

export function stepLabRuntime(
  save: Save,
  runtime: LabRuntime,
  nowSec: number,
  heroX: number,
  heroY: number,
  currentEnergy: number,
  consumeEnergy: (cost: number) => void,
  bourneRt?: BourneRuntime | null,
  rng: () => number = Math.random,
): {
  timeDebtTriggered: boolean;
  immortalitySettledDamage: number;
  timestopDpsBurstChains: number;
  autoActivated: RelicActivationResult | null;
} {
  // Record short position trail for Time Rebound resonance
  const lastPos = runtime.posHistory[runtime.posHistory.length - 1];
  if (!lastPos || nowSec - lastPos.t >= 0.35) {
    runtime.posHistory.push({ t: nowSec, x: heroX, y: heroY });
    if (runtime.posHistory.length > 16) runtime.posHistory.shift();
  }

  runtime.comboMacroTrails = runtime.comboMacroTrails.filter(
    (tr) => nowSec < tr.until,
  );
  if (nowSec >= runtime.enemyMacroUntil) {
    runtime.enemyMacroRate = 1;
  }

  let timestopDpsBurstChains = 0;
  if (runtime.timestopDpsBanArmed && nowSec >= runtime.timeWatchUntil) {
    runtime.timestopDpsBanArmed = false;
    timestopDpsBurstChains = Math.max(1, runtime.comboMacroChains);
    runtime.lastBroadcast =
      "⏱⚡ 时停刷 DPS 禁令清算！连招残影全场引爆！塞蕾娜怒斥：「禁止在时停里卡宏刷伤害！」";
  }

  if (runtime.resonanceBanner && nowSec >= runtime.resonanceBannerUntil) {
    runtime.resonanceBanner = null;
  }

  let timeDebtTriggered = false;
  if (
    runtime.timeDebtPendingAt > 0 &&
    nowSec >= runtime.timeDebtPendingAt
  ) {
    runtime.timeDebtPendingAt = -999;
    timeDebtTriggered = true;
    runtime.lastBroadcast = "⏱ 时间债务清算！主角自身被反噬冻结 3 秒！";
  }

  let immortalitySettledDamage = 0;
  if (
    runtime.immortalityUntil > 0 &&
    nowSec >= runtime.immortalityUntil
  ) {
    runtime.immortalityUntil = -999;
    if (runtime.immortalityDebt > 0) {
      immortalitySettledDamage = Math.max(1, Math.ceil(runtime.immortalityDebt * 0.6));
      runtime.immortalityDebt = 0;
    }
  }

  let autoActivated: RelicActivationResult | null = null;
  if (
    nowSec < runtime.outOfControlUntil &&
    nowSec >= runtime.nextAutoFireAt &&
    !runtime.pendingPopup &&
    !runtime.workbenchOpen
  ) {
    runtime.nextAutoFireAt = nowSec + 5.0;
    const eq = getEquippedRelics(save);
    const chosen = eq[rng() < 0.5 ? 0 : 1];
    autoActivated = activateInferiorRelic(save, runtime, {
      nowSec,
      currentEnergy,
      consumeEnergy,
      bourneRt,
      relicIdOverride: chosen,
      fromAutoMalfunction: true,
      rng,
    });
    if (autoActivated.ok) {
      runtime.lastBroadcast = `🚨 【科研失控自动发射】「${autoActivated.relic.name}」自己按下了激活键！（已自动视为同意实验伦理）`;
    }
  }

  return {
    timeDebtTriggered,
    immortalitySettledDamage,
    timestopDpsBurstChains,
    autoActivated,
  };
}

export function submitLabSatisfactionSurvey(
  save: Save,
  rating: number,
): {
  reply: string;
  grantedReport: string;
} {
  const c = ensureChaosSave(save);
  c.labSurveysCompleted = (c.labSurveysCompleted ?? 0) + 1;
  grantLabData(save, "lab-catastrophe-report", 1);
  grantInstituteRep(save, "abyss-life-lab", 12);
  const clamped = Math.max(1, Math.min(5, Math.round(rating)));
  return {
    reply: `已登记您对本场实验的「${clamped} 星」评价。${LAB_SURVEY_NO_REFUND}`,
    grantedReport: "lab-catastrophe-report",
  };
}

export function labBehavioralDigest(): string {
  return [
    CHAOS_V13_TITLE,
    CHAOS_V13_PATCH_HEADLINE,
    LAB_ETHICS_DECLARATION,
    LAB_INSTITUTES.map((i) => i.id).join(","),
    INFERIOR_RELICS.slice(0, 11)
      .map((r) => `${r.id}:${r.manaCost}:${r.cooldownSec}`)
      .join(","),
    RELIC_RESONANCES.slice(0, 6)
      .map((r) => r.pair.join("+"))
      .join(","),
    LAB_INTEL_CATALOG.map((d) => `${d.id}:${d.price}`).join(","),
  ].join("\n");
}
