import type { Difficulty } from "../boss.ts";
import { chaosCreatureTuning, type Enemy } from "../creature.ts";
import { GROUND_Y } from "../level.ts";

export const AIRFORCE_WAVE_SIZE = 4;
export const AIRFORCE_RAPPEL_SEC = 1.1;
export const AIRFORCE_BERSERK_SEC = 12.0;
export const AIRFORCE_RELOAD_SEC = 1.8;
export const AIRFORCE_SHELL_WARN_SEC = 0.68;
export const AIRFORCE_SHELL_RADIUS = 148;
export const AIRFORCE_HOVER_OFFSET_Y = 360;
export const AIRFORCE_CRATER_SEC = 2.8;
export const AIRFORCE_SUPPORT_FIRST_SHOT_SEC = 2.4;
export const AIRFORCE_SUPPORT_SHOT_INTERVAL_SEC = 3.2;
export const AIRFORCE_IMPATIENCE_SEC = 10.0;

export type AirforceTrooperRole = "striker" | "marksman";

export type AirshipPhase =
  | "inactive"
  | "approach"
  | "rappelling"
  | "hover-support"
  | "berserk-barrage"
  | "reloading";

export interface AirshipRappelLine {
  id: string;
  role: AirforceTrooperRole;
  offsetX: number;
  targetX: number;
  targetY: number;
  progress: number;
  spawned: boolean;
}

export interface AirshipManaShell {
  id: number;
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  x: number;
  y: number;
  bornAt: number;
  impactAt: number;
  radius: number;
  detonated: boolean;
  parried?: boolean;
}

export interface AirshipBlastFx {
  x: number;
  y: number;
  radius: number;
  bornAt: number;
  until: number;
  parried?: boolean;
}

export interface AirshipCraterFx {
  x: number;
  y: number;
  radius: number;
  bornAt: number;
  until: number;
}

export interface AirshipRuntime {
  active: boolean;
  wantedLevel: 0 | 4 | 5;
  phase: AirshipPhase;
  phaseUntil: number;
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  bobPhase: number;
  waveNumber: number;
  troopersAlive: number;
  hadTroopersThisWave: boolean;
  hoverEnteredAt: number;
  nextSupportShellAt: number;
  berserkUntil: number;
  nextShellAt: number;
  muzzleFlashUntil: number;
  shellSerial: number;
  rappelLines: AirshipRappelLine[];
  shells: AirshipManaShell[];
  blasts: AirshipBlastFx[];
  craters: AirshipCraterFx[];
  friendlyFireHits: number;
  elfHits: number;
  roofCollateral: number;
  lastBroadcast: string;
  lastBroadcastAt: number;
  lastFriendlyFireQuipAt: number;
}

export interface AirshipStepEvents {
  spawnTroopers: {
    role: AirforceTrooperRole;
    x: number;
    floorY: number;
  }[];
  detonations: {
    shellId: number;
    x: number;
    y: number;
    radius: number;
  }[];
  broadcasts: string[];
  sfx: ("bossRoar" | "bossWarn" | "hit")[];
}

export function createAirshipRuntime(): AirshipRuntime {
  return {
    active: false,
    wantedLevel: 0,
    phase: "inactive",
    phaseUntil: -999,
    x: 0,
    y: GROUND_Y - AIRFORCE_HOVER_OFFSET_Y,
    vx: 0,
    facing: -1,
    bobPhase: 0,
    waveNumber: 0,
    troopersAlive: 0,
    hadTroopersThisWave: false,
    hoverEnteredAt: -999,
    nextSupportShellAt: -999,
    berserkUntil: -999,
    nextShellAt: -999,
    muzzleFlashUntil: -999,
    shellSerial: 0,
    rappelLines: [],
    shells: [],
    blasts: [],
    craters: [],
    friendlyFireHits: 0,
    elfHits: 0,
    roofCollateral: 0,
    lastBroadcast: "",
    lastBroadcastAt: -999,
    lastFriendlyFireQuipAt: -999,
  };
}

export function resetAirshipRuntime(rt: AirshipRuntime): void {
  Object.assign(rt, createAirshipRuntime());
}

