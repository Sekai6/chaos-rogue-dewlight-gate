import type { Difficulty } from "../boss.ts";
import { computeEliteMaxHp } from "../content/elites.ts";
import { chaosCreatureTuning, type Enemy } from "../creature.ts";
import { chaosGrantBeadCoins, type Save } from "../state.ts";
import {
  TOWN_NPC_PLACEMENTS,
  TOWN_SECOND_Y,
  TOWN_STREET_Y,
  townBoundsForPlane,
  type TownPlane,
} from "../town/level.ts";
import { getDynamicNpcOverride } from "../town/vanguard-schedule.ts";
import { ensureChaosSave } from "./pm-madness.ts";

export type SecretServicePhase =
  | "idle"
  | "disguised"
  | "unmasking"
  | "combat"
  | "cooldown";

export interface SecretServiceNpcTarget {
  id: string;
  name: string;
  plane: TownPlane;
  x: number;
  y: number;
}

export interface SecretServiceRuntime {
  phase: SecretServicePhase;
  targetNpcId: string | null;
  targetNpcName: string | null;
  targetPlane: TownPlane | null;
  targetX: number;
  targetY: number;
  lastNpcId: string | null;
  proximitySec: number;
  whisperText: string | null;
  whisperUntil: number;
  nextWhisperAt: number;
  unmaskAt: number;
  unmaskLine: string | null;
  unmaskTrigger: "talk" | "proximity" | null;
  agentEnemyId: string | null;
  returnedNpcId: string | null;
  returnedLine: string | null;
  returnedUntil: number;
  clearedThisVisit: boolean;
  seq: number;
}

export interface SecretServiceArtOverlay {
  disguisedNpcId: string | null;
  hiddenNpcId: string | null;
  whisperText: string | null;
  unmasking: boolean;
  unmaskLine: string | null;
  returnedNpcId: string | null;
  returnedLine: string | null;
}

export type SecretServiceStepEvent =
  | {
      kind: "unmask-start";
      trigger: "talk" | "proximity";
      npcId: string;
      npcName: string;
      plane: TownPlane;
      x: number;
      y: number;
      line: string;
    }
  | {
      kind: "spawn-agent";
      agentId: string;
      npcId: string;
      npcName: string;
      plane: TownPlane;
      x: number;
      y: number;
      unmaskLine: string;
    };

export const SECRET_SERVICE_EXCLUDED_IDS: ReadonlySet<string> = new Set([
  "archer-watch",
  "scib-officer",
]);

export const SECRET_SERVICE_PROXIMITY_X = 92;
export const SECRET_SERVICE_PROXIMITY_Y = 76;
export const SECRET_SERVICE_PROXIMITY_TRIGGER_SEC = 0.55;
export const SECRET_SERVICE_OPENING_WINDUP = 0.28;
export const SECRET_SERVICE_REWARD_COINS = 18;

export const SECRET_SERVICE_ARCANE_WHISPERS: readonly string[] = [
  "「传讯咒 · 低语」……目标已入晨雾镇街区，伪装咒维持正常。",
  "「秘法传音」……收到，我此刻就像土生土长的西维街坊，绝对自然。",
  "「星纹传讯」……耳畔魔力波动再压低三成，别让持灯者起疑……",
  "「传讯咒 · 嗡鸣」……长尖耳收束法术好痒……为了塞蕾娜殿下忍住！",
  "「秘法传音」……王庭暗杀名录核对完毕，待目标靠拢即刻显形 HIT！",
];

