import type { DewGuardianOoc } from "../boss.ts";
import type { Hit as HitContext } from "../content/hits.ts";
import { chaosGrantBeadCoins, type Save } from "../state.ts";
import { ensureChaosSave } from "./pm-madness.ts";

export type RoyalCavalryPhase =
  | "horn"
  | "charge"
  | "dismounted"
  | "retreat"
  | "defeated";

export interface RoyalCavalryUnit {
  id: string;
  source: "debt" | "town";
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  phase: RoyalCavalryPhase;
  phaseAt: number;
  until: number;
  hitThisCharge: boolean;
  dismountedUntil: number;
  flashUntil: number;
}

export function spawnRoyalCavalry(opts: {
  id: string;
  source: "debt" | "town";
  heroX: number;
  heroY: number;
  now: number;
  facing?: 1 | -1;
}): RoyalCavalryUnit {
  const facing: 1 | -1 = opts.facing ?? (opts.heroX % 2 === 0 ? 1 : -1);
  return {
    id: opts.id,
    source: opts.source,
    x: opts.heroX - facing * 420,
    y: opts.heroY,
    vx: 0,
    facing,
    hp: 8,
    maxHp: 8,
    phase: "horn",
    phaseAt: opts.now,
    until: opts.now + 0.85,
    hitThisCharge: false,
    dismountedUntil: -999,
    flashUntil: -999,
  };
}

export function parryRoyalCavalry(
  unit: RoyalCavalryUnit,
  now: number,
): boolean {
  if (unit.phase !== "charge" && unit.phase !== "horn") return false;
  unit.phase = "dismounted";
  unit.phaseAt = now;
  unit.dismountedUntil = now + 2.8;
  unit.vx = -unit.facing * 200;
  unit.hp = Math.max(1, unit.hp - 1);
  unit.flashUntil = now + 0.2;
  return true;
}

export function hitRoyalCavalry(
  unit: RoyalCavalryUnit,
  rawDamage: number,
  now: number,
): { dealt: number; defeated: boolean } {
  if (unit.phase === "defeated" || unit.phase === "retreat") {
    return { dealt: 0, defeated: false };
  }
  const mult = unit.phase === "dismounted" ? 2 : 1;
  const dealt = Math.max(1, Math.round(rawDamage * mult));
  unit.hp = Math.max(0, unit.hp - dealt);
  unit.flashUntil = now + 0.14;
  if (unit.hp <= 0) {
    unit.phase = "defeated";
    unit.vx = 0;
    return { dealt, defeated: true };
  }
  return { dealt, defeated: false };
}

export function stepRoyalCavalry(
  unit: RoyalCavalryUnit,
  dt: number,
  now: number,
  heroX: number,
  heroY: number,
  heroInvuln = false,
): {
  struckHero: boolean;
  impact?: HitContext;
  launchVy?: number;
  finished: boolean;
} {
  if (unit.phase === "defeated") {
    return { struckHero: false, finished: true };
  }

  if (unit.phase === "horn") {
    unit.facing = heroX >= unit.x ? 1 : -1;
    unit.vx = 0;
    if (now >= unit.until) {
      unit.phase = "charge";
      unit.phaseAt = now;
      unit.until = now + 1.15;
      unit.hitThisCharge = false;
    }
    return { struckHero: false, finished: false };
  }

  if (unit.phase === "charge") {
    unit.vx = unit.facing * 680;
    unit.x += unit.vx * dt;
    const hitBox =
      !unit.hitThisCharge &&
      !heroInvuln &&
      Math.abs(heroX - unit.x) <= 60 &&
      Math.abs(heroY - unit.y) <= 78;
    if (hitBox) {
      unit.hitThisCharge = true;
      return {
        struckHero: true,
        launchVy: -720,
        impact: {
          kind: "charge",
          sourceX: unit.x,
          sourceY: unit.y,
          direction: unit.facing,
          instance: `cavalry:${unit.id}:${Math.round(unit.phaseAt * 10)}`,
        },
        finished: false,
      };
    }
    if (now >= unit.until) {
      unit.phase = unit.source === "town" && unit.hp > 0 ? "horn" : "retreat";
      unit.phaseAt = now;
      unit.until = now + (unit.phase === "horn" ? 0.95 : 0.45);
    }
    return { struckHero: false, finished: false };
  }

  if (unit.phase === "dismounted") {
    unit.vx *= Math.exp(-dt * 10);
    unit.x += unit.vx * dt;
    if (now >= unit.dismountedUntil) {
      if (unit.source === "town" && unit.hp > 0) {
        unit.phase = "horn";
        unit.phaseAt = now;
        unit.until = now + 0.95;
      } else {
        unit.phase = "retreat";
        unit.phaseAt = now;
        unit.until = now + 0.35;
      }
    }
    return { struckHero: false, finished: false };
  }

  // Retreat
  unit.x += unit.facing * 420 * dt;
  if (now >= unit.until) {
    unit.phase = "defeated";
    return { struckHero: false, finished: true };
  }
  return { struckHero: false, finished: false };
}

