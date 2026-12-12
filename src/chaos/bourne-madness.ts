import type { BossId } from "../content/bosses.ts";
import { getEdgeTransitConfig } from "../game/edge-authority.ts";
import { chaosGrantBeadCoins, type Save } from "../state.ts";
import { townChaosRepTier } from "../town/reputation.ts";
import { TOWN_NPC_PLACEMENTS } from "../town/level.ts";
import { ensureChaosSave } from "./pm-madness.ts";
import { getActiveWorldHeadlineBonus } from "./world-pulse.ts";
import {
  computeSerenaMood,
  type SerenaMoodSnapshot,
} from "./her-highness.ts";

export const CHAOS_V12_TITLE = "CHAOS v1.2 — The Bourne Madness";
export const CHAOS_V12_SUBTITLE = "《谍影重重》";
export const CHAOS_V12_PATCH_HEADLINE =
  "修复了晨雾驿镇居民能够正常生活、两国外交关系尚未彻底恶化的严重漏洞。";

export const SCIB_FOUNDING_SERENA_STATEMENT =
  "「什么反情报局？不就是一群试图妨碍本殿下正常开展私人娱乐活动的西维笨蛋吗？」";

export const BILATERAL_COOP_LINES = {
  serena: "「本殿下从未想过有一天会赞同西维人的意见。」",
  scibDirector: "「本局对此深表遗憾，但我们在持灯者的问题上确实达成了共识。」",
  system: "系统提示：两国外交关系改善。原因：共同讨厌玩家。",
} as const;

export const SCIB_BUREAUCRATIC_SIGNATURE_LINE =
  "「阁下在过去十二分钟内分别宣誓效忠两个国家，并向第三方出售了自己的宣誓记录。本局对阁下的职业前景表示担忧。」";

export const FAKE_DEER_REPORT_TITLE =
  "《补充密件：月之王女的最大弱点是被称呼为小鹿》";
export const FAKE_DEER_REPORT_SCIB_REPLY =
  "「感谢阁下提供的情报。本局暂时无法判断其军事价值，但据称已有三名分析员因阅读该文件收到王庭警告。」";
export const FAKE_DEER_EXPOSED_SERENA_REPLY =
  "「小东西，你现在连本殿下的坏话都开始按份收费了？」";

export type IntelSensitivity =
  | "低"
  | "中"
  | "高"
  | "机密"
  | "绝密"
  | "王室机密"
  | "禁忌";

export type IntelQuality =
  | "unverified"
  | "credible"
  | "complete"
  | "outdated"
  | "fake";

export type IntelBuyerTarget = "scib" | "court" | "both";

export type DiplomacyStatus =
  | "cold-war"
  | "protest"
  | "crisis"
  | "anti-fraud-coop";

export interface BourneIntelCommodity {
  readonly id: string;
  readonly title: string;
  readonly basePrice: number;
  readonly sensitivity: IntelSensitivity;
  readonly summary: string;
  readonly fakeHeadline: string;
  readonly fakeReactionScib: string;
  readonly royalSecret: boolean;
  readonly isForbidden?: boolean;
  readonly bossId?: BossId | "morga" | "assassin" | "princess" | "witch";
  readonly eliteOrLegions?: boolean;
}

export const BOURNE_INTEL_CATALOG: readonly BourneIntelCommodity[] = [
  {
    id: "garden-terrain",
    title: "晨露庭院地形资料",
    basePrice: 3,
    sensitivity: "低",
    summary: "门廊跃台尺寸、藤蔓锚点与露滴分布手绘图，新手探子最爱拿来凑工分。",
    fakeHeadline: "《测绘补充：庭院每块青石板下都埋着塞蕾娜私房小金库》",
    fakeReactionScib: "「分析员实地撬了十八块地砖只找到蚯蚓，局里决定先把你记进重点核查表。」",
    royalSecret: false,
  },
  {
    id: "rift-bestiary",
    title: "普通裂隙生物图鉴",
    basePrice: 4,
    sensitivity: "低",
    summary: "露灵游弋速度、飞虫扑袭前摇与破防口诀，附带若干涂鸦注脚。",
    fakeHeadline: "《图鉴伪卷：晨露小怪其实是西维执政官养大的宠物》",
    fakeReactionScib: "「执政官府邸刚发来否认公函，并建议把编撰者关进档案柜反省。」",
    royalSecret: false,
  },
  {
    id: "guardian-patterns",
    title: "守关者攻击模式",
    basePrice: 8,
    sensitivity: "中",
    summary: "三幕守关者的锁向冲锋帧数与失衡窗口报告，极具实战参考价值。",
    fakeHeadline: "《内幕：守关者只要你喊一声塞蕾娜小鹿就会自动原地投降》",
    fakeReactionScib: "「两名信了这份报告的西维斥候刚被守关者撞飞三丈远。」",
    royalSecret: false,
    bossId: "dew-crown",
  },
  {
    id: "end-warden-report",
    title: "终末守卫能力报告",
    basePrice: 12,
    sensitivity: "中",
    summary: "终末守卫的镜面折射、风铃压制与裂隙护卫切换逻辑完整剖析。",
    fakeHeadline: "《假档：终末守卫其实只会在每周五下午三点到五点上班》",
    fakeReactionScib: "「我局巡查组周六去确认时差点全灭，这笔假报账本局记下了。」",
    royalSecret: false,
    bossId: "final",
  },
  {
    id: "morga-combat-data",
    title: "莫尔加的战斗资料",
    basePrice: 18,
    sensitivity: "高",
    summary: "炼金重锤莫尔加的极渊熔铸阶段转折点、震荡波半径与破盾时机。",
    fakeHeadline: "《绝密：莫尔加其实害怕冷掉的黑啤》",
    fakeReactionScib: "「酒馆老板抱怨莫尔加没来闹事，倒是局里派去泼酒的人赔了两桶桶装黑啤。」",
    royalSecret: false,
    bossId: "morga",
  },
  {
    id: "abyss-witch-shield",
    title: "极渊魔女的护盾机制",
    basePrice: 20,
    sensitivity: "高",
    summary: "魔女光环结界的循环脉冲与反弹削盾规律，省去一半试错成本。",
    fakeHeadline: "《水货秘报：魔女护盾靠念咒语『打折了』就能解除》",
    fakeReactionScib: "「审讯室刚贴出通告：严禁对着极渊结界喊商业促销口号。」",
    royalSecret: false,
    bossId: "witch",
  },
  {
    id: "assassin-30-slashes",
    title: "无影客三十连斩报告",
    basePrice: 25,
    sensitivity: "高",
    summary: "西侧古道无影刺客的快慢刀变招池、假闪节奏与招架反馈记录。",
    fakeHeadline: "《伪造口供：西侧无影客其实是晨雾酒馆老板夜间兼职》",
    fakeReactionScib: "「布伦拎着橡木酒桶冲进我局门口吼了二十分钟，要求公开澄清。」",
    royalSecret: false,
    bossId: "assassin",
  },
  {
    id: "elven-legion-synergy",
    title: "精灵军团四兵种协同资料",
    basePrice: 30,
    sensitivity: "机密",
    summary: "灵鹿游侠、星咏祭司、霜戟卫士与光棱方阵的跨界集结编成机密。",
    fakeHeadline: "《虚假军情：精灵军团跨界追捕只是为了集体在酒馆团建》",
    fakeReactionScib: "「精灵箭雨已经射穿了东哨所瓦片，看起来不像团建聚餐。」",
    royalSecret: false,
    eliteOrLegions: true,
  },
  {
    id: "elenoa-restricted-cast",
    title: "艾蕾诺亚受限施法资料",
    basePrice: 40,
    sensitivity: "绝密",
    summary: "晨星王女艾蕾诺亚于庭院刻意压制超位魔导与宝具调度的珍稀观测档。",
    fakeHeadline: "《离谱情报：艾蕾诺亚从不用宝具是因为忘了放在哪个衣柜》",
    fakeReactionScib: "「晨星王庭的外交抗议信把局里的传真晶石震裂了两块。」",
    royalSecret: true,
    bossId: "princess",
  },
  {
    id: "serena-avatar-ability",
    title: "月之王女化身能力",
    basePrice: 45,
    sensitivity: "绝密",
    summary: "月之王女塞蕾娜降格化身投影、物理缴械压制与《若干规定》强控机制。",
    fakeHeadline: "《胡编乱造：月之王女化身身高其实只有三尺半》",
    fakeReactionScib: "「警告：撰写本页的实习生刚才莫名其妙跪在走廊里行了三个吻手礼。」",
    royalSecret: true,
  },
  {
    id: "moon-mirror-optics",
    title: "王室月镜的观测能力",
    basePrice: 50,
    sensitivity: "王室机密",
    summary: "精灵王室月镜跨界窃听、光学放大率与遮蔽盲区的最高密级分析。",
    fakeHeadline: "《机密造假：王室月镜主要用来检查王女今天头发翘没翘》",
    fakeReactionScib: "「镜面突然从天花板投下一行银光：『你才头发翘了，西维土包子。』」",
    royalSecret: true,
  },
  {
    id: "serena-fears-sister",
    title: "塞蕾娜害怕姐姐的证据",
    basePrice: 1,
    sensitivity: "禁忌",
    summary: "仅售 1 珠币却能瞬间引爆王庭核反应：记录月之王女偷藏在艾蕾诺亚门后的慌张口癖。",
    fakeHeadline: "《荒唐弱点报告：月之王女的最大弱点是被称呼为小鹿》",
    fakeReactionScib: FAKE_DEER_REPORT_SCIB_REPLY,
    royalSecret: true,
    isForbidden: true,
  },
];

