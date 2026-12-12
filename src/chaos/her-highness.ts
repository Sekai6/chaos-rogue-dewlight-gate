import { chaosGrantBeadCoins, type Save } from "../state.ts";
import { getEdgeTransitConfig } from "../game/edge-authority.ts";
import { ensureChaosSave } from "./pm-madness.ts";

export const CHAOS_V11_TITLE = "CHAOS v1.1 — Her Highness Is Not Amused";
export const CHAOS_V11_SUBTITLE = "《王女殿下非常不高兴》";
export const CHAOS_V11_PATCH_HEADLINE =
  "修复了玩家得罪月之王女后仍然可以正常游玩的严重漏洞。";

export const CHAOS_V11_CHANGELOG: readonly string[] = [
  "修复了玩家得罪月之王女后仍然可以正常游玩的严重漏洞。",
  "新增门内花园「外勤 Hit Team · Trap + Execute」下套收网与 0.26s 斩网弹反玩法。",
  "新增月之王女化身「物理缴械 + 视觉矮化下跪 + 吻手礼 + 轻蔑摸摸头」强制礼仪演出。",
  "正式颁布《关于持灯者必须尊重月之王女殿下的若干规定》，支持日常 H 键叩礼 / G 键主动找死。",
  "新增 6 条作死路径（「小月鹿」称呼雷区、博物志页边画猪头、踩头挥剑挑衅、拒签/撕毁法规、吃里扒外特级处刑）。",
];

export const ROYAL_RESPECT_LAW = {
  stamp: "月之王庭特颁法令 · 全境即刻生效",
  title: "《关于持灯者必须尊重月之王女殿下的若干规定》",
  articles: [
    "第一条：本殿下永远是对的。",
    "第二条：不允许任何不好的态度。",
    "第三条：如有异议，参见第一条。",
  ],
} as const;

export const ROYAL_RESPECT_LAW_ARTICLE_4 =
  "第四条：严禁躲在任何含履带或 125mm 滑膛炮之违章铁罐头内对本殿下大放厥词。";

export type SerenaMoodTier =
  | "amused"
  | "narrowed"
  | "not-amused"
  | "betrayal-exec";

export type SerenaOffenseKind =
  | "taunt-key"
  | "little-deer-slur"
  | "physical-disrespect"
  | "refused-decree"
  | "codex-doodle"
  | "betrayal-leak"
  | "skipped-salute";

export interface SerenaMoodSnapshot {
  tier: SerenaMoodTier;
  label: string;
  detail: string;
  anger: number;
  traitor: boolean;
  lawEnacted: boolean;
}

export const HERO_TAUNT_LINES: readonly string[] = [
  "「喂！那边的『小月鹿』！」",
  "「小鹿殿下，你那双小尖耳抖什么呀？」",
  "「就这还星穹王女？真是个小心眼小月鹿！」",
  "「略略略——有本事别隔着月镜哼哼呀小东西！」",
];

export function computeSerenaMood(save: Save): SerenaMoodSnapshot {
  const c = save.chaos;
  const anger = Math.max(0, Math.floor(c?.serenaAnger ?? 0));
  const traitor = !!c?.serenaTraitorBetrayal && !c?.serenaApologized;
  const lawEnacted = !!c?.serenaLawEnacted;

  if (traitor) {
    return {
      tier: "betrayal-exec",
      label: "吃里扒外 · 特级处刑",
      detail: "背主泄密！全境格杀与王女化身重点关照中",
      anger: Math.max(anger, 6),
      traitor: true,
      lawEnacted,
    };
  }
  if ((anger >= 4 || c?.serenaRudeFirstMeet || c?.serenaGrudge) && !c?.serenaApologized) {
    return {
      tier: "not-amused",
      label: "非常不高兴",
      detail: "花园外勤圈套与强制皇室礼仪已解锁",
      anger: Math.max(anger, 4),
      traitor: false,
      lawEnacted,
    };
  }
  if (anger >= 1 || c?.serenaCodexDoodled || lawEnacted) {
    return {
      tier: "narrowed",
      label: "微微眯眼",
      detail: lawEnacted
        ? "《若干规定》生效中 · 遇巡查请按 H 行礼"
        : "再嘴欠一下试试看？",
      anger: Math.max(anger, 1),
      traitor: false,
      lawEnacted,
    };
  }
  return {
    tier: "amused",
    label: "暂且微笑",
    detail: "按 G 挑衅或喊一声「小月鹿」即可体验全套制裁",
    anger: 0,
    traitor: false,
    lawEnacted,
  };
}