export interface FinalFakeDeathState {
  triggered: boolean;
  active: boolean;
  reviveAt: number;
  bannerText: string | null;
}

export function createFinalFakeDeathState(): FinalFakeDeathState {
  return {
    triggered: false,
    active: false,
    reviveAt: -999,
    bannerText: null,
  };
}

export function maybeTriggerFinalFakeDeath(
  boss: DewGuardianOoc,
  state: FinalFakeDeathState,
  now: number,
): boolean {
  if (boss.bossId !== "final" || state.triggered || boss.hp > 0) {
    return false;
  }
  state.triggered = true;
  state.active = true;
  state.reviveAt = now + 2.8;
  state.bannerText = "✧ 恭喜通关《晨露之门 · 试玩版》！感谢游玩！";
  boss.hp = 1;
  boss.phase = "recover";
  boss.phaseAt = now;
  boss.until = now + 2.85;
  boss.lift = 0;
  boss.wave = [];
  boss.hazards.length = 0;
  boss.nextCombo = undefined;
  return true;
}

export function stepFinalFakeDeath(
  boss: DewGuardianOoc,
  state: FinalFakeDeathState,
  now: number,
): { revived: boolean; toast?: string } {
  if (!state.active || now < state.reviveAt) {
    return { revived: false };
  }
  state.active = false;
  state.bannerText = null;
  boss.hp = Math.max(10, Math.ceil(boss.maxHp * 0.45));
  boss.enraged = true;
  boss.phase = "rage";
  boss.phaseAt = now;
  boss.until = now + 0.75;
  return {
    revived: true,
    toast: "哈哈没想到吧我还有二阶段（试玩版到此为止是骗你的）！",
  };
}

export type SerenaGrudgePhase = "idle" | "bind" | "bait-release" | "re-bind";

export interface SerenaGrudgeRuntime {
  triggersThisFight: number;
  phase: SerenaGrudgePhase;
  phaseUntil: number;
  nextCheckAt: number;
  bannerText: string | null;
}

export function createSerenaGrudgeRuntime(): SerenaGrudgeRuntime {
  return {
    triggersThisFight: 0,
    phase: "idle",
    phaseUntil: -999,
    nextCheckAt: 4.5,
    bannerText: null,
  };
}

export function resetSerenaGrudgeForFight(
  rt: SerenaGrudgeRuntime,
  now = 0,
): void {
  rt.triggersThisFight = 0;
  rt.phase = "idle";
  rt.phaseUntil = -999;
  rt.nextCheckAt = now + 4.5;
  rt.bannerText = null;
}

export function triggerSerenaGrudgeFlag(save: Save): void {
  const c = ensureChaosSave(save);
  c.serenaGrudge = true;
  c.serenaTraitorBetrayal = true;
  c.serenaApologized = false;
  c.serenaAnger = (c.serenaAnger ?? 0) + 4;
  c.serenaLastOffense = "betrayal-leak";
}

export function triggerSerenaRudeFirstMeet(save: Save): void {
  const c = ensureChaosSave(save);
  c.serenaRudeFirstMeet = true;
  c.serenaApologized = false;
  c.serenaAnger = (c.serenaAnger ?? 0) + 3;
  c.serenaLastOffense = "rude-first-meet";
}