export const INTEL_QUALITY_META: Readonly<
  Record<
    IntelQuality,
    { label: string; badgeTone: string; multiplier: number; bonus: number }
  >
> = {
  unverified: { label: "未经证实", badgeTone: "muted", multiplier: 0.65, bonus: 0 },
  credible: { label: "可信情报", badgeTone: "ok", multiplier: 1.0, bonus: 0 },
  complete: { label: "完整情报", badgeTone: "gold", multiplier: 1.35, bonus: 4 },
  outdated: { label: "过时情报", badgeTone: "warn", multiplier: 0.85, bonus: 0 },
  fake: { label: "虚假情报", badgeTone: "danger", multiplier: 1.15, bonus: 0 },
};

export const SERENA_INTEL_QUIPS = {
  "scib-founded": SCIB_FOUNDING_SERENA_STATEMENT,
  "join-scib": "「给自己找了个新主人呀，小东西？」",
  "sell-boss": "「冒险没什么本事，做生意倒是挺勤快。」",
  "sell-royal-secret": "「本殿下给你的恩惠，你倒是一件不落地标上了价钱。」",
  "agent-exposed": "「谁招的这个废物？本殿下要看招聘记录。」",
  "report-agent": "「吃里扒外还吃出职业成就来了？」",
  "deceive-both": "「噗嗤，连西维人都不要你了？」",
  "apply-asylum": "「庇护申请？好呀，来本殿下这里接受永久性礼仪教育。」",
  "scib-warns-court": "「抗议文件收到了，正好缺几张垫桌脚的纸。」",
  bankrupt: "「卖了那么多秘密，怎么还是穷得这么可爱？」",
  "fake-deer": FAKE_DEER_EXPOSED_SERENA_REPLY,
} as const;

export type TownNpcIdentityRole =
  | "ordinary"
  | "royal-secret-service"
  | "scib-undercover"
  | "double-agent"
  | "wrongly-suspected"
  | "balance-designer";

export interface TownNpcIdentityMeta {
  readonly role: TownNpcIdentityRole;
  readonly label: string;
  readonly shortBadge: string;
  readonly hintBubble: string;
  readonly exposeLine: string;
}

export const TOWN_NPC_IDENTITY_META: Readonly<
  Record<TownNpcIdentityRole, TownNpcIdentityMeta>
> = {
  ordinary: {
    role: "ordinary",
    label: "真正的普通镇民",
    shortBadge: "普通镇民",
    hintBubble: "「今天就想安稳做完生意…」",
    exposeLine: "核验证件通过：确实是纯正晨雾驿镇街坊，对两国外交大战毫不知情。",
  },
  "royal-secret-service": {
    role: "royal-secret-service",
    label: "精灵王庭特勤",
    shortBadge: "王庭特勤",
    hintBubble: "「嘶…遮耳幻术维持太久好痒…」",
    exposeLine:
      "当场扯掉易容兜帽！果然是受雇替塞蕾娜盯梢的星穹王庭特勤！" +
      SERENA_INTEL_QUIPS["agent-exposed"],
  },
  "scib-undercover": {
    role: "scib-undercover",
    label: "SCIB 便衣调查员",
    shortBadge: "SCIB便衣",
    hintBubble: "「第37号街角，疑似外国魔力波动…」",
    exposeLine:
      "对方默默亮出西维反情报局黄铜徽章：「同志请小声，我正在便衣蹲守精灵耳线人。」",
  },
  "double-agent": {
    role: "double-agent",
    label: "双重间谍",
    shortBadge: "双重间谍",
    hintBubble: "「左手领王庭月俸，右手签 SCIB 津贴♪」",
    exposeLine:
      "从他怀里同时掉出西维反情报局报销单与星穹王庭秘信！此人正同时领取两国双份薪水！",
  },
  "wrongly-suspected": {
    role: "wrongly-suspected",
    label: "被错误怀疑的镇民",
    shortBadge: "尖耳冤大头",
    hintBubble: "「都说了我只是天生耳朵长得尖！！」",
    exposeLine:
      "经过 SCIB 三轮扯耳朵测绘后无罪释放——对方只是遗传性尖耳的普通面包爱好者。",
  },
  "balance-designer": {
    role: "balance-designer",
    label: "数值策划本人",
    shortBadge: "策划本人",
    hintBubble: "「把地形情报悄悄改成 999 应该没人发现…」",
    exposeLine:
      "抓个正着！你揪住了正在后台偷改情报收购价的数值策划本人，对方慌忙塞回一叠混乱报价表逃跑了！",
  },
};

export interface TownNpcIdentityAssignment {
  npcId: string;
  npcName: string;
  role: TownNpcIdentityRole;
  exposed: boolean;
}

export type BourneTownEventId =
  | "anti-illusion-sweep"
  | "royal-protest"
  | "agent-exposed"
  | "archon-misidentified"
  | "intel-leak"
  | "scib-budget-theft"
  | "princess-public-complaint"
  | "prisoner-exchange"
  | "bartender-strike"
  | "balance-designer-oops";

export interface BourneTownEventDef {
  readonly id: BourneTownEventId;
  readonly title: string;
  readonly effectSummary: string;
  readonly durationSec: number;
  readonly locksManorFrontDoor?: boolean;
  readonly blocksAleSale?: boolean;
  readonly boostsIntelBonus?: boolean;
  readonly priceSurgeTerrain?: boolean;
}

export const BOURNE_TOWN_EVENTS: readonly BourneTownEventDef[] = [
  {
    id: "anti-illusion-sweep",
    title: "SCIB 展开反幻术检查",
    effectSummary: "部分商贩暂停营业配合拉耳朵核验，街区盘查升级。",
    durationSec: 32,
  },
  {
    id: "royal-protest",
    title: "精灵王庭发表外交抗议",
    effectSummary: "王室与精灵相关情报收购价剧烈波动（±35%），塞蕾娜冷笑垫桌脚。",
    durationSec: 40,
  },
  {
    id: "agent-exposed",
    title: "外国特勤身份暴露",
    effectSummary: "街头巡逻紧张！可借机在《谍影终端》低风险举报或摸底特勤。",
    durationSec: 36,
  },
  {
    id: "archon-misidentified",
    title: "执政官遭到误认",
    effectSummary: "执政官府邸正门暂封 30 秒核查户籍（二楼彩窗与暗渠锈栅仍可潜入！）",
    durationSec: 30,
    locksManorFrontDoor: true,
  },
  {
    id: "intel-leak",
    title: "情报文件意外泄露",
    effectSummary: "全镇街坊热议晨星王室秘密，声望与信任风声四起。",
    durationSec: 38,
  },
  {
    id: "scib-budget-theft",
    title: "SCIB 特别预算被盗",
    effectSummary: "反情报局紧急悬赏破案，所有情报收购额外 +50% 奖金！",
    durationSec: 35,
    boostsIntelBonus: true,
  },
  {
    id: "princess-public-complaint",
    title: "月之王女公开投诉",
    effectSummary: "全镇广播系统被王室月镜强行接管，顶部循环滚动殿下碎碎念。",
    durationSec: 36,
  },
  {
    id: "prisoner-exchange",
    title: "两国秘密交换被扣人员",
    effectSummary: "寒铁桥口临时换囚，西维与王庭信任微幅重新洗牌。",
    durationSec: 34,
  },
  {
    id: "bartender-strike",
    title: "酒馆老板布伦罢工",
    effectSummary: "「我只是想卖点黑啤！」未来 30 秒酒馆暂停出售黑啤与麦酒壶。",
    durationSec: 30,
    blocksAleSale: true,
  },
  {
    id: "balance-designer-oops",
    title: "数值策划手滑误操作",
    effectSummary: "警报！普通《晨露庭院地形资料》临时收购价错标为 999 珠币，快卖！",
    durationSec: 28,
    priceSurgeTerrain: true,
  },
];