const OFFENSE_ANGER: Record<SerenaOffenseKind, number> = {
  "taunt-key": 2,
  "little-deer-slur": 4,
  "physical-disrespect": 3,
  "refused-decree": 4,
  "codex-doodle": 4,
  "betrayal-leak": 5,
  "skipped-salute": 3,
};

const OFFENSE_LINES: Record<SerenaOffenseKind, string> = {
  "taunt-key":
    "🌙 塞蕾娜眯起眼：哟，小东西还敢当面做鬼脸？花园外勤已经在系鞋带了哦！",
  "little-deer-slur":
    "🌙 塞蕾娜怒极反笑：你……刚才叫本殿下什么？！「小月鹿」？！小东西你今天膝盖别想要了！",
  "physical-disrespect":
    "🌙 塞蕾娜：好大的狗胆！敢朝本殿下化身与界关挥刀踩头？立刻收兵器跪好！",
  "refused-decree":
    "🌙 塞蕾娜：好哇，区区小矮子竟敢撕本殿下的红头文件？第三条给我好好用身体记住！",
  "codex-doodle":
    "🌙 塞蕾娜掀桌：谁准你在《博物志》本殿下那页旁边画猪头还批注「小月鹿」的？！出来跪着！！",
  "betrayal-leak":
    "🌙 塞蕾娜寒声：吃里扒外的小东西，拿着精灵的情报去巴结西维人？等着被拎着后颈行特级大礼吧！",
  "skipped-salute":
    "🌙 塞蕾娜：第二条怎么写的？！见到巡查虚影连个 H 礼都不行？违反《若干规定》，抓起来！",
};

export function recordSerenaOffense(
  save: Save,
  kind: SerenaOffenseKind,
): {
  mood: SerenaMoodSnapshot;
  line: string;
  shouldTriggerEtiquette: boolean;
} {
  const c = ensureChaosSave(save);
  c.serenaApologized = false;
  const scale = Math.max(0.1, getEdgeTransitConfig()?.serenaOffenseScale ?? 1);
  c.serenaAnger = (c.serenaAnger ?? 0) + Math.round(OFFENSE_ANGER[kind] * scale);
  c.serenaLastOffense = kind;
  if (kind === "betrayal-leak") {
    c.serenaGrudge = true;
    c.serenaTraitorBetrayal = true;
  }
  if (kind === "little-deer-slur" || kind === "refused-decree") {
    c.serenaRudeFirstMeet = true;
  }
  if (kind === "codex-doodle") {
    c.serenaCodexDoodled = true;
  }
  const mood = computeSerenaMood(save);
  const shouldTriggerEtiquette =
    kind === "little-deer-slur" ||
    kind === "codex-doodle" ||
    kind === "refused-decree" ||
    kind === "skipped-salute" ||
    kind === "physical-disrespect";
  return {
    mood,
    line: OFFENSE_LINES[kind],
    shouldTriggerEtiquette,
  };
}

export function performHeroTaunt(
  save: Save,
  now: number,
  lastTauntAt: number,
  nearSensitiveTarget: boolean,
  rng: () => number = Math.random,
): {
  fired: boolean;
  bubbleText: string;
  offense: SerenaOffenseKind;
  broadcast: string;
  shouldTriggerEtiquette: boolean;
} {
  if (now - lastTauntAt < 1.2) {
    return {
      fired: false,
      bubbleText: "",
      offense: "taunt-key",
      broadcast: "",
      shouldTriggerEtiquette: false,
    };
  }
  const c = ensureChaosSave(save);
  c.serenaTauntCount = (c.serenaTauntCount ?? 0) + 1;
  const idx = Math.floor(
    Math.max(0, Math.min(0.999, rng())) * HERO_TAUNT_LINES.length,
  );
  const bubbleText = HERO_TAUNT_LINES[idx]!;
  const isSlur =
    nearSensitiveTarget || bubbleText.includes("小月鹿") || bubbleText.includes("小鹿");
  const offense: SerenaOffenseKind = isSlur ? "little-deer-slur" : "taunt-key";
  const res = recordSerenaOffense(save, offense);
  return {
    fired: true,
    bubbleText,
    offense,
    broadcast: res.line,
    shouldTriggerEtiquette: res.shouldTriggerEtiquette && nearSensitiveTarget,
  };
}