export const SECRET_SERVICE_TALK_LINES: Readonly<Record<string, string>> = {
  "blacksmith-ulf":
    "「咳、啊……今天锻铁真快乐呀人类同胞！……『星纹传讯：糟糕嘴瓢了，直接动手！』」",
  "villager-mira":
    "「买包本地特产……风干树皮吗？『秘法传音：别问价格了，就现在，执行暗杀 HIT！』」",
  "bartender-bren":
    "「来杯纯正人类小麦……加月露汁？『传讯咒：糟，行迹败露！受死吧！』」",
  "manor-clerk":
    "「我只是普通翻卷宗的书呆子——『秘法传音：目标是本庭钦犯，摘伪装出剑！』」",
  "archon-valentin":
    "「本官最讨厌晨星魔法……才怪。『星纹传讯：王庭特勤第柒号，奉旨截杀！』」",
  "sewer-broker":
    "「嘘，要买……精灵王庭刚查封的通缉令吗？『传讯咒：不卖了，先拿你领赏！』」",
  "hero-captain":
    "「先遣重剑……好重。『秘法传音：这破西维铁剑太沉了，换我的精灵魔剑！』」",
  "hero-mage":
    "「宫廷咏唱真生涩——『传讯咒：还是星穹月弧顺手，目标就在眼前 HIT！』」",
  "hero-scout":
    "「唔，西维果酒喝不惯……『星纹传讯：目标贴脸，暗杀指令确认！』」",
  "guard-east-1":
    "「站住！人类口令是……晨露万岁？『传讯咒：算了，不装了！』」",
  "guard-east-2":
    "「这面西维铁盾重死了！『秘法传音：丢盾！拔魔剑执行贴身 HIT！』」",
  "guard-plaza":
    "「执政官府邸闲人……呃我是谁来着？『星纹传讯：暗号已确认，暗杀！』」",
};

const FALLBACK_TALK_LINE =
  "「你好……我非常热爱西维本地面包！『传讯咒：糟糕，台词背错了，立即突袭！』」";

export const SECRET_SERVICE_PROXIMITY_LINES: readonly string[] = [
  "「秘法传音：那只不敬王女的小东西已踏入刺杀距离——解除易容幻术，执行贴身 HIT！」",
  "「星纹传讯：目标矮冬瓜距离锁定！星穹王庭特勤，代塞蕾娜殿下清理门户！」",
  "「传讯咒 · 急令：就是这吃里扒外的小东西！撕破伪装，零帧先手穿身斩！」",
];

export const SECRET_SERVICE_COMBAT_LINES: readonly string[] = [
  "「传讯咒」王庭特勤汇报：这小东西居然敢拔剑反抗，已切换高阶幻影切背战法！",
  "「星纹传讯」塞蕾娜殿下在月镜里看着呢——违背第二条还敢还手？！",
  "「秘法传音」区区持灯小矮子别得意——全镇街坊和花园草丛里都是本殿下的人！",
];

export const SECRET_SERVICE_RETURN_LINES: readonly string[] = [
  "「哎哟……后脑勺怎么肿了个包？！刚才有人借星纹传音术把我塞进了酒桶里！」",
  "「咳咳……谁用精灵安眠咒迷倒了我？刚才是谁顶着我的脸站在街头？！」",
  "「见鬼了！我明明在吃黑面包，一眨眼衣服和脸都被哪个王庭刺客借去用了！」",
];

function pickFrom<T>(arr: readonly T[], rng: () => number): T {
  const r = Math.max(0, Math.min(0.999999, rng()));
  return arr[Math.floor(r * arr.length)]!;
}

export function isSecretServiceActive(save: Save): boolean {
  if (save.chaos?.serenaApologized) return false;
  return !!(
    save.chaos?.serenaGrudge ||
    save.chaos?.serenaRudeFirstMeet ||
    (save.chaos?.serenaAnger ?? 0) >= 3
  );
}

export function createSecretServiceRuntime(): SecretServiceRuntime {
  return {
    phase: "idle",
    targetNpcId: null,
    targetNpcName: null,
    targetPlane: null,
    targetX: 0,
    targetY: TOWN_STREET_Y,
    lastNpcId: null,
    proximitySec: 0,
    whisperText: null,
    whisperUntil: -999,
    nextWhisperAt: -999,
    unmaskAt: -999,
    unmaskLine: null,
    unmaskTrigger: null,
    agentEnemyId: null,
    returnedNpcId: null,
    returnedLine: null,
    returnedUntil: -999,
    clearedThisVisit: false,
    seq: 0,
  };
}

export function listSecretServiceCandidates(
  save: Save,
  excludedIds?: ReadonlySet<string>,
): SecretServiceNpcTarget[] {
  const list: SecretServiceNpcTarget[] = [];
  for (const npc of TOWN_NPC_PLACEMENTS) {
    if (SECRET_SERVICE_EXCLUDED_IDS.has(npc.id)) continue;
    if (excludedIds?.has(npc.id)) continue;
    const dyn = getDynamicNpcOverride(npc.id, save);
    list.push({
      id: npc.id,
      name: npc.name,
      plane: dyn?.plane ?? npc.plane,
      x: dyn?.x ?? npc.x,
      y: dyn?.y ?? npc.y,
    });
  }
  return list;
}