export interface BourneAchievementDef {
  readonly id: string;
  readonly title: string;
  readonly condition: string;
  readonly badge: string;
}

export const BOURNE_ACHIEVEMENTS: readonly BourneAchievementDef[] = [
  {
    id: "bourne-identity",
    title: "《谍影重重》",
    condition: "首次加入 SCIB 情报网络",
    badge: "🕵",
  },
  {
    id: "agent-007",
    title: "《持灯者特工007》",
    condition: "出售七份不同情报",
    badge: "🕶",
  },
  {
    id: "flexible-ethics",
    title: "《职业道德灵活》",
    condition: "同时为两个阵营提供情报",
    badge: "⚖",
  },
  {
    id: "double-dip",
    title: "《一鱼两吃》",
    condition: "同一份情报出售两次",
    badge: "🐟",
  },
  {
    id: "royal-public-enemy",
    title: "《王室公敌》",
    condition: "泄露全部王室机密",
    badge: "👑",
  },
  {
    id: "cold-war-hot",
    title: "《冷战变热了》",
    condition: "引发最高等级外交危机",
    badge: "🔥",
  },
  {
    id: "just-want-ale",
    title: "《我只是来买酒的》",
    condition: "在酒馆遭遇情报事件",
    badge: "🍺",
  },
  {
    id: "counter-counter-intel",
    title: "《反情报局需要反反情报局》",
    condition: "揭露 SCIB 内部的身份异常事件",
    badge: "🪞",
  },
  {
    id: "trade-secrets",
    title: "《商业机密》",
    condition: "通过情报交易赚取 500 珠币",
    badge: "◈",
  },
  {
    id: "world-peacemaker",
    title: "《世界和平促进者》",
    condition: "促使两国因共同调查玩家而暂时合作",
    badge: "🕊",
  },
];

export interface BournePolygraphQuestion {
  readonly id: string;
  readonly prompt: string;
  readonly options: readonly {
    readonly id: string;
    readonly label: string;
    readonly suspicionDelta: number;
    readonly reaction: string;
  }[];
}

export const BOURNE_POLYGRAPH_QUESTIONS: readonly BournePolygraphQuestion[] = [
  {
    id: "ears-check",
    prompt: "【SCIB 反幻术测谎题 #1】请用标准西维公文体证明您的双耳并非精灵尖耳：",
    options: [
      {
        id: "honest-form",
        label: "「本持灯者严正声明：双耳经铁匠尺量呈钝角，特此具结汇报。」",
        suspicionDelta: -18,
        reaction: "SCIB 记录官点头：「用词足够枯燥且包含『特此具结』，通过测谎。」",
      },
      {
        id: "slip-tongue",
        label: "「什么尖耳！连塞蕾娜都说我比普通西维傻大个好看多了！」",
        suspicionDelta: 16,
        reaction: "警铃大作：「审讯记录显示您与月之王女存在非正常私聊！怀疑度暴涨！」",
      },
      {
        id: "bribe-form",
        label: "「我耳朵尖不尖，取决于贵局这季度的情报采购预算还剩多少。」",
        suspicionDelta: 8,
        reaction: "记录官推了推眼镜：「已记录『企图贿赂反情报官（但预算真被偷过）』。」",
      },
    ],
  },
  {
    id: "oath-count",
    prompt: "【SCIB 忠诚度审计题 #2】过去十二分钟内，您一共向几个国家宣誓效忠过？",
    options: [
      {
        id: "exact-one",
        label: "「仅向西维……以及附带的发薪水窗口宣誓过一次。」",
        suspicionDelta: -14,
        reaction: "记录官：「虽然态度市侩，但符合西维北境公务员招聘预期。」",
      },
      {
        id: "both-and-sold",
        label: "「两个！而且我还把自己的两份宣誓录音打包卖给了第三方！」",
        suspicionDelta: 20,
        reaction: SCIB_BUREAUCRATIC_SIGNATURE_LINE,
      },
      {
        id: "bluff-designer",
        label: "「我不向任何国家效忠，我只效忠把地形定价成 999 的数值策划。」",
        suspicionDelta: -8,
        reaction: "记录官陷入沉默：「这句话太像内部人员了，姑且降级为内部审查。」",
      },
    ],
  },
  {
    id: "weakness-value",
    prompt: "【SCIB 价值评估题 #3】若有人只出 1 珠币收购「月之王女怕姐姐」情报，您的职业判断是？",
    options: [
      {
        id: "pass-audit",
        label: "「这是极其宝贵的心理战基石，建议归档至禁忌级绝密专柜。」",
        suspicionDelta: -16,
        reaction: "记录官肃然起敬：「看来您真的不顾性命也要为本局填满文件夹。」",
      },
      {
        id: "mock-both",
        label: "「价格太低了！我同时在写一份『王女怕叫小鹿』凑单涨价呢。」",
        suspicionDelta: 18,
        reaction: "SCIB 与月镜频道同时发出刺耳蜂鸣！「已标记高危造假嫌疑人！」",
      },
      {
        id: "keep-quiet",
        label: "「无可奉告，除非贵局先垫付被王女拎后颈的精神损失费。」",
        suspicionDelta: -6,
        reaction: "记录官默默在表格『真实受害者』一栏打了勾。",
      },
    ],
  },
];

export interface DelayedFalloutItem {
  id: string;
  triggerAt: number;
  kind: "fake-exposure" | "outdated-refund";
  commodityId: string;
  commodityTitle: string;
  buyer: "scib" | "court";
  refundCoins: number;
  isDeerJoke: boolean;
}

export interface BournePendingPopup {
  kind: "polygraph" | "brawl" | "coop" | "boss-intel" | "fallout";
  title: string;
  subtitle: string;
  body: string;
  serenaLine?: string;
  scibLine?: string;
  commodityId?: string;
  bossName?: string;
  questionIndex?: number;
}

export interface BourneRuntime {
  startedAtSec: number;
  lastEventRollAt: number;
  activeEvent: {
    def: BourneTownEventDef;
    startedAt: number;
    until: number;
  } | null;
  npcIdentities: TownNpcIdentityAssignment[];
  pendingFallout: DelayedFalloutItem[];
  lastSerenaQuip: string;
  lastScibQuip: string;
  lastSystemNotice: string;
  polygraphCooldownUntil: number;
  terminalOpen: boolean;
  terminalTab: "intel" | "diplomacy" | "town" | "achievements";
  forgeToggleById: Record<string, boolean>;
  pendingPopup: BournePendingPopup | null;
  newlyUnlockedAchievements: BourneAchievementDef[];
  achievementToastUntil: number;
  tavernBrawlTriggeredThisVisit: boolean;
  brawlBubbleUntil: number;
  brawlText: string;
  coopShown: boolean;
}