export function createAirforceTrooperEnemy(opts: {
  role: AirforceTrooperRole;
  id: string;
  x: number;
  floorY?: number;
  difficulty: Difficulty;
  now: number;
  heroX: number;
}): Enemy {
  const isStriker = opts.role === "striker";
  const type = isStriker ? 4 : 2;
  const floorY = opts.floorY ?? GROUND_Y;
  const baseHp = isStriker ? 7 : 6;
  const hp = opts.difficulty === "challenge" ? baseHp + 2 : baseHp;
  const dir = opts.heroX >= opts.x ? 1 : -1;
  chaosCreatureTuning({ type });
  return {
    x: opts.x,
    y: floorY,
    home: opts.x,
    floor: floorY,
    type,
    hp,
    maxHp: hp,
    elite: isStriker ? "elf-blade" : "elf-archer",
    eliteName: isStriker ? "星露双刃空突兵" : "星露魔导弩炮空降兵",
    dir,
    bound: 0,
    warn: 0,
    cool: isStriker ? 0.18 : 0.28,
    id: opts.id,
    phase: "engage",
    phaseAt: opts.now,
    hurtAt: -999,
    diedAt: -999,
    attackDir: dir,
    attackHit: false,
    gait: 0,
    minX: -5400,
    maxX: 44000,
    edgeMin: -5400,
    edgeMax: 44000,
    seenAt: opts.now,
    wild: true,
    ambient: false,
    dormant: false,
    crossBorderSquad: false,
    airforceTrooper: true,
    airforceRole: opts.role,
  };
}

const RAPPEL_LAYOUT: readonly {
  role: AirforceTrooperRole;
  offsetX: number;
}[] = [
  { role: "striker", offsetX: -210 },
  { role: "marksman", offsetX: -105 },
  { role: "striker", offsetX: 105 },
  { role: "marksman", offsetX: 210 },
];

function startRappelWave(
  rt: AirshipRuntime,
  heroX: number,
  floorYAt: (x: number) => number,
  minX: number,
  maxX: number,
): void {
  rt.phase = "rappelling";
  rt.waveNumber += 1;
  rt.hadTroopersThisWave = false;
  rt.troopersAlive = 0;
  rt.rappelLines = RAPPEL_LAYOUT.map((slot, i) => {
    const tx = Math.max(minX + 80, Math.min(maxX - 80, heroX + slot.offsetX));
    return {
      id: `wave-${rt.waveNumber}-line-${i}`,
      role: slot.role,
      offsetX: slot.offsetX,
      targetX: tx,
      targetY: floorYAt(tx),
      progress: 0,
      spawned: false,
    };
  });
}

export function activateAirshipSupport(
  rt: AirshipRuntime,
  wantedLevel: 4 | 5,
  heroX: number,
  heroY: number,
  now: number,
): string {
  const wasActive = rt.active;
  const prevLevel = rt.wantedLevel;
  rt.active = true;
  rt.wantedLevel = wantedLevel;
  if (!wasActive) {
    rt.x = heroX + 260;
    rt.y = heroY - AIRFORCE_HOVER_OFFSET_Y - 120;
    rt.vx = 0;
    rt.facing = -1;
    rt.phase = "approach";
    rt.phaseUntil = now + 0.85;
    rt.waveNumber = 0;
    rt.troopersAlive = 0;
    rt.hadTroopersThisWave = false;
    rt.hoverEnteredAt = -999;
    rt.nextSupportShellAt = -999;
    rt.berserkUntil = -999;
    rt.nextShellAt = -999;
    rt.muzzleFlashUntil = -999;
    rt.rappelLines = [];
    rt.shells = [];
    rt.blasts = [];
    rt.craters = [];
    const msg =
      "🛸 星露领武装浮空艇抵达空域！四名西维空突士兵正在架设魔导滑索！";
    rt.lastBroadcast = msg;
    rt.lastBroadcastAt = now;
    return msg;
  }
  if (wantedLevel >= 5 && prevLevel < 5) {
    const msg =
      "🛸 星露领浮空艇：通缉升至五星！本艇继续全空域追击——下面那群尖耳朵精灵别挡我炮口！";
    rt.lastBroadcast = msg;
    rt.lastBroadcastAt = now;
    return msg;
  }
  return rt.lastBroadcast || "🛸 星露领浮空艇持续盘旋锁定中。";
}