export function pickSecretServiceNpcTarget(
  save: Save,
  excludedIds?: ReadonlySet<string>,
  lastNpcId?: string | null,
  rng: () => number = Math.random,
): SecretServiceNpcTarget | null {
  const pool = listSecretServiceCandidates(save, excludedIds);
  if (pool.length === 0) return null;
  const nonRepeat =
    lastNpcId && pool.length > 1
      ? pool.filter((n) => n.id !== lastNpcId)
      : pool;
  return pickFrom(nonRepeat, rng);
}

export function armSecretServiceForTownVisit(
  rt: SecretServiceRuntime,
  save: Save,
  now: number,
  excludedIds?: ReadonlySet<string>,
  forcedNpcId?: string | null,
  rng: () => number = Math.random,
  immediateWhisper = false,
): SecretServiceNpcTarget | null {
  if (!isSecretServiceActive(save) || rt.clearedThisVisit) {
    rt.phase = "idle";
    rt.targetNpcId = null;
    rt.targetNpcName = null;
    rt.targetPlane = null;
    return null;
  }
  const allCandidates = listSecretServiceCandidates(save, excludedIds);
  const forced = forcedNpcId
    ? allCandidates.find((n) => n.id === forcedNpcId) ?? null
    : null;
  const chosen =
    forced ?? pickSecretServiceNpcTarget(save, excludedIds, rt.lastNpcId, rng);
  if (!chosen) {
    rt.phase = "idle";
    return null;
  }
  rt.phase = "disguised";
  rt.targetNpcId = chosen.id;
  rt.targetNpcName = chosen.name;
  rt.targetPlane = chosen.plane;
  rt.targetX = chosen.x;
  rt.targetY = chosen.y;
  rt.lastNpcId = chosen.id;
  rt.proximitySec = 0;
  rt.unmaskAt = -999;
  rt.unmaskLine = null;
  rt.unmaskTrigger = null;
  rt.agentEnemyId = null;
  if (immediateWhisper) {
    rt.whisperText = pickFrom(SECRET_SERVICE_ARCANE_WHISPERS, rng);
    rt.whisperUntil = now + 3.2;
    rt.nextWhisperAt = now + 4.8;
  } else {
    rt.whisperText = null;
    rt.whisperUntil = -999;
    rt.nextWhisperAt = now + 2.2 + rng() * 2.2;
  }
  return chosen;
}

export function triggerSecretServiceUnmask(
  rt: SecretServiceRuntime,
  trigger: "talk" | "proximity",
  now: number,
  rng: () => number = Math.random,
): SecretServiceStepEvent | null {
  if (
    rt.phase !== "disguised" ||
    !rt.targetNpcId ||
    !rt.targetNpcName ||
    !rt.targetPlane
  ) {
    return null;
  }
  const line =
    trigger === "talk"
      ? (SECRET_SERVICE_TALK_LINES[rt.targetNpcId] ?? FALLBACK_TALK_LINE)
      : pickFrom(SECRET_SERVICE_PROXIMITY_LINES, rng);
  rt.phase = "unmasking";
  rt.unmaskTrigger = trigger;
  rt.unmaskLine = line;
  rt.whisperText = line;
  rt.whisperUntil = now + 1.1;
  rt.unmaskAt = now + (trigger === "talk" ? 0.65 : 0.22);
  return {
    kind: "unmask-start",
    trigger,
    npcId: rt.targetNpcId,
    npcName: rt.targetNpcName,
    plane: rt.targetPlane,
    x: rt.targetX,
    y: rt.targetY,
    line,
  };
}