export function createBourneRuntime(): BourneRuntime {
  return {
    startedAtSec: 0,
    lastEventRollAt: -999,
    activeEvent: null,
    npcIdentities: rollTownNpcIdentities(() => 0.37),
    pendingFallout: [],
    lastSerenaQuip: SERENA_INTEL_QUIPS["scib-founded"],
    lastScibQuip:
      "SCIB 档案部：「请规范填写线人报销三联单，严禁同一份密件一鱼两吃。」",
    lastSystemNotice: "西维反情报局 (SCIB) 地下办事处已于执政官府邸地下室正式挂牌。",
    polygraphCooldownUntil: -999,
    terminalOpen: false,
    terminalTab: "intel",
    forgeToggleById: {},
    pendingPopup: null,
    newlyUnlockedAchievements: [],
    achievementToastUntil: -999,
    tavernBrawlTriggeredThisVisit: false,
    brawlBubbleUntil: -999,
    brawlText: "",
    coopShown: false,
  };
}

export function computeSerenaDispleasure(save: Save): number {
  const c = save.chaos;
  if (!c) return 0;
  const fromAnger = c.serenaApologized ? 0 : (c.serenaAnger ?? 0) * 14;
  const raw = Math.max(c.serenaDispleasure ?? 0, fromAnger);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function bumpSerenaDispleasure(save: Save, delta: number): number {
  const c = ensureChaosSave(save);
  const next = Math.max(0, Math.min(100, computeSerenaDispleasure(save) + delta));
  c.serenaDispleasure = next;
  if (delta > 0) {
    c.serenaApologized = false;
    c.serenaAnger = Math.max(
      (c.serenaAnger ?? 0) + Math.max(1, Math.round(delta / 14)),
      Math.ceil(next / 16),
    );
  }
  return next;
}

export function computeTripleTroubleSnapshot(
  save: Save,
  wantedLevel: number,
  scibRuntime?: BourneRuntime | null,
): {
  wantedLevel: number;
  serenaDispleasure: number;
  serenaMood: SerenaMoodSnapshot;
  scibSuspicion: number;
  scibTierLabel: string;
  scibFrozen: boolean;
  diplomacy: DiplomacyStatus;
  diplomacyLabel: string;
  diplomacyReason: string;
} {
  const c = ensureChaosSave(save);
  const suspicion = Math.max(0, Math.min(100, Math.round(c.scibSuspicion ?? 0)));
  const displeasure = computeSerenaDispleasure(save);
  const mood = computeSerenaMood(save);
  const scibFrozen = c.scibAccountFrozen === true || suspicion >= 85;
  const scibTierLabel = scibFrozen
    ? "账户冻结 · 传票在途"
    : suspicion >= 60
      ? "反幻术突击审查"
      : suspicion >= 30
        ? "重点关注 · 扣20%押金"
        : "正常核销";

  const bothExposed =
    (c.intelFakeExposedScib ?? 0) > 0 && (c.intelFakeExposedCourt ?? 0) > 0;
  let diplomacy: DiplomacyStatus = c.diplomacyState ?? "cold-war";
  if (bothExposed) {
    diplomacy = "anti-fraud-coop";
    c.diplomacyState = "anti-fraud-coop";
  } else if (
    wantedLevel >= 4 ||
    suspicion >= 85 ||
    displeasure >= 80
  ) {
    diplomacy = "crisis";
  } else if (c.scibJoined || (c.intelSoldToScib?.length ?? 0) > 0) {
    diplomacy = "protest";
  }
  if (scibRuntime?.coopShown && bothExposed) {
    diplomacy = "anti-fraud-coop";
  }

  const diplomacyMeta: Record<
    DiplomacyStatus,
    { label: string; reason: string }
  > = {
    "cold-war": {
      label: "冷战相互敌视",
      reason: "西维盘查与精灵暗哨日常互相挑刺。",
    },
    protest: {
      label: "外交抗议升级",
      reason: "塞蕾娜认为 SCIB 严重妨碍了本殿下开展私人娱乐活动。",
    },
    crisis: {
      label: "高度外交危机",
      reason: "两国情报线与武装追兵同时把你钉在头号档案板上！",
    },
    "anti-fraud-coop": {
      label: "临时双边反欺诈合作",
      reason: "两国外交关系奇迹般改善——原因：共同讨厌玩家。",
    },
  };

  return {
    wantedLevel: Math.max(0, Math.min(5, wantedLevel)),
    serenaDispleasure: displeasure,
    serenaMood: mood,
    scibSuspicion: suspicion,
    scibTierLabel,
    scibFrozen,
    diplomacy,
    diplomacyLabel: diplomacyMeta[diplomacy].label,
    diplomacyReason: diplomacyMeta[diplomacy].reason,
  };
}

export function isIntelCommodityUnlocked(
  save: Save,
  id: string,
  wantedLevel = 0,
): boolean {
  const bestiary = save.bestiary ?? {};
  const anyCreature = Object.entries(bestiary).some(
    ([k, n]) => !k.startsWith("boss:") && !k.startsWith("elite:") && n > 0,
  );
  const anyElite = Object.entries(bestiary).some(
    ([k, n]) => k.startsWith("elite:") && n > 0,
  );
  switch (id) {
    case "garden-terrain":
    case "serena-fears-sister":
      return true;
    case "rift-bestiary":
      return anyCreature || save.clearedBosses.length > 0;
    case "guardian-patterns":
      return (
        save.clearedBosses.includes("dew-crown") ||
        save.clearedBosses.includes("twin") ||
        save.clearedBosses.includes("mirror") ||
        (bestiary["boss:dew-crown"] ?? 0) > 0 ||
        save.clearedBosses.length > 0
      );
    case "end-warden-report":
      return (
        save.clearedBosses.includes("final") ||
        (bestiary["boss:final"] ?? 0) > 0 ||
        save.clearedBosses.length >= 2
      );
    case "morga-combat-data":
      return (
        save.outlandSeal === true ||
        save.outlandGateUnlocked === true ||
        (bestiary["boss:morga"] ?? 0) > 0
      );
    case "abyss-witch-shield":
      return (
        (bestiary["witch"] ?? 0) > 0 ||
        (bestiary["elite:abyss-witch"] ?? 0) > 0 ||
        anyElite
      );
    case "assassin-30-slashes":
      return (
        !!save.town?.westAssassinDefeated ||
        (save.town?.westAssassinEncounters ?? 0) > 0
      );
    case "elven-legion-synergy":
      return (
        wantedLevel >= 4 ||
        (save.chaos?.secretServiceKills ?? 0) > 0 ||
        anyElite
      );
    case "elenoa-restricted-cast":
      return (
        save.clearedBosses.includes("final") ||
        (bestiary["boss:princess"] ?? 0) > 0 ||
        (bestiary["princess"] ?? 0) > 0
      );
    case "serena-avatar-ability":
      return (
        save.moonDeerMet === true ||
        (save.chaos?.serenaEtiquetteCount ?? 0) > 0 ||
        !!save.chaos?.serenaLawEnacted
      );
    case "moon-mirror-optics":
      return (
        save.moonMirror === true ||
        (save.town?.intelItems?.length ?? 0) > 0
      );
    default:
      return false;
  }
}

export function resolveIntelCommodityForBoss(bossId: string): string {
  switch (bossId) {
    case "dew-crown":
    case "twin":
    case "mirror":
      return "guardian-patterns";
    case "final":
      return "end-warden-report";
    case "morga":
      return "morga-combat-data";
    case "witch":
      return "abyss-witch-shield";
    case "princess":
      return "elenoa-restricted-cast";
    case "assassin":
      return "assassin-30-slashes";
    default:
      return "guardian-patterns";
  }
}

export function computeNaturalIntelQuality(
  save: Save,
  commodityId: string,
  runtime?: BourneRuntime | null,
): IntelQuality {
  const c = save.chaos;
  const soldScib = c?.intelSoldToScib?.includes(commodityId) ?? false;
  const soldCourt = c?.intelSoldToCourt?.includes(commodityId) ?? false;
  if (soldScib && soldCourt) {
    return "outdated";
  }
  const hasHighGrade = Object.values(save.bestGrades ?? {}).some(
    (g) => g === "S" || g === "A",
  );
  if (
    hasHighGrade ||
    save.clearedBosses.length >= 2 ||
    (save.town?.intelItems?.length ?? 0) >= 2
  ) {
    return "complete";
  }
  if (
    commodityId === "garden-terrain" ||
    commodityId === "serena-fears-sister"
  ) {
    if (runtime?.activeEvent?.def.id === "intel-leak") return "outdated";
    return save.clearedBosses.length > 0 ? "complete" : "unverified";
  }
  if (save.clearedBosses.length >= 1 || save.outlandSeal) {
    return "credible";
  }
  return "unverified";
}

export function effectiveIntelPrice(
  commodity: BourneIntelCommodity,
  quality: IntelQuality,
  save: Save,
  runtime?: BourneRuntime | null,
): {
  baseAfterEvent: number;
  grossPayout: number;
  depositDeducted: number;
  netPayout: number;
  note: string;
} {
  let base = commodity.basePrice;
  const activeEv = runtime?.activeEvent?.def.id ?? null;
  let note = INTEL_QUALITY_META[quality].label;

  if (activeEv === "balance-designer-oops" && commodity.id === "garden-terrain") {
    base = 999;
    note = "数值策划误操作 · 限时999珠币！";
  } else if (activeEv === "royal-protest" && (commodity.royalSecret || commodity.eliteOrLegions)) {
    base = Math.max(1, Math.round(base * 1.35));
    note += " · 王庭抗议溢价+35%";
  } else if (activeEv === "scib-budget-theft") {
    base = Math.max(1, Math.round(base * 1.5));
    note += " · 预算被盗急赏+50%";
  }

  const meta = INTEL_QUALITY_META[quality];
  const repMult =
    townChaosRepTier(save.town?.reputation ?? 0) === "honored" ? 1.1 : 1.0;
  const edgeMult = getEdgeTransitConfig()?.intelPriceMult ?? 1;
  const worldBonusMult =
    1 + (getActiveWorldHeadlineBonus()?.intelBonusPct ?? 0) / 100;
  if (worldBonusMult > 1) {
    note += ` · 全服局势+${Math.round((worldBonusMult - 1) * 100)}%`;
  }
  const grossPayout = Math.max(
    1,
    Math.round(base * meta.multiplier * repMult * edgeMult * worldBonusMult) +
      meta.bonus,
  );
  const suspicion = save.chaos?.scibSuspicion ?? 0;
  const depositDeducted =
    suspicion >= 30 && quality !== "fake"
      ? Math.floor(grossPayout * 0.2)
      : suspicion >= 30
        ? Math.floor(grossPayout * 0.2)
        : 0;
  const netPayout = Math.max(1, grossPayout - depositDeducted);
  return {
    baseAfterEvent: base,
    grossPayout,
    depositDeducted,
    netPayout,
    note,
  };
}

export function joinScibNetwork(
  save: Save,
  runtime?: BourneRuntime | null,
): {
  firstTime: boolean;
  serenaLine: string;
  scibLine: string;
  unlocked: BourneAchievementDef[];
} {
  const c = ensureChaosSave(save);
  const firstTime = !c.scibJoined;
  c.scibJoined = true;
  if (firstTime) {
    c.scibTrust = Math.min(100, (c.scibTrust ?? 25) + 10);
    bumpSerenaDispleasure(save, 10);
  }
  const serenaLine = firstTime
    ? SERENA_INTEL_QUIPS["scib-founded"]
    : SERENA_INTEL_QUIPS["join-scib"];
  const scibLine =
    "SCIB 反情报官 · 康拉德：「欢迎加入西维反情报局线人名录。每份情报请附耳廓自证签字。」";
  if (runtime) {
    runtime.lastSerenaQuip = serenaLine;
    runtime.lastScibQuip = scibLine;
    runtime.lastSystemNotice = firstTime
      ? "🎉 已正式接入 SCIB 西维反情报局！塞蕾娜发表强烈外交谴责！"
      : "已开启《谍影终端》。";
  }
  const unlocked = evaluateBourneAchievements(save, runtime);
  return { firstTime, serenaLine, scibLine, unlocked };
}

export interface SellIntelOutcome {
  ok: boolean;
  reason?: string;
  commodityId: string;
  quality: IntelQuality;
  target: IntelBuyerTarget;
  earnedCoins: number;
  depositHeld: number;
  serenaLine: string;
  scibLine: string;
  unlocked: BourneAchievementDef[];
  triggeredCoop: boolean;
  triggeredBankruptQuip: boolean;
}

export function sellBourneIntel(
  save: Save,
  runtime: BourneRuntime,
  commodityId: string,
  target: IntelBuyerTarget,
  opts: { forge?: boolean; nowSec?: number; rng?: () => number; wantedLevel?: number } = {},
): SellIntelOutcome {
  const def = BOURNE_INTEL_CATALOG.find((x) => x.id === commodityId);
  if (!def) {
    return {
      ok: false,
      reason: "未找到该情报编号。",
      commodityId,
      quality: "unverified",
      target,
      earnedCoins: 0,
      depositHeld: 0,
      serenaLine: "",
      scibLine: "",
      unlocked: [],
      triggeredCoop: false,
      triggeredBankruptQuip: false,
    };
  }

  const c = ensureChaosSave(save);
  const nowSec = opts.nowSec ?? runtime.startedAtSec;
  const rng = opts.rng ?? Math.random;
  const forge = opts.forge === true;
  const unlockedByProgress = isIntelCommodityUnlocked(
    save,
    commodityId,
    opts.wantedLevel ?? 0,
  );

  if (!forge && !unlockedByProgress) {
    return {
      ok: false,
      reason: "尚未取得该一手情报——请先完成对应战斗/探索，或直接勾选「瞎编造假」！",
      commodityId,
      quality: "unverified",
      target,
      earnedCoins: 0,
      depositHeld: 0,
      serenaLine: "",
      scibLine: "",
      unlocked: [],
      triggeredCoop: false,
      triggeredBankruptQuip: false,
    };
  }

  const frozen = c.scibAccountFrozen === true || (c.scibSuspicion ?? 0) >= 85;
  if (frozen && (target === "scib" || target === "both")) {
    return {
      ok: false,
      reason:
        "SCIB 账户已冻结（嫌疑度 ≥ 85）！请先在「双边外交」页提交检讨书、举报精灵特勤，或向王庭申请政治庇护！",
      commodityId,
      quality: "unverified",
      target,
      earnedCoins: 0,
      depositHeld: 0,
      serenaLine: "",
      scibLine: "SCIB 传票警告：「您已被暂停现结权限，请配合反诈核查。」",
      unlocked: [],
      triggeredCoop: false,
      triggeredBankruptQuip: false,
    };
  }

  const quality: IntelQuality = forge
    ? "fake"
    : computeNaturalIntelQuality(save, commodityId, runtime);
  const priceInfo = effectiveIntelPrice(def, quality, save, runtime);
  const soldScibList = (c.intelSoldToScib ??= []);
  const soldCourtList = (c.intelSoldToCourt ??= []);

  let payout = priceInfo.netPayout;
  let held = priceInfo.depositDeducted;
  if (target === "both") {
    payout = priceInfo.netPayout * 2;
    held = priceInfo.depositDeducted * 2;
  }

  if (target === "scib" || target === "both") {
    if (!soldScibList.includes(commodityId)) soldScibList.push(commodityId);
    c.scibTrust = Math.min(100, (c.scibTrust ?? 25) + (forge ? 4 : 8));
  }
  if (target === "court" || target === "both") {
    if (!soldCourtList.includes(commodityId)) soldCourtList.push(commodityId);
    c.courtTrust = Math.min(100, (c.courtTrust ?? 35) + (forge ? 3 : 7));
  }

  if (held > 0) {
    c.scibDepositHeld = (c.scibDepositHeld ?? 0) + held;
  }

  chaosGrantBeadCoins(save, payout);
  c.intelRevenue = (c.intelRevenue ?? 0) + payout;
  c.scibJoined = true;

  let serenaLine: string = SERENA_INTEL_QUIPS["sell-boss"];
  let scibLine: string =
    "SCIB 财务处：「稿费已核发；如涉事档案含捏造成分，本局保留三十天内发函倒扣权利。」";

  if (def.isForbidden) {
    bumpSerenaDispleasure(save, 35);
    c.serenaGrudge = true;
    c.serenaTraitorBetrayal = true;
    serenaLine =
      "「小东西……区区 1 珠币你也要把本殿下躲艾蕾诺亚姐姐的黑历史卖出去？！你给我等着被倒拎！」";
  } else if (def.royalSecret && (target === "scib" || target === "both")) {
    bumpSerenaDispleasure(save, 22);
    serenaLine = SERENA_INTEL_QUIPS["sell-royal-secret"];
  } else if (target === "both") {
    bumpSerenaDispleasure(save, 14);
    c.scibSuspicion = Math.min(100, (c.scibSuspicion ?? 0) + 15);
    serenaLine =
      "「一鱼两吃？连同一份废纸也能双向收割，不愧是本殿下看中的掉钱眼里小东西。」";
    scibLine =
      "SCIB 审计处：「监控显示贵方将同一批材料抄送给了星穹王庭，怀疑度 +15。」";
  } else if (target === "court") {
    bumpSerenaDispleasure(save, -5);
    serenaLine =
      "「算你这小东西还算识相，先把西维那头的动静递给本殿下过目。」";
  }

  if (quality === "fake") {
    c.intelFakeSubmitted = (c.intelFakeSubmitted ?? 0) + 1;
    c.scibSuspicion = Math.min(100, (c.scibSuspicion ?? 0) + 12);
    if (target === "scib" || target === "both") {
      runtime.pendingFallout.push({
        id: `fake-scib-${nowSec}-${Math.round(rng() * 1000)}`,
        triggerAt: nowSec + 15 + rng() * 18,
        kind: "fake-exposure",
        commodityId,
        commodityTitle: def.title,
        buyer: "scib",
        refundCoins: 0,
        isDeerJoke: commodityId === "serena-fears-sister",
      });
    }
    if (target === "court" || target === "both") {
      runtime.pendingFallout.push({
        id: `fake-court-${nowSec}-${Math.round(rng() * 1000)}`,
        triggerAt: nowSec + 18 + rng() * 17,
        kind: "fake-exposure",
        commodityId,
        commodityTitle: def.title,
        buyer: "court",
        refundCoins: 0,
        isDeerJoke: commodityId === "serena-fears-sister",
      });
    }
    scibLine = def.fakeReactionScib;
  } else if (quality === "outdated") {
    scibLine =
      "SCIB 档案部：「该份情报似乎略有过时——姑且先予结账，若复核贬值将发函退赃。」";
    if (rng() < 0.65 && (target === "scib" || target === "both")) {
      runtime.pendingFallout.push({
        id: `outdated-${nowSec}-${Math.round(rng() * 1000)}`,
        triggerAt: nowSec + 16 + rng() * 16,
        kind: "outdated-refund",
        commodityId,
        commodityTitle: def.title,
        buyer: "scib",
        refundCoins: Math.max(1, Math.ceil(payout * 0.4)),
        isDeerJoke: false,
      });
    }
  }

  const triggeredBankruptQuip = (save.beadCoins ?? 0) <= 5;
  if (triggeredBankruptQuip && !def.isForbidden) {
    serenaLine = SERENA_INTEL_QUIPS.bankrupt;
  }

  const triggeredCoop = checkAndTriggerCoop(save, runtime);
  runtime.lastSerenaQuip = serenaLine;
  runtime.lastScibQuip = scibLine;
  runtime.lastSystemNotice = `交易完成：${def.title}（${INTEL_QUALITY_META[quality].label}）→ +${payout} 珠币${held > 0 ? `（SCIB 暂扣押金 ${held} 珠币）` : ""}`;

  const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
  return {
    ok: true,
    commodityId,
    quality,
    target,
    earnedCoins: payout,
    depositHeld: held,
    serenaLine,
    scibLine,
    unlocked,
    triggeredCoop,
    triggeredBankruptQuip,
  };
}

export function forceResolveFallout(
  save: Save,
  runtime: BourneRuntime,
  item: DelayedFalloutItem,
  nowSec = 0,
): {
  headline: string;
  detail: string;
  triggeredCoop: boolean;
  unlocked: BourneAchievementDef[];
} {
  const c = ensureChaosSave(save);
  if (item.kind === "fake-exposure") {
    if (item.buyer === "scib") {
      c.intelFakeExposedScib = (c.intelFakeExposedScib ?? 0) + 1;
      c.scibSuspicion = Math.min(100, (c.scibSuspicion ?? 0) + 22);
      c.scibTrust = Math.max(0, (c.scibTrust ?? 25) - 18);
    } else {
      c.intelFakeExposedCourt = (c.intelFakeExposedCourt ?? 0) + 1;
      c.courtTrust = Math.max(0, (c.courtTrust ?? 35) - 22);
      bumpSerenaDispleasure(save, 20);
    }
    const serenaLine = item.isDeerJoke
      ? FAKE_DEER_EXPOSED_SERENA_REPLY
      : SERENA_INTEL_QUIPS["deceive-both"];
    const scibLine = `SCIB 退回公函：「经核查，《${item.commodityTitle}》全篇系凭空捏造，怀疑度大幅飙升！」`;
    runtime.lastSerenaQuip = serenaLine;
    runtime.lastScibQuip = scibLine;
    const triggeredCoop = checkAndTriggerCoop(save, runtime);
    const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
    return {
      headline: `⚠ 造假情报暴雷！（${item.buyer === "scib" ? "SCIB" : "精灵王庭"}）`,
      detail: `${item.buyer === "court" || item.isDeerJoke ? serenaLine : scibLine}`,
      triggeredCoop,
      unlocked,
    };
  }

  // outdated refund letter
  const currentCoins = Math.max(0, save.beadCoins ?? 0);
  const deducted = Math.min(currentCoins, item.refundCoins);
  save.beadCoins = currentCoins - deducted;
  c.scibSuspicion = Math.min(100, (c.scibSuspicion ?? 0) + 8);
  const msg = `SCIB 会计科发来退款催缴函：由于《${item.commodityTitle}》已过时，系统自动划扣违约金 ${deducted} 珠币。`;
  runtime.lastScibQuip = msg;
  if ((save.beadCoins ?? 0) <= 5) {
    runtime.lastSerenaQuip = SERENA_INTEL_QUIPS.bankrupt;
  }
  const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
  return {
    headline: "📩 SCIB 过时情报退款通知",
    detail: msg,
    triggeredCoop: false,
    unlocked,
  };
}

function checkAndTriggerCoop(save: Save, runtime: BourneRuntime): boolean {
  const c = ensureChaosSave(save);
  const bothDeceived =
    (c.intelFakeExposedScib ?? 0) > 0 && (c.intelFakeExposedCourt ?? 0) > 0;
  if (!bothDeceived) return false;
  c.diplomacyState = "anti-fraud-coop";
  if (!runtime.coopShown) {
    runtime.coopShown = true;
    runtime.lastSerenaQuip = BILATERAL_COOP_LINES.serena;
    runtime.lastScibQuip = BILATERAL_COOP_LINES.scibDirector;
    runtime.lastSystemNotice = BILATERAL_COOP_LINES.system;
    runtime.pendingPopup = {
      kind: "coop",
      title: "外交奇迹 · 【临时双边反欺诈合作】",
      subtitle: BILATERAL_COOP_LINES.system,
      body: "西维反情报局与星穹精灵王庭正式暂停嘴炮互殴，并成立专案组联手审查同一个满嘴跑火车的持灯者。",
      serenaLine: BILATERAL_COOP_LINES.serena,
      scibLine: BILATERAL_COOP_LINES.scibDirector,
    };
    return true;
  }
  return false;
}

export function answerPolygraphQuestion(
  save: Save,
  runtime: BourneRuntime,
  questionIndex: number,
  optionId: string,
  nowSec = 0,
): {
  suspicionDelta: number;
  reaction: string;
  unlocked: BourneAchievementDef[];
} {
  const c = ensureChaosSave(save);
  const q =
    BOURNE_POLYGRAPH_QUESTIONS[
      Math.max(0, Math.min(BOURNE_POLYGRAPH_QUESTIONS.length - 1, questionIndex))
    ]!;
  const opt = q.options.find((o) => o.id === optionId) ?? q.options[0]!;
  c.scibSuspicion = Math.max(
    0,
    Math.min(100, (c.scibSuspicion ?? 0) + opt.suspicionDelta),
  );
  if (c.scibSuspicion >= 85) c.scibAccountFrozen = true;
  if (optionId === "slip-tongue") bumpSerenaDispleasure(save, 12);
  runtime.lastScibQuip = opt.reaction;
  runtime.lastSystemNotice = opt.reaction;
  runtime.polygraphCooldownUntil = nowSec + 45;
  if (runtime.pendingPopup?.kind === "polygraph") {
    runtime.pendingPopup = null;
  }
  const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
  return {
    suspicionDelta: opt.suspicionDelta,
    reaction: opt.reaction,
    unlocked,
  };
}

export function resolveScibFreezeAction(
  save: Save,
  runtime: BourneRuntime,
  action: "apology" | "report-agent" | "asylum",
  nowSec = 0,
): {
  outcome: string;
  triggerRoyalEtiquette: boolean;
  unlocked: BourneAchievementDef[];
} {
  const c = ensureChaosSave(save);
  if (action === "apology") {
    const fine = Math.min(save.beadCoins ?? 0, 15);
    save.beadCoins = Math.max(0, (save.beadCoins ?? 0) - fine);
    c.scibSuspicion = 40;
    c.scibAccountFrozen = false;
    c.scibTrust = Math.min(100, (c.scibTrust ?? 25) + 8);
    const outcome = `已向 SCIB 递交三千字《诚恳反欺诈检讨书》并退缴 ${fine} 珠币，嫌疑度降至 40，账户恢复解冻。`;
    runtime.lastScibQuip =
      "SCIB 档案部：「检讨书字迹过于敷衍，但珠币很真诚，暂予解冻。」";
    runtime.lastSystemNotice = outcome;
    const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
    return { outcome, triggerRoyalEtiquette: false, unlocked };
  }

  if (action === "report-agent") {
    c.scibSuspicion = Math.max(15, (c.scibSuspicion ?? 0) - 35);
    c.scibAccountFrozen = false;
    c.scibTrust = Math.min(100, (c.scibTrust ?? 25) + 18);
    c.courtTrust = Math.max(0, (c.courtTrust ?? 35) - 20);
    c.secretServiceReported = (c.secretServiceReported ?? 0) + 1;
    bumpSerenaDispleasure(save, 25);
    c.serenaGrudge = true;
    c.serenaTraitorBetrayal = true;
    const serenaLine = SERENA_INTEL_QUIPS["report-agent"];
    runtime.lastSerenaQuip = serenaLine;
    runtime.lastScibQuip =
      "SCIB 行动科：「多谢指认！王庭那名伪装特勤已被我们戴上特大号隔离耳罩带走！」";
    const outcome = `反向举报精灵特勤立功！SCIB 账户立刻解冻，但塞蕾娜怒斥：${serenaLine}`;
    runtime.lastSystemNotice = outcome;
    const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
    return { outcome, triggerRoyalEtiquette: false, unlocked };
  }

  // Asylum application -> Serena pulls hero directly into v1.1 permanent etiquette!
  c.scibSuspicion = Math.min(100, (c.scibSuspicion ?? 0) + 10);
  c.courtTrust = Math.min(100, (c.courtTrust ?? 35) + 5);
  bumpSerenaDispleasure(save, 18);
  const serenaLine = SERENA_INTEL_QUIPS["apply-asylum"];
  runtime.lastSerenaQuip = serenaLine;
  runtime.lastScibQuip =
    "SCIB 局长：「持灯者公然叛逃至月之王庭申请庇护？全体记入最高外交档案！」";
  runtime.terminalOpen = false;
  runtime.lastSystemNotice = serenaLine;
  const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
  return { outcome: serenaLine, triggerRoyalEtiquette: true, unlocked };
}

export function rollTownNpcIdentities(
  rng: () => number = Math.random,
): TownNpcIdentityAssignment[] {
  const candidates = TOWN_NPC_PLACEMENTS.filter((n) => n.id !== "scib-officer");
  const roles: TownNpcIdentityAssignment[] = candidates.map((n) => ({
    npcId: n.id,
    npcName: n.name,
    role: "ordinary" as TownNpcIdentityRole,
    exposed: false,
  }));

  // Shuffle indices deterministically using provided rng
  const indices = roles.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.max(0, Math.min(0.9999, rng())) * (i + 1));
    [indices[i], indices[j]] = [indices[j]!, indices[i]!];
  }

  const guaranteed: TownNpcIdentityRole[] = [
    "royal-secret-service",
    "scib-undercover",
    "double-agent",
    "wrongly-suspected",
    "balance-designer",
  ];
  for (let k = 0; k < guaranteed.length && k < indices.length; k++) {
    roles[indices[k]!]!.role = guaranteed[k]!;
  }
  // Sprinkle one more random spice role on an ordinary slot if available
  if (indices.length > guaranteed.length) {
    const pickExtra: TownNpcIdentityRole =
      rng() < 0.5 ? "royal-secret-service" : "scib-undercover";
    roles[indices[guaranteed.length]!]!.role = pickExtra;
  }

  // Prefer keeping bartender ordinary or wrongly-suspected unless tavern chaos happens via brawl
  return roles;
}