// ── 1. Garden Hit Team: Trap + Execute ────────────────────────────────────────
export type GardenTrapPhase = "idle" | "bait" | "trapped" | "escaped" | "executed";

export interface GardenTrapRuntime {
  phase: GardenTrapPhase;
  baitX: number;
  baitY: number;
  trapAt: number;
  executeAt: number;
  parryWindowStart: number;
  mashCount: number;
  mashTarget: number;
  leftAgentX: number;
  rightAgentX: number;
  nextSpawnAt: number;
  resolvedAt: number;
  line: string | null;
}

export function createGardenTrapRuntime(now = 0): GardenTrapRuntime {
  return {
    phase: "idle",
    baitX: 0,
    baitY: 0,
    trapAt: -999,
    executeAt: -999,
    parryWindowStart: -999,
    mashCount: 0,
    mashTarget: 7,
    leftAgentX: 0,
    rightAgentX: 0,
    nextSpawnAt: now + 8,
    resolvedAt: -999,
    line: null,
  };
}

export function triggerGardenTrapImmediate(
  rt: GardenTrapRuntime,
  heroX: number,
  heroY: number,
  now: number,
): void {
  rt.phase = "trapped";
  rt.baitX = heroX;
  rt.baitY = heroY;
  rt.trapAt = now;
  rt.executeAt = now + 2.05;
  rt.parryWindowStart = rt.executeAt - 0.26;
  rt.mashCount = 0;
  rt.mashTarget = 7;
  rt.leftAgentX = heroX - 112;
  rt.rightAgentX = heroX + 112;
  rt.resolvedAt = -999;
  rt.line =
    "⚡ 花园外勤组收网！「小东西踩中银月绊线阵啦！按紧 Space/Shift 挣脱，或卡末 0.26s 右键极限弹反！」";
}

export function stepGardenTrap(
  rt: GardenTrapRuntime,
  save: Save,
  now: number,
  heroX: number,
  heroY: number,
  eligibleInGarden: boolean,
  facing = 1,
): { kind: "none" | "bait-spawned" | "sprung" | "executed"; line: string | null } {
  if (!eligibleInGarden && (rt.phase === "bait" || rt.phase === "idle")) {
    if (rt.phase === "bait") rt.phase = "idle";
    return { kind: "none", line: null };
  }
  if (rt.phase === "escaped") {
    if (now >= rt.resolvedAt + 1.2) {
      rt.phase = "idle";
      rt.line = null;
    }
    return { kind: "none", line: null };
  }
  if (rt.phase === "executed") {
    return { kind: "none", line: null };
  }

  const mood = computeSerenaMood(save);
  if (rt.phase === "idle") {
    if (
      eligibleInGarden &&
      mood.tier !== "amused" &&
      now >= rt.nextSpawnAt
    ) {
      rt.phase = "bait";
      rt.baitX = Math.max(360, Math.min(5450, heroX + (facing >= 0 ? 240 : -240)));
      rt.baitY = heroY;
      rt.line = "✨ 前方草丛亮起可疑的「王女特赦大露珠」……（看起来非常像圈套）";
      return { kind: "bait-spawned", line: rt.line };
    }
    return { kind: "none", line: null };
  }

  if (rt.phase === "bait") {
    if (Math.abs(heroX - rt.baitX) <= 56 && Math.abs(heroY - rt.baitY) <= 95) {
      triggerGardenTrapImmediate(rt, heroX, heroY, now);
      return { kind: "sprung", line: rt.line };
    }
    if (Math.abs(heroX - rt.baitX) > 950) {
      rt.phase = "idle";
      rt.nextSpawnAt = now + 8;
      rt.line = null;
    }
    return { kind: "none", line: null };
  }

  // phase === "trapped"
  if (now >= rt.executeAt) {
    rt.phase = "executed";
    rt.resolvedAt = now;
    rt.nextSpawnAt = now + 18;
    rt.line =
      "⚔ 外勤 Hit Team 处决完成：「小东西，银月绊线踩得可舒坦？下辈子长点记性吧！」";
    return { kind: "executed", line: rt.line };
  }
  return { kind: "none", line: null };
}