export function stepSecretServiceDisguise(
  rt: SecretServiceRuntime,
  dt: number,
  now: number,
  heroX: number,
  heroY: number,
  heroPlane: TownPlane,
  save: Save,
  freezeAi = false,
  rng: () => number = Math.random,
): SecretServiceStepEvent[] {
  const events: SecretServiceStepEvent[] = [];

  if (rt.returnedNpcId && now >= rt.returnedUntil) {
    rt.returnedNpcId = null;
    rt.returnedLine = null;
    rt.returnedUntil = -999;
  }

  if (!isSecretServiceActive(save)) {
    if (rt.phase === "disguised" || rt.phase === "unmasking") {
      disarmSecretServiceOnApology(rt);
    }
    return events;
  }

  if (rt.phase === "disguised" && rt.targetNpcId && rt.targetPlane) {
    const dyn = getDynamicNpcOverride(rt.targetNpcId, save);
    if (dyn) {
      rt.targetPlane = dyn.plane;
      rt.targetX = dyn.x;
      rt.targetY = dyn.y;
    }

    if (rt.whisperText && now >= rt.whisperUntil) {
      rt.whisperText = null;
    }
    if (now >= rt.nextWhisperAt) {
      rt.whisperText = pickFrom(SECRET_SERVICE_ARCANE_WHISPERS, rng);
      rt.whisperUntil = now + 2.6;
      rt.nextWhisperAt = now + 4.2 + rng() * 2.6;
    }

    const near =
      !freezeAi &&
      heroPlane === rt.targetPlane &&
      Math.abs(heroX - rt.targetX) <= SECRET_SERVICE_PROXIMITY_X &&
      Math.abs(heroY - rt.targetY) <= SECRET_SERVICE_PROXIMITY_Y;
    if (near) {
      rt.proximitySec += dt;
      if (rt.proximitySec >= SECRET_SERVICE_PROXIMITY_TRIGGER_SEC) {
        const ev = triggerSecretServiceUnmask(rt, "proximity", now, rng);
        if (ev) events.push(ev);
      }
    } else {
      rt.proximitySec = Math.max(0, rt.proximitySec - dt * 1.4);
    }
    return events;
  }

  if (
    rt.phase === "unmasking" &&
    !freezeAi &&
    now >= rt.unmaskAt &&
    rt.targetNpcId &&
    rt.targetNpcName &&
    rt.targetPlane
  ) {
    const agentId = `secret-service-${++rt.seq}-${rt.targetNpcId}`;
    rt.phase = "combat";
    rt.agentEnemyId = agentId;
    rt.whisperText = null;
    rt.whisperUntil = -999;
    events.push({
      kind: "spawn-agent",
      agentId,
      npcId: rt.targetNpcId,
      npcName: rt.targetNpcName,
      plane: rt.targetPlane,
      x: rt.targetX,
      y: rt.targetY,
      unmaskLine: rt.unmaskLine ?? FALLBACK_TALK_LINE,
    });
  }

  return events;
}

export function secretServiceBoundsForSpawn(
  plane: TownPlane,
  x: number,
  y: number,
): { minX: number; maxX: number } {
  const b = townBoundsForPlane(plane, true);
  if (plane === "exterior") {
    if (x < -4950) {
      return { minX: -5560, maxX: -5240 };
    }
    if (x > -1150) {
      return { minX: -1130, maxX: -180 };
    }
    return { minX: -4880, maxX: -1160 };
  }
  if (plane === "manor" && Math.abs(y - TOWN_SECOND_Y) <= 30) {
    return { minX: -4380, maxX: -3700 };
  }
  if (plane === "sewer" && y < 1615) {
    return { minX: -3126, maxX: -2814 };
  }
  return {
    minX: Math.max(b.minX + 36, -6500),
    maxX: b.maxX - 36,
  };
}

