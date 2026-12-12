import type { Difficulty } from "../boss.ts";
import { computeEliteMaxHp, ELITES } from "../content/elites.ts";
import { chaosCreatureTuning, type Enemy } from "../creature.ts";
import { GROUND_Y } from "../level.ts";
import type { Save } from "../state.ts";
import { ensureChaosSave } from "./pm-madness.ts";

export type DeathCauseKind =
  | "elenora-overtier"
  | "elf-crossborder"
  | "secret-service"
  | "royal-cavalry"
  | "serena-grudge"
  | "garden-hit-team"
  | "royal-etiquette-refusal"
  | "lab-watch-debt"
  | "lab-boots-crash"
  | "lab-annihilation-core"
  | "lab-immortality-debt"
  | "lab-gravity-fault"
  | "lab-crown-auth"
  | "lab-resonance-catastrophe"
  | "lab-revive-denied"
  | "lab-combo-macro"
  | "tank-apfsds-pinned"
  | "tank-heat-vaporized"
  | "tank-ammo-cookoff"
  | "tank-elenora-antitank"
  | "tank-run-over"
  | "tank-can-opener-refusal"
  | "inq-royal-cavalry"
  | "inq-final-verdict"
  | "inq-contempt-of-court"
  | "airforce-trooper"
  | "airforce-mana-barrage"
  | "west-assassin"
  | "boss"
  | "morga"
  | "town-guard"
  | "hazard"
  | "generic";

export interface ChaosDeathScreenState {
  active: boolean;
  cause: DeathCauseKind;
  headline: string;
  mcBroadcast: string;
  collateralStats?: string;
  serenaQuip: string;
  isWhiteoutNuke: boolean;
  isLabAccident?: boolean;
  surveySubmitted?: boolean;
  surveyRating?: number;
  surveyReply?: string;
  pendingDefeatSeed: number | null;
  townAssassinReset?: boolean;
}

export const DECREE_REPEAL_BANNER = {
  stamp: "星穹王庭红头文件 · 即刻生效",
  title: "精灵王国单方面宣布：律令废除！",
  body: "《星穹敕令·封关律》已被塞蕾娜拿去垫桌脚。即日起，精灵军团与星穹王室不再遵守任何界约——小镇开启 ★4 / ★5 跨界执法，门内庭院还将随时空降精灵巡逻队！",
} as const;

const SERENA_NUKE_QUIPS: readonly string[] = [
  "塞蕾娜广播：哈哈，那本《封关律》垫本殿下桌子正好——怎么，小东西连这发超位星爆都接不住？",
  "塞蕾娜广播：早警告过你这个不长眼的小东西！姐姐认真起来连这破树冠都要掀了，乖乖去写检讨吧！",
  "塞蕾娜广播：提示一下这只傻乎乎的小东西——先学会敬畏月之王女，不然再怎么重开都是白送！",
];

const SERENA_DEATH_QUIPS: readonly string[] = [
  "塞蕾娜广播：哎呀呀，死相怎么这么难看呀小东西？需要本殿下屈尊用脚尖替你合上眼皮吗？",
  "塞蕾娜广播：就这身手还敢对本殿下摆脸色？快跪在复活点前祈祷自己别在花园踩中我的暗杀阵吧，小东西。",
  "塞蕾娜广播：啧，连这么点阵仗都扛不住的矮冬瓜……重开以后记得多行礼，免得殿下不高兴哦！",
];

