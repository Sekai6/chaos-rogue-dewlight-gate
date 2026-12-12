import { GROUND_Y } from "../level.ts";

export const XMAS_DEC_CHANCE = 0.9;
export const XMAS_NORMAL_CHANCE = 0.15;
export const XMAS_SLEIGH_INTERVAL_SEC = 40.0;
export const XMAS_RETRY_ROLL_SEC = 60.0;
export const XMAS_GINGERBREAD_HASTE_SEC = 6.0;
export const XMAS_TREE_SHAKE_COOLDOWN_SEC = 12.0;

export interface ChristmasTreeSpot {
  id: string;
  zone: "garden" | "town" | "outland";
  x: number;
  floorY: number;
}

export const XMAS_TREE_SPOTS: readonly ChristmasTreeSpot[] = [
  { id: "garden-1", zone: "garden", x: 340, floorY: GROUND_Y },
  { id: "garden-2", zone: "garden", x: 1240, floorY: GROUND_Y },
  { id: "garden-3", zone: "garden", x: 2480, floorY: GROUND_Y },
  { id: "town-1", zone: "town", x: -1520, floorY: 1100 },
  { id: "town-2", zone: "town", x: -2740, floorY: 1100 },
  { id: "outland-1", zone: "outland", x: 40780, floorY: 1100 },
];

export interface SantaSleighState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  dir: 1 | -1;
  dropsLeft: number;
  nextDropAt: number;
  trailSeed: number;
}

export interface GingerbreadDrop {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  floorY: number;
  bornAt: number;
  expiresAt: number;
  bounced: boolean;
}

export interface ChristmasEggRuntime {
  active: boolean;
  isDecember: boolean;
  lastChance: number;
  triggerCount: number;
  sleighPassCount: number;
  gingerbreadEaten: number;
  hasteUntil: number;
  bannerUntil: number;
  bannerTitle: string;
  bannerSubtitle: string;
  nextSleighAt: number;
  nextRetryRollAt: number;
  lastMoveBellAt: number;
  dropSerial: number;
  sleigh: SantaSleighState;
  drops: GingerbreadDrop[];
  treeCooldowns: Record<string, number>;
}

export interface ChristmasStepEvents {
  sfx: ("xmasJingle" | "xmasBell")[];
  toasts: string[];
  collectedCount: number;
  healTotal: number;
  energyTotal: number;
  coinsTotal: number;
  floatTexts: { text: string; x: number; y: number; color: string }[];
}

const CHAOS_GINGERBREAD_QUIPS: readonly string[] = [
  "🍪 塞蕾娜月镜广播：「小东西，连本殿下的王室月镜屏幕都沾上肉桂姜饼渣了！」",
  "🍪 罗兰在街角咬了一口同款姜饼：「嘶——策划烤得太硬，崩掉一颗西维门牙！」",
  "🍪 艾蕾诺亚轻抿姜饼：「这甜度倒是勉强配得上晨露下午茶。」",
  "🍪 SCIB 紧急备忘：全镇巡逻员正沉迷啃姜饼人，暂缓对双面间谍的例行审查。",
  "🍪 酒馆老板狂喜：「今年圣诞黑啤配免费空投姜饼，买一送一不收债！」",
];

export function getChristmasTriggerChance(date: Date = new Date()): number {
  return date.getMonth() === 11 ? XMAS_DEC_CHANCE : XMAS_NORMAL_CHANCE;
}

export function createChristmasRuntime(
  date: Date = new Date(),
): ChristmasEggRuntime {
  const isDec = date.getMonth() === 11;
  return {
    active: false,
    isDecember: isDec,
    lastChance: isDec ? XMAS_DEC_CHANCE : XMAS_NORMAL_CHANCE,
    triggerCount: 0,
    sleighPassCount: 0,
    gingerbreadEaten: 0,
    hasteUntil: -999,
    bannerUntil: -999,
    bannerTitle: "🎄 圣诞奇迹降临！",
    bannerSubtitle: "",
    nextSleighAt: -999,
    nextRetryRollAt: XMAS_RETRY_ROLL_SEC,
    lastMoveBellAt: -999,
    dropSerial: 0,
    sleigh: {
      active: false,
      x: 0,
      y: GROUND_Y - 290,
      vx: 265,
      dir: 1,
      dropsLeft: 0,
      nextDropAt: -999,
      trailSeed: 0,
    },
    drops: [],
    treeCooldowns: {},
  };
}

export function resetChristmasRuntime(
  rt: ChristmasEggRuntime,
  date: Date = new Date(),
): void {
  Object.assign(rt, createChristmasRuntime(date));
}

export function spawnGingerbreadDrop(
  rt: ChristmasEggRuntime,
  x: number,
  y: number,
  floorY: number,
  now: number,
  vx = 0,
  vy = -120,
): GingerbreadDrop {
  const drop: GingerbreadDrop = {
    id: ++rt.dropSerial,
    x,
    y,
    vx,
    vy,
    floorY,
    bornAt: now,
    expiresAt: now + 28,
    bounced: false,
  };
  rt.drops.push(drop);
  return drop;
}