function spawnCannonShell(
  rt: AirshipRuntime,
  targetX: number,
  floorYAt: (x: number) => number,
  minX: number,
  maxX: number,
  now: number,
  bornDelaySec = 0,
  originOffsetX = 0,
): void {
  const clampedX = Math.max(minX + 60, Math.min(maxX - 60, targetX));
  const ty = floorYAt(clampedX);
  const ox = rt.x + originOffsetX;
  const oy = rt.y + 48;
  const bornAt = now + bornDelaySec;
  rt.shells.push({
    id: ++rt.shellSerial,
    originX: ox,
    originY: oy,
    targetX: clampedX,
    targetY: ty,
    x: ox,
    y: oy,
    bornAt,
    impactAt: bornAt + AIRFORCE_SHELL_WARN_SEC,
    radius: AIRFORCE_SHELL_RADIUS,
    detonated: false,
  });
}

export function stepAirshipRuntime(opts: {
  rt: AirshipRuntime;
  wantedLevel: number;
  heroX: number;
  heroY: number;
  floorYAt: (x: number) => number;
  aliveTrooperCount: number;
  dt: number;
  now: number;
  minX?: number;
  maxX?: number;
  nearbyTargets?: readonly { x: number; y: number }[];
  rng?: () => number;
}): AirshipStepEvents {
  const ev: AirshipStepEvents = {
    spawnTroopers: [],
    detonations: [],
    broadcasts: [],
    sfx: [],
  };
  const { rt, wantedLevel, heroX, heroY, floorYAt, aliveTrooperCount, dt, now } =
    opts;
  if (!rt.active || wantedLevel < 4) return ev;

  const minX = opts.minX ?? -5400;
  const maxX = opts.maxX ?? 44000;
  const rng = opts.rng ?? Math.random;

  rt.wantedLevel = wantedLevel >= 5 ? 5 : 4;
  rt.troopersAlive = Math.max(0, aliveTrooperCount);
  if (rt.troopersAlive > 0) {
    rt.hadTroopersThisWave = true;
  }

  // Smooth airship hover kinematics above player
  rt.bobPhase += dt;
  const desiredX = Math.max(
    minX + 160,
    Math.min(maxX - 160, heroX + Math.sin(rt.bobPhase * 0.9) * 110),
  );
  const desiredY =
    heroY - AIRFORCE_HOVER_OFFSET_Y + Math.sin(rt.bobPhase * 2.1) * 9;
  const dx = desiredX - rt.x;
  rt.vx = dx * Math.min(1, dt * 3.4);
  rt.x += rt.vx;
  rt.y += (desiredY - rt.y) * Math.min(1, dt * 3.8);
  rt.facing = heroX >= rt.x ? 1 : -1;

  // Phase machine
  if (rt.phase === "approach") {
    if (now >= rt.phaseUntil) {
      startRappelWave(rt, heroX, floorYAt, minX, maxX);
      const msg = `🛸 星露领第 ${rt.waveNumber} 波空突排（双刃×2 + 魔导弩炮×2）开始索降空投！`;
      rt.lastBroadcast = msg;
      rt.lastBroadcastAt = now;
      ev.broadcasts.push(msg);
      ev.sfx.push("bossWarn");
    }
  } else if (rt.phase === "rappelling") {
    let allSpawned = rt.rappelLines.length > 0;
    for (const line of rt.rappelLines) {
      line.progress = Math.min(1, line.progress + dt / AIRFORCE_RAPPEL_SEC);
      if (line.progress >= 1 && !line.spawned) {
        line.spawned = true;
        rt.hadTroopersThisWave = true;
        ev.spawnTroopers.push({
          role: line.role,
          x: line.targetX,
          floorY: line.targetY,
        });
      }
      if (!line.spawned) allSpawned = false;
    }
    if (allSpawned) {
      rt.rappelLines = [];
      rt.phase = "hover-support";
      rt.hoverEnteredAt = now;
      rt.nextSupportShellAt = now + AIRFORCE_SUPPORT_FIRST_SHOT_SEC;
      rt.troopersAlive = Math.max(aliveTrooperCount, AIRFORCE_WAVE_SIZE);
      const msg = `🛸 第 ${rt.waveNumber} 波空突排全部着陆包围！（浮空艇已架设校准炮位，敢全杀光或拖过 10 秒直接洗地！）`;
      rt.lastBroadcast = msg;
      rt.lastBroadcastAt = now;
      ev.broadcasts.push(msg);
    }
  } else if (rt.phase === "hover-support") {
    if (rt.hadTroopersThisWave && aliveTrooperCount === 0) {
      rt.phase = "berserk-barrage";
      rt.berserkUntil = now + AIRFORCE_BERSERK_SEC;
      rt.nextShellAt = now + 0.32;
      const msg =
        "🔥 星露领浮空艇舰长杀红眼：「空突小队全灭？！去他娘的附带损伤！舰载魔力主炮全口径向下洗地 12 秒！！」";
      rt.lastBroadcast = msg;
      rt.lastBroadcastAt = now;
      ev.broadcasts.push(msg);
      ev.sfx.push("bossRoar");
    } else if (
      rt.hoverEnteredAt > -900 &&
      now - rt.hoverEnteredAt >= AIRFORCE_IMPATIENCE_SEC
    ) {
      rt.phase = "berserk-barrage";
      rt.berserkUntil = now + AIRFORCE_BERSERK_SEC;
      rt.nextShellAt = now + 0.25;
      const msg =
        "🔥 星露领浮空艇舰长彻底失控：「空突排磨蹭十秒还拿不下？！全体闪开——舰载魔力主炮无差别洗地！！」";
      rt.lastBroadcast = msg;
      rt.lastBroadcastAt = now;
      ev.broadcasts.push(msg);
      ev.sfx.push("bossRoar");
    } else if (
      rt.nextSupportShellAt > -900 &&
      now >= rt.nextSupportShellAt
    ) {
      rt.nextSupportShellAt =
        now +
        (rt.wantedLevel >= 5 ? 2.4 : AIRFORCE_SUPPORT_SHOT_INTERVAL_SEC);
      rt.muzzleFlashUntil = now + 0.24;
      spawnCannonShell(
        rt,
        heroX + (rng() - 0.5) * 120,
        floorYAt,
        minX,
        maxX,
        now,
        0,
        0,
      );
      ev.sfx.push("bossWarn");
    }
  } else if (rt.phase === "berserk-barrage") {
    if (now < rt.berserkUntil) {
      if (now >= rt.nextShellAt) {
        const interval = rt.wantedLevel >= 5 ? 0.48 : 0.6;
        rt.nextShellAt = now + interval;
        rt.muzzleFlashUntil = now + 0.24;

        const nearby = (opts.nearbyTargets ?? []).filter(
          (t) => Math.abs(t.x - heroX) <= 460,
        );
        const pickDistinct = (avoidX: number | null) => {
          const pool =
            avoidX === null
              ? nearby
              : nearby.filter((t) => Math.abs(t.x - avoidX) > 65);
          if (pool.length === 0) return null;
          return pool[Math.floor(rng() * pool.length) % pool.length]!;
        };

        // Barrel 0: chase player directly (dash / parry window still lets player dodge cleanly)
        spawnCannonShell(
          rt,
          heroX + (rng() - 0.5) * 145,
          floorYAt,
          minX,
          maxX,
          now,
          0,
          -18,
        );

        // Barrel 1: bias onto nearby guard/Elf squad within ±460px, else sweep flank
        const t1 = pickDistinct(null);
        const tx1 = t1
          ? t1.x + (rng() - 0.5) * 36
          : heroX - 210 - rng() * 190;
        spawnCannonShell(rt, tx1, floorYAt, minX, maxX, now, 0.08, 0);

        // Barrel 2: bias onto a second distinct nearby unit, else sweep opposite flank
        const t2 = pickDistinct(t1 ? t1.x : null);
        const tx2 = t2
          ? t2.x + (rng() - 0.5) * 36
          : heroX + 210 + rng() * 190;
        spawnCannonShell(rt, tx2, floorYAt, minX, maxX, now, 0.16, 18);

        // Barrel 3 (★5): extra wide-street carpet saturation shell
        if (rt.wantedLevel >= 5) {
          spawnCannonShell(
            rt,
            heroX + (rng() - 0.5) * 760,
            floorYAt,
            minX,
            maxX,
            now,
            0.24,
            (rng() < 0.5 ? -1 : 1) * 26,
          );
        }
        ev.sfx.push("bossWarn");
      }
    } else {
      rt.phase = "reloading";
      rt.phaseUntil = now + AIRFORCE_RELOAD_SEC;
      const msg =
        "⚡ 舰载魔力主炮管过热！星露领后备空突排准备重新放索空降！";
      rt.lastBroadcast = msg;
      rt.lastBroadcastAt = now;
      ev.broadcasts.push(msg);
    }
  } else if (rt.phase === "reloading") {
    if (now >= rt.phaseUntil) {
      startRappelWave(rt, heroX, floorYAt, minX, maxX);
      const msg = `🛸 星露领第 ${rt.waveNumber} 波增援空突排重新索降入场！`;
      rt.lastBroadcast = msg;
      rt.lastBroadcastAt = now;
      ev.broadcasts.push(msg);
      ev.sfx.push("bossWarn");
    }
  }

  // Advance falling Naval Mana Cannon shells, blasts & scorched craters regardless of current phase
  const nextShells: AirshipManaShell[] = [];
  for (const s of rt.shells) {
    if (now < s.bornAt) {
      s.x = s.originX;
      s.y = s.originY;
      nextShells.push(s);
      continue;
    }
    const dur = Math.max(0.05, s.impactAt - s.bornAt);
    const t = Math.max(0, Math.min(1, (now - s.bornAt) / dur));
    s.x = s.originX + (s.targetX - s.originX) * t;
    s.y = s.originY + (s.targetY - s.originY) * t;
    if (!s.detonated && now >= s.impactAt) {
      s.detonated = true;
      ev.detonations.push({
        shellId: s.id,
        x: s.targetX,
        y: s.targetY,
        radius: s.radius,
      });
      rt.blasts.push({
        x: s.targetX,
        y: s.targetY,
        radius: s.radius,
        bornAt: now,
        until: now + 0.78,
      });
      rt.craters.push({
        x: s.targetX,
        y: s.targetY,
        radius: s.radius,
        bornAt: now,
        until: now + AIRFORCE_CRATER_SEC,
      });
      ev.sfx.push("hit");
    } else if (!s.detonated) {
      nextShells.push(s);
    }
  }
  rt.shells = nextShells;
  rt.blasts = rt.blasts.filter((b) => now < b.until);
  rt.craters = rt.craters.filter((c) => now < c.until);

  return ev;
}