export function buildMcDeathScreen(opts: {
  cause: DeathCauseKind;
  killerName?: string;
  wantedLevel?: number;
  serenaGrudgeActive?: boolean;
  pendingDefeatSeed?: number | null;
  townAssassinReset?: boolean;
  rng?: () => number;
}): ChaosDeathScreenState {
  const r = (opts.rng ?? Math.random)();
  const pick = <T>(arr: readonly T[]): T =>
    arr[Math.max(0, Math.min(arr.length - 1, Math.floor(r * arr.length)))];

  if (opts.cause === "elenora-overtier") {
    return {
      active: true,
      cause: "elenora-overtier",
      headline: "GAME OVER",
      mcBroadcast: "晨露旅者 被 晨星王女·艾蕾诺亚 用 超位魔法 炸死了",
      collateralStats:
        "本次超位魔法附带战损：晨露树冠 ×1 · 西维屋顶 ×14 · 策划的服务器 ×1",
      serenaQuip: pick(SERENA_NUKE_QUIPS),
      isWhiteoutNuke: true,
      pendingDefeatSeed: opts.pendingDefeatSeed ?? null,
    };
  }

  let mcBroadcast = "晨露旅者 在露水尽头莫名其妙地暴毙了";
  let headline = "你死了！";
  switch (opts.cause) {
    case "elf-crossborder":
      headline = `GAME OVER · ★${opts.wantedLevel ?? 4} 跨界执法`;
      mcBroadcast =
        (opts.wantedLevel ?? 4) >= 5
          ? "晨露旅者 被两支 精灵军团跨界灭口小队 当街剁成了星尘"
          : "晨露旅者 试图违抗 ★4 跨界执法，被 精灵军团执法小队 乱刀砍死了";
      break;
    case "secret-service":
      headline = "GAME OVER · 特勤暗杀";
      mcBroadcast = `你被伪装成「${opts.killerName ?? "晨雾镇居民"}」的精灵王庭特勤当街暗杀了`;
      break;
    case "royal-cavalry":
      mcBroadcast =
        "晨露旅者 被 西维讨债重骑兵 连人带马撞上了天并摔成了煎饼";
      break;
    case "serena-grudge":
      headline = "GAME OVER · 月环羞辱";
      mcBroadcast =
        "晨露旅者 在 塞蕾娜 的恶性月环定身里活活看死了，还被小声吐槽成小东西";
      break;
    case "garden-hit-team":
      headline = "GAME OVER · 外勤绝杀";
      mcBroadcast =
        "晨露旅者 踩中 精灵王庭外勤暗杀阵，被 交叉星刃 当场处决了";
      break;
    case "royal-etiquette-refusal":
      headline = "GAME OVER · 触犯第三条";
      mcBroadcast =
        "晨露旅者 拒绝向 月之王女殿下 行吻手礼并顶撞第一条，被 银月制裁光柱 蒸发了";
      break;
    case "lab-watch-debt":
      headline = "GAME OVER · 时序怀表故障";
      mcBroadcast = "持灯者未能按时偿还时间债务。";
      break;
    case "lab-boots-crash":
      headline = "GAME OVER · 高速魔导靴失控";
      mcBroadcast = "持灯者发现速度与安全并不成正比。";
      break;
    case "lab-annihilation-core":
      headline = "GAME OVER · 星穹核心爆炸";
      mcBroadcast = "持灯者成功验证了实验装置的毁灭能力。";
      break;
    case "lab-immortality-debt":
      headline = "GAME OVER · 不死灵药到期";
      mcBroadcast = "持灯者对「不死」一词产生了错误理解。";
      break;
    case "lab-gravity-fault":
      headline = "GAME OVER · 重力/空间折跃故障";
      mcBroadcast = "持灯者重新发现了重力。";
      break;
    case "lab-crown-auth":
      headline = "GAME OVER · 王权冠冕事件";
      mcBroadcast = "持灯者未能获得王室成员身份认证。";
      break;
    case "lab-resonance-catastrophe":
      headline = "GAME OVER · 宝具共振灾难";
      mcBroadcast = "持灯者为魔法工程学的发展作出了不可逆贡献。";
      break;
    case "lab-revive-denied":
      headline = "GAME OVER · 实验型复活失败";
      mcBroadcast = "持灯者的复活申请因技术原因未获批准。";
      break;
    case "lab-combo-macro":
      headline = "GAME OVER · 开源零 CD 宏反噬";
      mcBroadcast =
        "持灯者给全场敌人免费分发了零冷却连招宏，并在 0.4 秒内见证了开源社区的力量。";
      break;
    case "tank-apfsds-pinned":
      headline = "GAME OVER · 125mm APFSDS 穿甲贯体";
      mcBroadcast = "持灯者被 125mm 尾翼稳定脱壳穿甲弹钉在了墙上。";
      break;
    case "tank-heat-vaporized":
      headline = "GAME OVER · 聚能破甲射流";
      mcBroadcast = "持灯者试图用小盾牌硬接 125mm HEAT-FS 聚能射流并蒸发成灰。";
      break;
    case "tank-ammo-cookoff":
      headline = "GAME OVER · 弹药架殉爆";
      mcBroadcast = "持灯者的炮塔成功突破了第一宇宙速度，本人暂未随行。";
      break;
    case "tank-elenora-antitank":
      headline = "GAME OVER · 超位反坦克轰炸";
      mcBroadcast =
        "持灯者试图开着 50 吨主战坦克挑衅艾蕾诺亚，连人带炮塔被超位魔法轰进了大气层。";
      break;
    case "tank-run-over":
      headline = "GAME OVER · 极渊重工履带事故";
      mcBroadcast = "持灯者以肉身测试了 50 吨主战坦克的履带接地压强。";
      break;
    case "tank-can-opener-refusal":
      headline = "GAME OVER · 触犯第四条禁炮令";
      mcBroadcast =
        "持灯者在坦克炮塔被塞蕾娜徒手掀飞后依然嘴硬，被银月制裁光柱连同敞篷底盘一起蒸发。";
      break;
    case "inq-royal-cavalry":
      headline = "GAME OVER · 西维六骑送终";
      mcBroadcast =
        "持灯者被西维皇家重骑兵团六柄附魔重型骑枪当街串成了皇家烤串（备注：死亡不免除诉讼费）。";
      break;
    case "inq-final-verdict":
      headline = "GAME OVER · 上诉驳回 · 终审判决";
      mcBroadcast =
        "持灯者因上诉驳回被大审判官当庭执行终审判决（死后坦克分期、科研债与司法罚金照常计息）。";
      break;
    case "inq-contempt-of-court":
      headline = "GAME OVER · 当庭行凶法办";
      mcBroadcast =
        "持灯者在西维特别法庭内拔剑殴打大审判官，被第一庭司法结界当场执行死刑复核。";
      break;
    case "airforce-trooper":
      headline = "GAME OVER · 星露空突围剿";
      mcBroadcast =
        "持灯者被星露领浮空艇空降的空突小队前后夹击剁成了西维战报。";
      break;
    case "airforce-mana-barrage":
      headline = "GAME OVER · 舰载魔力炮洗地";
      mcBroadcast =
        "持灯者连同半条街的西维卫兵与屋顶，一起被杀红眼的星露领浮空艇魔力主炮抹平了。";
      break;
    case "west-assassin":
      mcBroadcast =
        "晨露旅者 被 雾隙无影客 用 策划加更三十连斩 切成了白雾刺身";
      break;
    case "morga":
      mcBroadcast = `晨露旅者 被 ${opts.killerName ?? "烬渊铸主·莫尔加"} 用 反转裂隙炉火 烤熟了`;
      break;
    case "boss":
      mcBroadcast = `晨露旅者 在与 ${opts.killerName ?? "守关者"} 的发疯二阶段搏杀中当场去世`;
      break;
    case "town-guard":
      mcBroadcast = `晨露旅者 在晨雾驿镇街头被 ${opts.killerName ?? "西维执勤守军"} 当场拿下`;
      break;
    case "hazard":
      mcBroadcast = "晨露旅者 一脚踩空，试图用脸接住重力加速度";
      break;
    default:
      if (opts.killerName) {
        mcBroadcast = `晨露旅者 被 ${opts.killerName} 一巴掌送回了存档点`;
      }
      break;
  }

  const isLabAccident = opts.cause.startsWith("lab-");
  const isTankCause = opts.cause.startsWith("tank-");
  const isInqCause = opts.cause.startsWith("inq-");
  const isAirforceCause = opts.cause.startsWith("airforce-");
  return {
    active: true,
    cause: opts.cause,
    headline,
    mcBroadcast,
    serenaQuip: isLabAccident
      ? "塞蕾娜通过月镜吃瓜广播：「噗嗤，小东西，本殿下今天都不用亲自动手了。」"
      : isAirforceCause
        ? opts.cause === "airforce-mana-barrage"
          ? "🛸 星露领浮空艇广播：「目标已气化，附带战损已记入西维市政维修预算！」 / 🌙 塞蕾娜：「西维这帮疯子连自己街区都敢轰？！」"
          : "🛸 星露领空突排广播：「索降清剿任务圆满完成！请求返航加鸡腿！」"
      : isInqCause
        ? "大审判官宣读判决：「死亡仅能作为量刑参考，并不能免除您的坦克贷款、科研债务与司法诉讼费用！」 / 塞蕾娜：「喂西维笨蛋，谁准你抢本殿下的小东西的？！」"
      : isTankCause
        ? opts.cause === "tank-can-opener-refusal"
          ? "塞蕾娜月镜广播：「五十吨铁壳子？爆反？主动防御？本殿下连盖带人一起给你掀了，看你下辈子还敢不敢嘴欠！」"
          : "塞蕾娜月镜广播：「嗤，什么三代半主战坦克、钢针爆反……在超位魔法和本殿下眼前不照样是一只冒黑烟的违章铁王八？」"
      : opts.cause === "garden-hit-team"
        ? "塞蕾娜传讯魔法广播：小东西，花园里的银月绊线踩着可还舒服？挣不开就乖乖当外勤组的战绩吧！"
        : opts.cause === "royal-etiquette-refusal"
          ? "塞蕾娜传讯魔法广播：第一条本殿下永远是对的，第三条如有异议参见第一条——下辈子记得把膝盖擦亮再喘气，小东西。"
          : opts.cause === "secret-service"
            ? "塞蕾娜传讯魔法广播：区区易容术就把你这小东西骗到贴脸一刀？谁叫你吃里扒外还敢挑衅本殿下！"
            : opts.serenaGrudgeActive
              ? "塞蕾娜广播：吃里扒外的小东西，把精灵的秘密抖给西维人舔靴子？定死你都是轻的！"
              : pick(SERENA_DEATH_QUIPS),
    isWhiteoutNuke: false,
    isLabAccident,
    surveySubmitted: false,
    pendingDefeatSeed: opts.pendingDefeatSeed ?? null,
    townAssassinReset: opts.townAssassinReset,
  };
}