export function createSecretServiceAgentEnemy(opts: {
  id: string;
  npcId: string;
  npcName: string;
  x: number;
  y: number;
  plane: TownPlane;
  difficulty: Difficulty;
  now: number;
  heroX: number;
}): Enemy {
  const baseHp = computeEliteMaxHp(
    chaosCreatureTuning({ type: 4 }).baseHp,
    "elf-blade",
    opts.difficulty,
    5,
  );
  const hp = Math.max(18, Math.round(baseHp * 1.7));
  const dir: 1 | -1 = opts.heroX >= opts.x ? 1 : -1;
  const span = secretServiceBoundsForSpawn(opts.plane, opts.x, opts.y);
  const clampedX = Math.max(span.minX, Math.min(span.maxX, opts.x));
  return {
    x: clampedX,
    y: opts.y,
    home: clampedX,
    floor: opts.y,
    type: 4,
    hp,
    maxHp: hp,
    elite: "elf-blade",
    eliteName: "精灵王庭特勤 · 魔剑士",
    dir,
    bound: 0,
    warn: SECRET_SERVICE_OPENING_WINDUP,
    windupDur: SECRET_SERVICE_OPENING_WINDUP,
    cool: opts.now + 0.15,
    id: opts.id,
    phase: "windup",
    phaseAt: opts.now,
    hurtAt: -999,
    diedAt: -999,
    attackDir: dir,
    attackHit: false,
    token: true,
    gait: 0,
    minX: span.minX,
    maxX: span.maxX,
    edgeMin: span.minX,
    edgeMax: span.maxX,
    seenAt: opts.now,
    wild: false,
    ambient: false,
    dormant: false,
    elfBladeSkill: "thrust",
    elfBladeChain: 1,
    elfBladeStartX: clampedX,
    elfEnchant: "arcane",
    elfEnchantUntil: opts.now + 10,
    elfEnchantCooldown: opts.now + 9.5,
    secretServiceAgent: true,
    secretServiceNpcId: opts.npcId,
    secretServiceNpcName: opts.npcName,
    secretServicePlane: opts.plane,
    secretServiceOpeningHit: true,
    secretServiceNextBlinkAt: opts.now + 4.4,
    secretServiceQuipAt: opts.now + 3.6,
  };
}

export function resolveSecretServiceDefeated(
  rt: SecretServiceRuntime,
  now: number,
  save: Save,
  rng: () => number = Math.random,
): { coins: number; npcId: string | null; npcName: string | null; returnLine: string } {
  const npcId = rt.targetNpcId;
  const npcName = rt.targetNpcName;
  const returnLine = pickFrom(SECRET_SERVICE_RETURN_LINES, rng);
  rt.phase = "cooldown";
  rt.clearedThisVisit = true;
  rt.agentEnemyId = null;
  rt.whisperText = null;
  rt.unmaskLine = null;
  rt.returnedNpcId = npcId;
  rt.returnedLine = returnLine;
  rt.returnedUntil = now + 5.5;
  chaosGrantBeadCoins(save, SECRET_SERVICE_REWARD_COINS);
  const c = ensureChaosSave(save);
  c.secretServiceKills = (c.secretServiceKills ?? 0) + 1;
  return {
    coins: SECRET_SERVICE_REWARD_COINS,
    npcId,
    npcName,
    returnLine,
  };
}

export function disarmSecretServiceOnApology(rt: SecretServiceRuntime): void {
  rt.phase = "idle";
  rt.targetNpcId = null;
  rt.targetNpcName = null;
  rt.targetPlane = null;
  rt.proximitySec = 0;
  rt.whisperText = null;
  rt.whisperUntil = -999;
  rt.unmaskAt = -999;
  rt.unmaskLine = null;
  rt.unmaskTrigger = null;
  rt.agentEnemyId = null;
  rt.returnedNpcId = null;
  rt.returnedLine = null;
  rt.returnedUntil = -999;
  rt.clearedThisVisit = false;
}

export function resetSecretServiceCombatOnPlaneChange(
  rt: SecretServiceRuntime,
): void {
  if (rt.phase !== "combat" && rt.phase !== "unmasking") return;
  rt.phase = "idle";
  rt.agentEnemyId = null;
  rt.whisperText = null;
  rt.whisperUntil = -999;
  rt.unmaskAt = -999;
  rt.unmaskLine = null;
  rt.unmaskTrigger = null;
  rt.proximitySec = 0;
}

export function buildSecretServiceArtOverlay(
  rt: SecretServiceRuntime,
  now: number,
): SecretServiceArtOverlay | null {
  const showWhisper = rt.whisperText && now < rt.whisperUntil ? rt.whisperText : null;
  const showReturn =
    rt.returnedNpcId && rt.returnedLine && now < rt.returnedUntil
      ? rt.returnedLine
      : null;
  if (
    rt.phase === "idle" &&
    !showReturn
  ) {
    return null;
  }
  return {
    disguisedNpcId:
      rt.phase === "disguised" || rt.phase === "unmasking"
        ? rt.targetNpcId
        : null,
    hiddenNpcId: rt.phase === "combat" ? rt.targetNpcId : null,
    whisperText: showWhisper,
    unmasking: rt.phase === "unmasking",
    unmaskLine: rt.phase === "unmasking" ? rt.unmaskLine : null,
    returnedNpcId: showReturn ? rt.returnedNpcId : null,
    returnedLine: showReturn,
  };
}