export function mashGardenTrapEscape(
  rt: GardenTrapRuntime,
  save: Save,
  now: number,
): { escaped: boolean; coins: number; line: string | null } {
  if (rt.phase !== "trapped") {
    return { escaped: false, coins: 0, line: null };
  }
  rt.mashCount += 1;
  if (rt.mashCount >= rt.mashTarget) {
    rt.phase = "escaped";
    rt.resolvedAt = now;
    rt.nextSpawnAt = now + 26;
    chaosGrantBeadCoins(save, 8);
    rt.line =
      "💥 你硬生生扯断银月缚网、顺手摸走外勤组 +8 珠币！塞蕾娜气得跳脚：这小东西属泥鳅的吗？！";
    return { escaped: true, coins: 8, line: rt.line };
  }
  return { escaped: false, coins: 0, line: null };
}

export function tryParryGardenTrapExecute(
  rt: GardenTrapRuntime,
  save: Save,
  now: number,
): { parried: boolean; coins: number; line: string | null } {
  if (rt.phase !== "trapped") {
    return { parried: false, coins: 0, line: null };
  }
  if (now >= rt.parryWindowStart && now <= rt.executeAt) {
    rt.phase = "escaped";
    rt.resolvedAt = now;
    rt.nextSpawnAt = now + 32;
    chaosGrantBeadCoins(save, 14);
    rt.line =
      "⚡ 极限 0.26s 斩网反制！你一刀震飞两名花园外勤，顺走 +14 珠币！塞蕾娜暴怒：外勤组你们干什么吃的！！";
    return { parried: true, coins: 14, line: rt.line };
  }
  return { parried: false, coins: 0, line: null };
}

// ── 2. Moon Avatar Forced Royal Etiquette + Law Proclamation ─────────────────
export type RoyalEtiquettePhase =
  | "idle"
  | "kneel-choice"
  | "slammed"
  | "kiss-and-pat"
  | "law-proclaim"
  | "executed";

export interface RoyalEtiquetteRuntime {
  phase: RoyalEtiquettePhase;
  disarmed: boolean;
  dwarfScaleX: number;
  dwarfScaleY: number;
  heroX: number;
  heroY: number;
  avatarX: number;
  avatarY: number;
  swordX: number;
  swordY: number;
  refusals: number;
  traitorMode: boolean;
  phaseUntil: number;
  startedAt: number;
  speakerLine: string;
}

export function createRoyalEtiquetteRuntime(): RoyalEtiquetteRuntime {
  return {
    phase: "idle",
    disarmed: false,
    dwarfScaleX: 1,
    dwarfScaleY: 1,
    heroX: 0,
    heroY: 0,
    avatarX: 0,
    avatarY: 0,
    swordX: 0,
    swordY: 0,
    refusals: 0,
    traitorMode: false,
    phaseUntil: -999,
    startedAt: -999,
    speakerLine: "",
  };
}

export function startRoyalEtiquette(
  rt: RoyalEtiquetteRuntime,
  save: Save,
  heroX: number,
  heroY: number,
  now: number,
  reason = "",
  customSpeakerLine?: string,
): void {
  const traitor = !!save.chaos?.serenaTraitorBetrayal;
  rt.phase = "kneel-choice";
  rt.disarmed = true;
  rt.dwarfScaleX = 0.78;
  rt.dwarfScaleY = 0.62;
  rt.heroX = heroX;
  rt.heroY = heroY;
  rt.avatarX = heroX + 118;
  rt.avatarY = heroY - 46;
  rt.swordX = heroX - 66;
  rt.swordY = heroY;
  rt.refusals = 0;
  rt.traitorMode = traitor;
  rt.startedAt = now;
  rt.phaseUntil = -999;
  rt.speakerLine =
    customSpeakerLine ??
    (traitor
      ? `🌙 月之王女化身降临（兵器已缴械·重力压矮）：「哎呀，这不是把精灵机密全卖给西维人的吃里扒外小东西吗？怎么缩得像只矮冬瓜呀——跪好，把本殿下的手背吻干净。」${reason ? `（缘由：${reason}）` : ""}`
      : `🌙 月之王女化身降临（兵器已缴械·重力压矮）：「哼，小东西平时挺能蹦跶呀？拿那点可怜身高站在本殿下面前真寒碜——给本殿下老实跪下，行吻手礼！」${reason ? `（缘由：${reason}）` : ""}`);
}

export function startRoyalLawProclamationPreview(
  rt: RoyalEtiquetteRuntime,
  save: Save,
  heroX: number,
  heroY: number,
  now: number,
): void {
  startRoyalEtiquette(rt, save, heroX, heroY, now, "颁布新律");
  rt.phase = "law-proclaim";
  rt.speakerLine =
    "🌙 塞蕾娜展开红头法令：「小东西，以后在森林里给我把这三条刻进脑门里！」";
}