export function shouldTriggerDecreeRepeal(
  save: Save,
  elapsedPlaySec: number,
  inTown: boolean,
  hasPrincess: boolean,
): boolean {
  if (save.chaos?.decreeRepealed) return false;
  return elapsedPlaySec >= 6.0 || inTown || hasPrincess;
}

export function markDecreeRepealed(save: Save): void {
  ensureChaosSave(save).decreeRepealed = true;
}

export const ELF_LEGION_ROLES = [
  "elf-shield",
  "elf-archer",
  "elf-chanter",
  "elf-blade",
] as const;

export type CrossBorderElfRole = (typeof ELF_LEGION_ROLES)[number];

const ROLE_CREATURE_TYPE: Record<CrossBorderElfRole, number> = {
  "elf-shield": 0,
  "elf-chanter": 1,
  "elf-archer": 2,
  "elf-blade": 4,
};

export function targetCrossBorderCount(wantedLevel: number): number {
  if (wantedLevel >= 5) return 8;
  if (wantedLevel === 4) return 4;
  return 0;
}

export function pickCrossBorderSerenaBroadcast(wantedLevel: number): string {
  if (wantedLevel >= 5) {
    return "🌙 塞蕾娜广播：封关律已被我垫桌脚！五星两小队全员跨界灭口，逃回庭院照样追杀到底！";
  }
  return "🌙 塞蕾娜广播：四星精灵执法小队出动！敢还手或逃回铁门直接升级五星两小队哦～";
}