export function launchSantaSleigh(
  rt: ChristmasEggRuntime,
  heroX: number,
  heroY: number,
  now: number,
  rng: () => number = Math.random,
): void {
  const dir: 1 | -1 = rng() < 0.5 ? 1 : -1;
  rt.sleighPassCount += 1;
  rt.sleigh = {
    active: true,
    x: heroX - dir * 660,
    y: heroY - 290,
    vx: dir * 265,
    dir,
    dropsLeft: 5,
    nextDropAt: now + 0.52,
    trailSeed: rt.sleighPassCount,
  };
}

export function activateChristmasEasterEgg(
  rt: ChristmasEggRuntime,
  opts: {
    heroX: number;
    heroY: number;
    floorYAt: (x: number) => number;
    now: number;
    date?: Date;
    force?: boolean;
    forceOverride?: "auto" | "force_on" | "force_off";
    rng?: () => number;
  },
): {
  activated: boolean;
  chance: number;
  announcement: string | null;
} {
  const rng = opts.rng ?? Math.random;
  const date = opts.date ?? new Date();
  const chance =
    opts.forceOverride === "force_on"
      ? 1
      : opts.forceOverride === "force_off"
        ? 0
        : getChristmasTriggerChance(date);
  rt.isDecember = date.getMonth() === 11;
  rt.lastChance = chance;

  if (opts.forceOverride === "force_off") {
    rt.nextRetryRollAt = opts.now + XMAS_RETRY_ROLL_SEC;
    return { activated: false, chance: 0, announcement: null };
  }

  if (!opts.force && opts.forceOverride !== "force_on" && rng() >= chance) {
    rt.nextRetryRollAt = opts.now + XMAS_RETRY_ROLL_SEC;
    return { activated: false, chance, announcement: null };
  }

  rt.active = true;
  rt.triggerCount += 1;
  rt.bannerUntil = opts.now + 9.0;
  rt.nextSleighAt = opts.now + XMAS_SLEIGH_INTERVAL_SEC;
  rt.bannerTitle = "🎄 圣诞奇迹降临！";
  rt.bannerSubtitle = `${rt.isDecember ? "十二月祝福 (90%)" : "奇迹彩蛋 (15%)"} · 捡姜饼 / 摇树 / 听铃铛`;

  launchSantaSleigh(rt, opts.heroX, opts.heroY, opts.now, rng);

  // Seed 2 starter Gingerbread Men nearby so celebration feels immediate
  for (const offset of [-130, 150]) {
    const gx = opts.heroX + offset;
    const fy = opts.floorYAt(gx);
    spawnGingerbreadDrop(
      rt,
      gx,
      fy - 32,
      fy,
      opts.now,
      offset < 0 ? -24 : 24,
      -170,
    );
  }

  const announcement =
    "🎄 叮叮当！圣诞节奇迹彩蛋降临本源大陆——全员换装、圣诞树亮灯、鲁道夫雪橇正在撒姜饼人！";
  return { activated: true, chance, announcement };
}