export function chooseRoyalEtiquetteAction(
  rt: RoyalEtiquetteRuntime,
  save: Save,
  action: "kiss-hand" | "refuse" | "accept-law" | "tear-law",
  now: number,
): {
  verdict: "continue" | "pat-done" | "law-accepted" | "execute-pillar";
  line: string;
} {
  const c = ensureChaosSave(save);
  if (rt.phase === "kneel-choice") {
    if (action === "kiss-hand") {
      c.serenaEtiquetteCount = (c.serenaEtiquetteCount ?? 0) + 1;
      rt.phase = "kiss-and-pat";
      rt.phaseUntil = now + 2.3;
      rt.speakerLine = rt.traitorMode
        ? "（化身拎起小东西的后颈皮晃了两下，又轻蔑地拍了拍脑门 ♪）\n🌙 塞蕾娜：「乖，吃里扒外的小叛徒就是要在鞋尖底下抖着行礼才顺眼嘛。这回先记着账，下回再舔西维人的靴子直接剁了。」"
        : "（王女化身俯下身，冰凉的月光手掌一拍一拍地轻蔑摸着小东西的脑袋 ♪）\n🌙 塞蕾娜：「哎哟喂，小东西跪下以后还挺顺手嘛～摸摸头♪ 记住，你这条小命都是本殿下高抬贵手留着的，小矮子。」";
      return { verdict: "continue", line: rt.speakerLine };
    }
    if (action === "refuse") {
      if (rt.refusals === 0) {
        rt.refusals = 1;
        rt.phase = "slammed";
        rt.phaseUntil = now + 1.35;
        rt.dwarfScaleX = 0.56;
        rt.dwarfScaleY = 0.42;
        rt.speakerLine =
          "💢（月光念力狠狠按住你的后颈往下死压！身高暴跌成 0.42x 小土豆，顺手被重重拍了两下脑门！）\n🌙 塞蕾娜：「骨头还挺硬？叫你矮你就得更矮！小东西再敢瞪眼说不，本殿下当场请你吃月华蒸发套餐！」";
        return { verdict: "continue", line: rt.speakerLine };
      }
      rt.phase = "executed";
      rt.phaseUntil = now + 0.8;
      rt.speakerLine =
        "🌙 塞蕾娜：连本殿下的手都敢拒吻还喊小月鹿？！触犯第三条——小东西，去星尘里重新学做人吧！";
      return { verdict: "execute-pillar", line: rt.speakerLine };
    }
  }

  if (rt.phase === "law-proclaim") {
    if (action === "accept-law") {
      c.serenaLawEnacted = true;
      c.serenaGrudge = false;
      c.serenaRudeFirstMeet = false;
      c.serenaAnger = Math.min(c.serenaAnger ?? 0, 1);
      rt.phase = "idle";
      rt.disarmed = false;
      rt.dwarfScaleX = 1;
      rt.dwarfScaleY = 1;
      const line =
        "📜 已屈辱签收《若干规定》：兵器发还、身高恢复！以后庭院撞见巡查虚影记得 3.5 秒内按 H 叩礼！";
      rt.speakerLine = line;
      return { verdict: "law-accepted", line };
    }
    if (action === "tear-law") {
      recordSerenaOffense(save, "refused-decree");
      c.serenaLawEnacted = true;
      rt.phase = "executed";
      rt.phaseUntil = now + 0.8;
      rt.speakerLine =
        "🔥 你当着化身把红头法律撕得粉碎！\n🌙 塞蕾娜：「撕？！你撕一个试试？！小东西今天全村给你拉清单，银月光柱·当场蒸发！」";
      return { verdict: "execute-pillar", line: rt.speakerLine };
    }
  }

  return { verdict: "continue", line: rt.speakerLine };
}

export function stepRoyalEtiquette(
  rt: RoyalEtiquetteRuntime,
  save: Save,
  now: number,
): { finished: boolean; executeNow: boolean } {
  if (rt.phase === "slammed" && now >= rt.phaseUntil) {
    rt.phase = "kneel-choice";
    rt.speakerLine =
      "🌙 塞蕾娜抱臂居高临下：「最后通牒哦，小土豆——乖乖行吻手礼，还是当场变灰？」";
    return { finished: false, executeNow: false };
  }
  if (rt.phase === "kiss-and-pat" && now >= rt.phaseUntil) {
    ensureChaosSave(save).serenaLawEnacted = true;
    rt.phase = "law-proclaim";
    rt.speakerLine =
      "📜 摸摸头礼毕！塞蕾娜刷地甩出一份《关于持灯者必须尊重月之王女殿下的若干规定》砸在你脸上！";
    return { finished: false, executeNow: false };
  }
  if (rt.phase === "executed" && now >= rt.phaseUntil) {
    rt.phase = "idle";
    rt.disarmed = false;
    rt.dwarfScaleX = 1;
    rt.dwarfScaleY = 1;
    return { finished: true, executeNow: true };
  }
  return { finished: false, executeNow: false };
}