export function inspectTownNpcIdentity(
  save: Save,
  runtime: BourneRuntime,
  npcId: string,
  nowSec = 0,
): {
  role: TownNpcIdentityRole | "scib-mole";
  title: string;
  detail: string;
  coinsAwarded: number;
  unlocked: BourneAchievementDef[];
} {
  const c = ensureChaosSave(save);
  if (npcId === "scib-officer") {
    c.scibMoleExposed = true;
    c.scibJoined = true;
    c.scibTrust = Math.min(100, (c.scibTrust ?? 25) + 12);
    chaosGrantBeadCoins(save, 12);
    c.intelRevenue = (c.intelRevenue ?? 0) + 12;
    const detail =
      "你在康拉德办公桌抽屉夹层搜出一张《精灵王庭月神巡夜津贴签收表》——SCIB 反情报官本人竟也兼职王庭内鬼！「咳…反情报局确实需要反反情报局，这 12 珠币封口费请收好！」";
    runtime.lastScibQuip = detail;
    runtime.lastSystemNotice = "🕵 揭露 SCIB 内部身份异常！";
    const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
    return {
      role: "scib-mole",
      title: "揭露 SCIB 内部身份异常！",
      detail,
      coinsAwarded: 12,
      unlocked,
    };
  }

  const entry = runtime.npcIdentities.find((n) => n.npcId === npcId);
  if (!entry) {
    return {
      role: "ordinary",
      title: "核验结束",
      detail: "该居民今日不在档案轮值名录内。",
      coinsAwarded: 0,
      unlocked: [],
    };
  }
  const meta = TOWN_NPC_IDENTITY_META[entry.role];
  const firstExpose = !entry.exposed;
  entry.exposed = true;
  let coinsAwarded = 0;

  if (firstExpose) {
    if (entry.role === "royal-secret-service") {
      coinsAwarded = 10;
      chaosGrantBeadCoins(save, coinsAwarded);
      c.intelRevenue = (c.intelRevenue ?? 0) + coinsAwarded;
      c.secretServiceReported = (c.secretServiceReported ?? 0) + 1;
      c.scibSuspicion = Math.max(0, (c.scibSuspicion ?? 0) - 10);
      bumpSerenaDispleasure(save, 12);
      runtime.lastSerenaQuip = SERENA_INTEL_QUIPS["agent-exposed"];
    } else if (entry.role === "double-agent") {
      coinsAwarded = 14;
      chaosGrantBeadCoins(save, coinsAwarded);
      c.intelRevenue = (c.intelRevenue ?? 0) + coinsAwarded;
      c.scibTrust = Math.min(100, (c.scibTrust ?? 25) + 8);
    } else if (entry.role === "balance-designer") {
      coinsAwarded = 15;
      chaosGrantBeadCoins(save, coinsAwarded);
      c.intelRevenue = (c.intelRevenue ?? 0) + coinsAwarded;
      triggerSpecificTownEvent(save, runtime, "balance-designer-oops", nowSec);
    } else if (entry.role === "wrongly-suspected") {
      c.scibTrust = Math.max(0, (c.scibTrust ?? 25) - 4);
    }
  }

  runtime.lastSystemNotice = `身份核验 · ${entry.npcName}：【${meta.label}】`;
  const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
  return {
    role: entry.role,
    title: `${entry.npcName} · 真实身份：【${meta.label}】`,
    detail: meta.exposeLine,
    coinsAwarded,
    unlocked,
  };
}