export function pickAirshipCollateralBroadcast(
  kind: "elf" | "guard" | "tavern",
  rt: AirshipRuntime,
  now: number,
): string | null {
  if (now - rt.lastFriendlyFireQuipAt < 3.2) return null;
  rt.lastFriendlyFireQuipAt = now;
  if (kind === "elf") {
    return "🌙 塞蕾娜怒骂：「西维浮空艇眼神瞎了吗？！连本殿下的精灵军团一起炸？！」";
  }
  if (kind === "tavern") {
    return "🍺 酒馆老板哭嚎：「我只是卖黑啤的！！星露领舰长你把整条街屋顶都掀了！！」";
  }
  return "🛡 西维守卫频道哭喊：「星露领那群开飞艇的杀红眼了！自己人也炸啊！！撤——」";
}

export function provokeAirshipBarrage(
  rt: AirshipRuntime,
  now: number,
  reason: string,
): string | null {
  if (!rt.active || rt.phase === "berserk-barrage") return null;
  rt.phase = "berserk-barrage";
  rt.berserkUntil = now + AIRFORCE_BERSERK_SEC;
  rt.nextShellAt = now + 0.12;
  rt.rappelLines = [];
  rt.lastBroadcast = reason;
  rt.lastBroadcastAt = now;
  return reason;
}