// ── 3. Daily Standing Law Patrol Salute (H key) ───────────────────────────────
export type RoyalPatrolPhase = "idle" | "demand-salute" | "saluted";

export interface RoyalPatrolRuntime {
  phase: RoyalPatrolPhase;
  avatarX: number;
  avatarY: number;
  expiresAt: number;
  saluteUntil: number;
  nextPatrolAt: number;
  line: string | null;
}

export function createRoyalPatrolRuntime(now = 0): RoyalPatrolRuntime {
  return {
    phase: "idle",
    avatarX: 0,
    avatarY: 0,
    expiresAt: -999,
    saluteUntil: -999,
    nextPatrolAt: now + 18,
    line: null,
  };
}

export function triggerRoyalPatrolDemand(
  rt: RoyalPatrolRuntime,
  heroX: number,
  heroY: number,
  now: number,
): void {
  rt.phase = "demand-salute";
  rt.avatarX = heroX + 148;
  rt.avatarY = heroY - 42;
  rt.expiresAt = now + 3.5;
  rt.saluteUntil = -999;
  rt.line =
    "🌙 月光巡查虚影降临：《若干规定》第二条巡检！3.5 秒内按 H 叩礼（敢按 G 挑衅试下？）";
}

export function stepRoyalPatrol(
  rt: RoyalPatrolRuntime,
  save: Save,
  now: number,
  heroX: number,
  heroY: number,
  eligibleInGarden: boolean,
): { violated: boolean; line: string | null } {
  if (rt.phase === "saluted") {
    if (now >= rt.saluteUntil) {
      rt.phase = "idle";
      rt.nextPatrolAt = now + 30;
      rt.line = null;
    }
    return { violated: false, line: null };
  }

  if (rt.phase === "demand-salute") {
    rt.avatarX = heroX + 148;
    rt.avatarY = heroY - 42;
    if (now >= rt.expiresAt) {
      rt.phase = "idle";
      rt.nextPatrolAt = now + 32;
      const off = recordSerenaOffense(save, "skipped-salute");
      rt.line = off.line;
      return { violated: true, line: off.line };
    }
    return { violated: false, line: null };
  }

  if (
    save.chaos?.serenaLawEnacted &&
    eligibleInGarden &&
    now >= rt.nextPatrolAt
  ) {
    triggerRoyalPatrolDemand(rt, heroX, heroY, now);
  }
  return { violated: false, line: null };
}

export function performRoyalSalute(
  rt: RoyalPatrolRuntime,
  save: Save,
  now: number,
): { answeredPatrol: boolean; coins: number; line: string } {
  const c = ensureChaosSave(save);
  if (rt.phase === "demand-salute") {
    c.serenaSaluteCount = (c.serenaSaluteCount ?? 0) + 1;
    rt.phase = "saluted";
    rt.saluteUntil = now + 1.25;
    chaosGrantBeadCoins(save, 1);
    rt.line =
      "🌙 塞蕾娜巡查虚影满意点头，隔空拍了拍小东西脑袋：「算你懂事！摸摸头♪ 赏 1 颗珠币买糖吃！」";
    return { answeredPatrol: true, coins: 1, line: rt.line };
  }
  c.serenaSaluteCount = (c.serenaSaluteCount ?? 0) + 1;
  return {
    answeredPatrol: false,
    coins: 0,
    line: "🧎 你对着空气娴熟地练习了一次皇家屈膝礼，总觉得背后月镜里飘出一声轻蔑的笑……",
  };
}

export function herHighnessBehavioralDigest(): string {
  return [
    CHAOS_V11_TITLE,
    CHAOS_V11_PATCH_HEADLINE,
    ROYAL_RESPECT_LAW.title,
    ...ROYAL_RESPECT_LAW.articles,
    ROYAL_RESPECT_LAW_ARTICLE_4,
    HERO_TAUNT_LINES.join("|"),
  ].join("\n");
}