export function apologizeToSerena(save: Save): {
  ok: boolean;
  coins: number;
  toast: string;
} {
  const c = ensureChaosSave(save);
  if (
    !c.serenaGrudge &&
    !c.serenaRudeFirstMeet &&
    !(c.serenaAnger && c.serenaAnger > 0)
  ) {
    return {
      ok: false,
      coins: 0,
      toast: "塞蕾娜轻蔑瞥了你一眼：小东西今天倒挺老实，本殿下暂且饶你一命。",
    };
  }
  c.serenaGrudge = false;
  c.serenaRudeFirstMeet = false;
  c.serenaTraitorBetrayal = false;
  c.serenaAnger = 0;
  c.serenaApologized = true;
  chaosGrantBeadCoins(save, 6);
  return {
    ok: true,
    coins: 6,
    toast:
      "🌙 塞蕾娜轻拍你脑袋：哼，小东西总算肯跪在垂星界关求饶啦？看在你这么乖的份上，暗杀圈套和特勤暂且撤掉——赏你 6 颗珠币！",
  };
}

export function stepSerenaGrudge(
  rt: SerenaGrudgeRuntime,
  save: Save,
  now: number,
  inCombat: boolean,
  rng: () => number = Math.random,
): {
  boundHero: boolean;
  phaseChanged: boolean;
  phase: SerenaGrudgePhase;
  bannerText: string | null;
} {
  const grudgeActive =
    (!!save.chaos?.serenaGrudge || (save.chaos?.serenaAnger ?? 0) >= 3) &&
    !save.chaos?.serenaApologized;
  if (!grudgeActive || !inCombat) {
    const changed = rt.phase !== "idle" || rt.bannerText !== null;
    rt.phase = "idle";
    rt.bannerText = null;
    return {
      boundHero: false,
      phaseChanged: changed,
      phase: "idle",
      bannerText: null,
    };
  }

  const traitor = !!save.chaos?.serenaTraitorBetrayal;
  let phaseChanged = false;
  if (rt.phase === "idle") {
    if (rt.triggersThisFight < 3 && now >= rt.nextCheckAt) {
      if (rng() < 0.58) {
        rt.phase = "bind";
        rt.phaseUntil = now + 1.8;
        rt.bannerText = traitor
          ? "🌙 塞蕾娜：吃里扒外的小东西，拿精灵秘密去舔人类鞋底？给本殿下跪着定住！"
          : "🌙 塞蕾娜：小东西刚刚还很嚣张嘛？现在在半空乖乖当活靶子吧！";
        phaseChanged = true;
      } else {
        rt.nextCheckAt = now + 4.0;
      }
    }
  } else if (rt.phase === "bind" && now >= rt.phaseUntil) {
    rt.phase = "bait-release";
    rt.phaseUntil = now + 1.3;
    rt.bannerText = "🌙 塞蕾娜：好啦，本殿下大发慈悲松开咯……才怪，蠢死了小东西！";
    phaseChanged = true;
  } else if (rt.phase === "bait-release" && now >= rt.phaseUntil) {
    rt.phase = "re-bind";
    rt.phaseUntil = now + 1.5;
    rt.bannerText = traitor
      ? "🌙 塞蕾娜：背主求荣的小叛徒，再定一次！要么来界面叩首认罪，要么就等着花园外勤收尸吧！"
      : "🌙 塞蕾娜：哈哈真信了？再定！小东西，记得背诵《若干规定》第一条！";
    phaseChanged = true;
  } else if (rt.phase === "re-bind" && now >= rt.phaseUntil) {
    rt.triggersThisFight += 1;
    rt.phase = "idle";
    rt.phaseUntil = -999;
    rt.nextCheckAt = now + 6.5;
    rt.bannerText = null;
    phaseChanged = true;
  }

  return {
    boundHero: rt.phase === "bind" || rt.phase === "re-bind",
    phaseChanged,
    phase: rt.phase,
    bannerText: rt.bannerText,
  };
}