export function createCrossBorderElfEnemy(opts: {
  role: CrossBorderElfRole;
  id: string;
  x: number;
  floorY?: number;
  difficulty: Difficulty;
  now: number;
  heroX: number;
}): Enemy {
  const type = ROLE_CREATURE_TYPE[opts.role];
  const floorY = opts.floorY ?? GROUND_Y;
  const hp = computeEliteMaxHp(
    chaosCreatureTuning({ type }).baseHp,
    opts.role,
    opts.difficulty,
    5,
  );
  return {
    x: opts.x,
    y: opts.role === "elf-chanter" ? floorY - 62 : floorY,
    home: opts.x,
    floor: floorY,
    type,
    hp,
    maxHp: hp,
    elite: opts.role,
    eliteName: ELITES[opts.role].name,
    dir: opts.heroX >= opts.x ? 1 : -1,
    bound: 0,
    warn: 0,
    cool: 0.25,
    id: opts.id,
    phase: "engage",
    phaseAt: opts.now,
    hurtAt: -999,
    diedAt: -999,
    attackDir: opts.heroX >= opts.x ? 1 : -1,
    attackHit: false,
    gait: 0,
    minX: -5400,
    maxX: 44000,
    edgeMin: -5400,
    edgeMax: 44000,
    seenAt: opts.now,
    wild: false,
    ambient: false,
    dormant: false,
    crossBorderSquad: true,
  };
}