export function stepChristmasRuntime(opts: {
  rt: ChristmasEggRuntime;
  heroX: number;
  heroY: number;
  floorYAt: (x: number) => number;
  dt: number;
  now: number;
  date?: Date;
  rng?: () => number;
}): ChristmasStepEvents {
  const ev: ChristmasStepEvents = {
    sfx: [],
    toasts: [],
    collectedCount: 0,
    healTotal: 0,
    energyTotal: 0,
    coinsTotal: 0,
    floatTexts: [],
  };
  const { rt, heroX, heroY, floorYAt, dt, now } = opts;
  const rng = opts.rng ?? Math.random;

  if (!rt.active) {
    if (now >= rt.nextRetryRollAt) {
      const roll = activateChristmasEasterEgg(rt, {
        heroX,
        heroY,
        floorYAt,
        now,
        date: opts.date,
        rng,
      });
      if (roll.activated && roll.announcement) {
        ev.sfx.push("xmasJingle");
        ev.toasts.push(roll.announcement);
      }
    }
    return ev;
  }

  // Periodic Santa Sleigh flyover every 40s while active
  if (!rt.sleigh.active && now >= rt.nextSleighAt) {
    launchSantaSleigh(rt, heroX, heroY, now, rng);
    rt.nextSleighAt = now + XMAS_SLEIGH_INTERVAL_SEC;
    ev.sfx.push("xmasJingle");
    ev.toasts.push(
      "🛷 叮叮当！圣诞老人驾着红鼻子鲁道夫雪橇再度掠空而过，撒下一把姜饼人！",
    );
  }

  // Step active sleigh flight + airborne Gingerbread Men drops
  if (rt.sleigh.active) {
    rt.sleigh.x += rt.sleigh.vx * dt;
    rt.sleigh.y = heroY - 290 + Math.sin(now * 2.8) * 14;
    if (rt.sleigh.dropsLeft > 0 && now >= rt.sleigh.nextDropAt) {
      rt.sleigh.dropsLeft -= 1;
      rt.sleigh.nextDropAt = now + 0.58;
      const dx = rt.sleigh.x + (rng() - 0.5) * 32;
      spawnGingerbreadDrop(
        rt,
        dx,
        rt.sleigh.y + 18,
        floorYAt(dx),
        now,
        rt.sleigh.dir * 38,
        40,
      );
    }
    if (
      rt.sleigh.dropsLeft <= 0 &&
      Math.abs(rt.sleigh.x - heroX) > 780
    ) {
      rt.sleigh.active = false;
    }
  }

  // Step Gingerbread Men physics & pickup
  const remaining: GingerbreadDrop[] = [];
  for (const d of rt.drops) {
    if (now >= d.expiresAt) continue;
    d.vy += 760 * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.floorY = floorYAt(d.x);
    if (d.y >= d.floorY) {
      d.y = d.floorY;
      if (!d.bounced && d.vy > 140) {
        d.vy = -d.vy * 0.34;
        d.vx *= 0.48;
        d.bounced = true;
      } else {
        d.vy = 0;
        d.vx *= Math.exp(-dt * 10);
      }
    }

    if (Math.hypot(d.x - heroX, d.y - (heroY - 24)) <= 48) {
      rt.gingerbreadEaten += 1;
      rt.hasteUntil = Math.min(
        now + 12,
        Math.max(rt.hasteUntil, now) + XMAS_GINGERBREAD_HASTE_SEC,
      );
      ev.collectedCount += 1;
      ev.healTotal += 1;
      ev.energyTotal += 25;
      ev.coinsTotal += 3;
      ev.sfx.push("xmasBell");
      ev.floatTexts.push({
        text: "🍪 姜饼 +1心 +25光 +3币 · 糖霜加速!",
        x: d.x,
        y: d.y - 44,
        color: "#ffd982",
      });
      if (rng() < 0.2) {
        const q =
          CHAOS_GINGERBREAD_QUIPS[
            Math.floor(rng() * CHAOS_GINGERBREAD_QUIPS.length) %
              CHAOS_GINGERBREAD_QUIPS.length
          ]!;
        ev.toasts.push(q);
      }
      continue;
    }
    remaining.push(d);
  }
  rt.drops = remaining;

  return ev;
}

export function findNearbyChristmasTree(
  rt: ChristmasEggRuntime,
  heroX: number,
  heroY: number,
  now: number,
): { spot: ChristmasTreeSpot; ready: boolean; cooldownLeft: number } | null {
  if (!rt.active) return null;
  let best: {
    spot: ChristmasTreeSpot;
    dist: number;
    ready: boolean;
    cooldownLeft: number;
  } | null = null;
  for (const spot of XMAS_TREE_SPOTS) {
    const dist = Math.hypot(heroX - spot.x, heroY - spot.floorY);
    if (dist <= 92 && (!best || dist < best.dist)) {
      const nextAt = rt.treeCooldowns[spot.id] ?? -999;
      const cd = Math.max(0, nextAt - now);
      best = { spot, dist, ready: cd <= 0, cooldownLeft: cd };
    }
  }
  return best
    ? { spot: best.spot, ready: best.ready, cooldownLeft: best.cooldownLeft }
    : null;
}

export function shakeNearbyChristmasTree(
  rt: ChristmasEggRuntime,
  heroX: number,
  heroY: number,
  now: number,
  rng: () => number = Math.random,
): {
  ok: boolean;
  spot?: ChristmasTreeSpot;
  drops: GingerbreadDrop[];
  toast: string;
} {
  const hit = findNearbyChristmasTree(rt, heroX, heroY, now);
  if (!hit) {
    return { ok: false, drops: [], toast: "" };
  }
  if (!hit.ready) {
    return {
      ok: false,
      spot: hit.spot,
      drops: [],
      toast: `🎄 圣诞树还在重新挂果子（剩余 ${hit.cooldownLeft.toFixed(1)}s）！`,
    };
  }
  rt.treeCooldowns[hit.spot.id] = now + XMAS_TREE_SHAKE_COOLDOWN_SEC;
  const drops: GingerbreadDrop[] = [];
  for (const dir of [-1, 1]) {
    const gx = hit.spot.x + dir * (28 + rng() * 32);
    drops.push(
      spawnGingerbreadDrop(
        rt,
        gx,
        hit.spot.floorY - 96,
        hit.spot.floorY,
        now,
        dir * 52,
        -190,
      ),
    );
  }
  return {
    ok: true,
    spot: hit.spot,
    drops,
    toast: "🎄 叮叮当！晃落两块酥脆圣诞姜饼人与漫天铃铛星火！",
  };
}