export function triggerTavernIntelBrawl(
  save: Save,
  runtime: BourneRuntime,
  nowSec = 0,
): {
  triggered: boolean;
  bartenderLine: string;
  unlocked: BourneAchievementDef[];
} {
  const c = ensureChaosSave(save);
  runtime.tavernBrawlTriggeredThisVisit = true;
  c.tavernBrawlWitnessed = true;
  const bartenderLine =
    "🍺 酒馆老板 · 布伦怒拍吧台：「我只是想卖点黑啤！你们两个国家能不能滚出去解决自己的外交问题？！」";
  runtime.brawlText = bartenderLine;
  runtime.brawlBubbleUntil = nowSec + 7.5;
  runtime.lastSerenaQuip = SERENA_INTEL_QUIPS["agent-exposed"];
  runtime.lastScibQuip =
    "SCIB 便衣与精灵特勤正互相扯着假胡子和尖耳朵扭打进壁炉旁……";
  runtime.lastSystemNotice = bartenderLine;
  runtime.pendingPopup = {
    kind: "brawl",
    title: "酒馆突发 · 跨国谍战现场对线！",
    subtitle: "你只是想买杯黑啤，却亲眼目睹 SCIB 便衣当众扯掉王庭特勤的兜帽",
    body: "SCIB 便衣：「举起手来！你那双耳朵刚才抖了一下！」\n精灵特勤：「休想妨碍本特勤执行塞蕾娜殿下私人外勤！」",
    serenaLine: bartenderLine,
    scibLine: SERENA_INTEL_QUIPS["agent-exposed"],
  };
  const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
  return { triggered: true, bartenderLine, unlocked };
}

export function triggerSpecificTownEvent(
  save: Save,
  runtime: BourneRuntime,
  eventId: BourneTownEventId,
  nowSec = 0,
): BourneTownEventDef {
  const def =
    BOURNE_TOWN_EVENTS.find((e) => e.id === eventId) ?? BOURNE_TOWN_EVENTS[0]!;
  runtime.activeEvent = {
    def,
    startedAt: nowSec,
    until: nowSec + def.durationSec,
  };
  runtime.lastEventRollAt = nowSec;
  if (def.id === "prisoner-exchange") {
    const c = ensureChaosSave(save);
    c.scibTrust = Math.min(100, (c.scibTrust ?? 25) + 5);
    c.courtTrust = Math.min(100, (c.courtTrust ?? 35) + 5);
  }
  if (def.id === "princess-public-complaint") {
    runtime.lastSerenaQuip = SERENA_INTEL_QUIPS["scib-warns-court"];
  }
  runtime.lastSystemNotice = `📢 城镇情报动态【${def.title}】：${def.effectSummary}`;
  return def;
}

export function stepBourneRuntime(
  save: Save,
  runtime: BourneRuntime,
  nowSec: number,
  inTown: boolean,
  rng: () => number = Math.random,
): {
  fallouts: ReturnType<typeof forceResolveFallout>[];
  newEvent: BourneTownEventDef | null;
  unlocked: BourneAchievementDef[];
  shouldOpenPolygraph: boolean;
} {
  const c = ensureChaosSave(save);
  const fallouts: ReturnType<typeof forceResolveFallout>[] = [];
  const stillPending: DelayedFalloutItem[] = [];
  for (const item of runtime.pendingFallout) {
    if (nowSec >= item.triggerAt) {
      fallouts.push(forceResolveFallout(save, runtime, item, nowSec));
    } else {
      stillPending.push(item);
    }
  }
  runtime.pendingFallout = stillPending;

  if (runtime.activeEvent && nowSec >= runtime.activeEvent.until) {
    runtime.activeEvent = null;
  }

  let newEvent: BourneTownEventDef | null = null;
  if (
    inTown &&
    !runtime.activeEvent &&
    nowSec - runtime.lastEventRollAt >= 35
  ) {
    const idx = Math.floor(
      Math.max(0, Math.min(0.9999, rng())) * BOURNE_TOWN_EVENTS.length,
    );
    newEvent = triggerSpecificTownEvent(
      save,
      runtime,
      BOURNE_TOWN_EVENTS[idx]!.id,
      nowSec,
    );
  }

  let shouldOpenPolygraph = false;
  if (
    (c.scibSuspicion ?? 0) >= 60 &&
    (c.scibSuspicion ?? 0) < 85 &&
    !runtime.pendingPopup &&
    nowSec >= runtime.polygraphCooldownUntil
  ) {
    shouldOpenPolygraph = true;
    const qIdx = Math.floor(rng() * BOURNE_POLYGRAPH_QUESTIONS.length);
    runtime.polygraphCooldownUntil = nowSec + 50;
    runtime.pendingPopup = {
      kind: "polygraph",
      title: "SCIB 反幻术突击测谎审查",
      subtitle: `当前嫌疑度 ${c.scibSuspicion}/100（≥ 60 触发官僚抽查）`,
      body: BOURNE_POLYGRAPH_QUESTIONS[qIdx]!.prompt,
      questionIndex: qIdx,
    };
  }

  const unlocked = evaluateBourneAchievements(save, runtime, nowSec);
  return { fallouts, newEvent, unlocked, shouldOpenPolygraph };
}

export function evaluateBourneAchievements(
  save: Save,
  runtime?: BourneRuntime | null,
  nowSec = 0,
): BourneAchievementDef[] {
  const c = ensureChaosSave(save);
  const owned = (c.bourneAchievements ??= []);
  const newly: BourneAchievementDef[] = [];

  const grant = (id: string) => {
    if (owned.includes(id)) return;
    const def = BOURNE_ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    owned.push(id);
    newly.push(def);
  };

  const soldScib = c.intelSoldToScib ?? [];
  const soldCourt = c.intelSoldToCourt ?? [];
  const distinctSold = new Set([...soldScib, ...soldCourt]);

  if (c.scibJoined) grant("bourne-identity");
  if (distinctSold.size >= 7) grant("agent-007");
  if (soldScib.length > 0 && soldCourt.length > 0) grant("flexible-ethics");
  if (soldScib.some((id) => soldCourt.includes(id))) grant("double-dip");
  if (
    distinctSold.has("elenoa-restricted-cast") &&
    distinctSold.has("serena-avatar-ability") &&
    distinctSold.has("moon-mirror-optics") &&
    distinctSold.has("serena-fears-sister")
  ) {
    grant("royal-public-enemy");
  }
  const troika =
    (c.scibSuspicion ?? 0) >= 85 ||
    c.diplomacyState === "crisis" ||
    (computeSerenaDispleasure(save) >= 80 && (c.scibSuspicion ?? 0) >= 60);
  if (troika) grant("cold-war-hot");
  if (c.tavernBrawlWitnessed) grant("just-want-ale");
  if (c.scibMoleExposed) grant("counter-counter-intel");
  if ((c.intelRevenue ?? 0) >= 500) grant("trade-secrets");
  if (c.diplomacyState === "anti-fraud-coop") grant("world-peacemaker");

  if (runtime && newly.length > 0) {
    runtime.newlyUnlockedAchievements = newly;
    runtime.achievementToastUntil = nowSec + 5.5;
  }
  return newly;
}

export function bourneBehavioralDigest(): string {
  return [
    CHAOS_V12_TITLE,
    CHAOS_V12_PATCH_HEADLINE,
    SCIB_FOUNDING_SERENA_STATEMENT,
    BOURNE_INTEL_CATALOG.map((c) => `${c.id}:${c.basePrice}:${c.sensitivity}`).join(","),
    BOURNE_TOWN_EVENTS.map((e) => e.id).join(","),
    BOURNE_ACHIEVEMENTS.map((a) => a.id).join(","),
  ].join("\n");
}
