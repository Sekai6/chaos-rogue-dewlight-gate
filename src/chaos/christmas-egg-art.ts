import type { Enemy } from "../creature.ts";
import type { TownCombatant } from "../town/wanted.ts";
import type { AirshipRuntime } from "./air-forces.ts";
import type { GfxLike } from "./air-forces-art.ts";
import {
  XMAS_TREE_SPOTS,
  type ChristmasEggRuntime,
} from "./christmas-egg.ts";

export interface HeadBonesPair {
  head: { x: number; y: number } | null;
  crown: { x: number; y: number } | null;
}

export interface ChristmasHeadAnchor {
  x: number;
  y: number;
  facing: 1 | -1;
  tilt: number;
  scale: number;
}

export function computeSnugHeadAnchor(
  bones: HeadBonesPair | null | undefined,
  fallback: {
    x: number;
    y: number;
    facing: 1 | -1;
    scale?: number;
  },
  opts?: { seatFrac?: number; scaleMult?: number },
): ChristmasHeadAnchor {
  if (bones?.head && bones?.crown) {
    const ux = bones.crown.x - bones.head.x;
    const uy = bones.crown.y - bones.head.y;
    const dist = Math.hypot(ux, uy);
    if (dist > 2) {
      const seatFrac = opts?.seatFrac ?? 0.62;
      const scale =
        Math.max(0.72, Math.min(1.85, dist / 15.5)) * (opts?.scaleMult ?? 1);
      const tilt = Math.max(-0.85, Math.min(0.85, Math.atan2(ux, -uy)));
      return {
        x: bones.head.x + ux * seatFrac,
        y: bones.head.y + uy * seatFrac,
        facing: fallback.facing,
        tilt,
        scale,
      };
    }
  }
  return {
    x: fallback.x,
    y: fallback.y,
    facing: fallback.facing,
    tilt: 0,
    scale: fallback.scale ?? 0.9,
  };
}

function rotLocal(
  cx: number,
  cy: number,
  cosT: number,
  sinT: number,
  lx: number,
  ly: number,
): { x: number; y: number } {
  return {
    x: cx + lx * cosT - ly * sinT,
    y: cy + lx * sinT + ly * cosT,
  };
}

function drawSantaHat(
  g: GfxLike,
  glowG: GfxLike,
  cx: number,
  cy: number,
  dir: 1 | -1,
  scale = 1,
  goldTrim = false,
  tilt = 0,
  clock = 0,
): void {
  const s = scale;
  const red = goldTrim ? 0xd91c3c : 0xe32636;
  const redHighlight = goldTrim ? 0xf5425d : 0xff4c5b;
  const trim = goldTrim ? 0xfff3cb : 0xf9fafb;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const pt = (lx: number, ly: number) => rotLocal(cx, cy, cosT, sinT, lx, ly);
  const sway = Math.sin(clock * 4.6 + cx * 0.03) * 1.2 * s;

  // 1. Skull-hugging curved crimson crown cap + natural drooping tail
  const capPts = [
    pt(-10.8 * s, 2.6 * s),
    pt(-5.6 * s, -1.2 * s),
    pt(0, -2.0 * s),
    pt(5.6 * s, -1.2 * s),
    pt(10.8 * s, 2.6 * s),
    pt(6.2 * s - dir * 3.0 * s, -9.2 * s),
    pt(-dir * 7.5 * s, -16.2 * s),
    pt(-dir * 10.0 * s, -10.8 * s),
  ];
  g.fillStyle(red, 0.98);
  g.beginPath();
  g.moveTo(capPts[0]!.x, capPts[0]!.y);
  for (let i = 1; i < capPts.length; i++) {
    g.lineTo(capPts[i]!.x, capPts[i]!.y);
  }
  g.closePath();
  g.fillPath();

  // Subtle fabric fold highlight on cap dome
  const hl0 = pt(-dir * 1.2 * s, -2.8 * s);
  const hl1 = pt(dir * 4.2 * s, -1.6 * s);
  const hl2 = pt(-dir * 5.6 * s, -14.2 * s);
  g.fillStyle(redHighlight, 0.55);
  g.fillTriangle(hl0.x, hl0.y, hl1.x, hl1.y, hl2.x, hl2.y);

  // Folded drooping tail + glowing white pom-pom
  const tailA = pt(-dir * 5.0 * s, -15.4 * s);
  const tailB = pt(-dir * 9.2 * s, -10.2 * s);
  const tailTip = pt(-dir * 15.2 * s, -5.6 * s + sway);
  g.fillStyle(red, 0.98);
  g.fillTriangle(tailA.x, tailA.y, tailB.x, tailB.y, tailTip.x, tailTip.y);

  g.fillStyle(0xffffff, 0.98);
  g.fillCircle(tailTip.x, tailTip.y, 3.4 * s);
  glowG.fillStyle(trim, 0.28);
  glowG.fillCircle(tailTip.x, tailTip.y, 5.8 * s);

  // 2. Curved fleece cuff hugging the temples (replaces stiff rectangular bar)
  const seamStart = pt(-10.4 * s, 1.0 * s);
  g.lineStyle(Math.max(1, 1.3 * s), goldTrim ? 0xf6c94d : 0x9b1224, 0.85);
  g.beginPath();
  g.moveTo(seamStart.x, seamStart.y);
  for (let i = -2; i <= 3; i++) {
    const t = i / 3;
    const p = pt(10.4 * s * t, -2.1 * s + 3.1 * s * t * t);
    g.lineTo(p.x, p.y);
  }
  g.strokePath();

  const puffCount = 7;
  for (let i = 0; i < puffCount; i++) {
    const t = (i / (puffCount - 1)) * 2 - 1;
    const puff = pt(10.0 * s * t, -0.7 * s + 3.1 * s * t * t);
    const pr = (3.15 - Math.abs(t) * 0.45) * s;
    g.fillStyle(trim, 0.99);
    g.fillCircle(puff.x, puff.y, pr);
  }
  if (goldTrim) {
    const gStart = pt(-8.6 * s, 1.5 * s);
    g.lineStyle(Math.max(1, 1.15 * s), 0xf4c44e, 0.92);
    g.beginPath();
    g.moveTo(gStart.x, gStart.y);
    for (let i = -2; i <= 3; i++) {
      const t = i / 3;
      const p = pt(8.6 * s * t, -0.6 * s + 2.4 * s * t * t);
      g.lineTo(p.x, p.y);
    }
    g.strokePath();
  }
}

function drawReindeerAntlers(
  g: GfxLike,
  glowG: GfxLike,
  cx: number,
  cy: number,
  clock: number,
  scale = 1,
  tilt = 0,
): void {
  const s = scale;
  const pulse = 0.72 + 0.28 * Math.sin(clock * 6.5 + cx);
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const pt = (lx: number, ly: number) => rotLocal(cx, cy, cosT, sinT, lx, ly);

  // Curved snug velvet headband resting across skull
  const band0 = pt(-8.8 * s, 2.2 * s);
  g.lineStyle(Math.max(1.8, 2.6 * s), 0x8f1022, 0.96);
  g.beginPath();
  g.moveTo(band0.x, band0.y);
  for (let i = -2; i <= 3; i++) {
    const t = i / 3;
    const p = pt(8.8 * s * t, -0.5 * s + 2.7 * s * t * t);
    g.lineTo(p.x, p.y);
  }
  g.strokePath();

  for (const side of [-1, 1]) {
    const b0 = pt(side * 5.0 * s, 0.4 * s);
    const b1 = pt(side * 11.4 * s, -14.2 * s);
    const b2 = pt(side * 14.4 * s, -21.8 * s);
    const t1a = pt(side * 8.6 * s, -8.8 * s);
    const t1b = pt(side * 4.0 * s, -16.4 * s);
    const t2a = pt(side * 10.6 * s, -13.4 * s);
    const t2b = pt(side * 17.2 * s, -17.2 * s);

    g.lineStyle(2.3 * s, 0xd8a85c, 0.96);
    g.beginPath();
    g.moveTo(b0.x, b0.y);
    g.lineTo(b1.x, b1.y);
    g.lineTo(b2.x, b2.y);
    g.moveTo(t1a.x, t1a.y);
    g.lineTo(t1b.x, t1b.y);
    g.moveTo(t2a.x, t2a.y);
    g.lineTo(t2b.x, t2b.y);
    g.strokePath();

    // Glowing festive ornament bulb hanging on antler tip
    g.fillStyle(side < 0 ? 0xff445e : 0x52f29b, 0.96);
    g.fillCircle(b2.x, b2.y, 2.7 * s);
    glowG.fillStyle(side < 0 ? 0xff445e : 0x52f29b, 0.55 * pulse);
    glowG.fillCircle(b2.x, b2.y, 7.8 * s);
  }
}

export function drawChristmasTreesAndSnow(
  g: GfxLike,
  glowG: GfxLike,
  opts: {
    rt: ChristmasEggRuntime;
    camX: number;
    camY: number;
    viewW: number;
    viewH: number;
    zone: "garden" | "town" | "outland";
    clock: number;
    reduced: boolean;
  },
): void {
  const { rt, camX, camY, viewW, viewH, zone, clock, reduced } = opts;
  if (!rt.active) return;

  // 1. Decorated Glowing Christmas Trees for current zone
  const bulbColors = [0xff3b5c, 0xffe066, 0x56f09e, 0x6ce0ff];
  for (const spot of XMAS_TREE_SPOTS) {
    if (spot.zone !== zone) continue;
    if (spot.x < camX - 240 || spot.x > camX + viewW + 240) continue;

    const tx = spot.x;
    const ty = spot.floorY;
    const nextAt = rt.treeCooldowns[spot.id] ?? -999;
    const ready = clock >= nextAt;

    // Warm ground halo under tree
    glowG.fillStyle(0xffe082, ready ? 0.18 : 0.08);
    glowG.fillEllipse(tx, ty - 4, 130, 24);

    // Trunk
    g.fillStyle(0x5c3621, 0.98);
    g.fillRect(tx - 10, ty - 28, 20, 28);

    // 4 layered pine tiers with snow dusting
    const tiers = [
      { bottomY: ty - 22, topY: ty - 72, halfW: 54 },
      { bottomY: ty - 54, topY: ty - 104, halfW: 44 },
      { bottomY: ty - 84, topY: ty - 130, halfW: 33 },
      { bottomY: ty - 112, topY: ty - 154, halfW: 21 },
    ];
    for (let i = 0; i < tiers.length; i++) {
      const tr = tiers[i]!;
      g.fillStyle(i % 2 === 0 ? 0x185c37 : 0x1e7245, 0.98);
      g.fillTriangle(
        tx - tr.halfW,
        tr.bottomY,
        tx + tr.halfW,
        tr.bottomY,
        tx,
        tr.topY,
      );
      g.lineStyle(1.6, 0xdff6ff, 0.55);
      g.beginPath();
      g.moveTo(tx - tr.halfW + 6, tr.bottomY - 2);
      g.lineTo(tx, tr.bottomY + 3);
      g.lineTo(tx + tr.halfW - 6, tr.bottomY - 2);
      g.strokePath();
    }

    // Golden tinsel garlands + blinking fairy lights
    for (let i = 0; i < 12; i++) {
      const frac = (i + 1) / 13;
      const ly = ty - 30 - frac * 112;
      const spread = (1 - frac) * 44;
      const lx = tx + Math.sin(i * 2.1) * spread;
      const c = bulbColors[(i + Math.floor(clock * 3)) % bulbColors.length]!;
      g.fillStyle(c, 0.98);
      g.fillCircle(lx, ly, 3.6);
      if (!reduced) {
        glowG.fillStyle(c, 0.45);
        glowG.fillCircle(lx, ly, 9);
      }
    }

    // Glowing Golden Star Topper
    const starY = ty - 160;
    const starPulse = 0.72 + 0.28 * Math.sin(clock * 5 + tx);
    g.fillStyle(0xffdf6b, 0.98);
    g.fillTriangle(tx, starY - 12, tx + 4, starY, tx - 4, starY);
    g.fillTriangle(tx, starY + 11, tx + 4, starY, tx - 4, starY);
    g.fillTriangle(tx - 11, starY - 2, tx, starY - 3, tx, starY + 3);
    g.fillTriangle(tx + 11, starY - 2, tx, starY - 3, tx, starY + 3);
    glowG.fillStyle(0xffdf6b, 0.52 * starPulse);
    glowG.fillCircle(tx, starY, 20 * starPulse);

    // Gift boxes tucked around trunk
    const gifts = [
      { gx: tx - 30, w: 18, h: 14, box: 0xd92638, rib: 0xffe484 },
      { gx: tx + 16, w: 20, h: 16, box: 0x266bd9, rib: 0xffe484 },
      { gx: tx - 8, w: 15, h: 12, box: 0x32a866, rib: 0xff5a75 },
    ];
    for (const gf of gifts) {
      g.fillStyle(gf.box, 0.96);
      g.fillRect(gf.gx, ty - gf.h, gf.w, gf.h);
      g.fillStyle(gf.rib, 0.96);
      g.fillRect(gf.gx + gf.w * 0.42, ty - gf.h, gf.w * 0.16, gf.h);
      g.fillRect(gf.gx, ty - gf.h * 0.55, gf.w, 3);
    }
  }

  // 2. Soft Drifting Snowflakes across viewport
  const count = reduced ? 20 : 48;
  for (let i = 0; i < count; i++) {
    const seedX = (i * 197.3) % 1;
    const rawX =
      ((seedX * viewW + clock * (18 + (i % 5) * 6) + Math.sin(clock * 1.4 + i) * 16) %
        viewW +
        viewW) %
      viewW;
    const rawY =
      (((i * 0.6180339 * viewH + clock * (32 + (i % 7) * 8)) % viewH) + viewH) %
      viewH;
    const sx = camX + rawX;
    const sy = camY + rawY;
    const r = i % 3 === 0 ? 2.6 : 1.7;
    g.fillStyle(0xf0f8ff, i % 2 === 0 ? 0.8 : 0.55);
    g.fillCircle(sx, sy, r);
  }
}

export function drawSantaSleighAndGingerbread(
  g: GfxLike,
  glowG: GfxLike,
  opts: {
    rt: ChristmasEggRuntime;
    clock: number;
    reduced: boolean;
  },
): void {
  const { rt, clock, reduced } = opts;
  if (!rt.active) return;

  // 1. Flying Santa Sleigh + Reindeer Team + Glowing Nose Rudolph
  if (rt.sleigh.active) {
    const sx = rt.sleigh.x;
    const sy = rt.sleigh.y;
    const d = rt.sleigh.dir;

    // Shimmering stardust wake behind the sleigh
    if (!reduced) {
      for (let k = 1; k <= 10; k++) {
        const tx = sx - d * (34 + k * 22);
        const ty = sy + 12 + Math.sin(clock * 6 + k) * 7;
        const a = Math.max(0.08, 0.55 - k * 0.048);
        glowG.fillStyle(k % 2 === 0 ? 0xffe484 : 0xffffff, a);
        glowG.fillCircle(tx, ty, Math.max(2, 7 - k * 0.4));
      }
    }

    // Golden runners & curved red sleigh body
    g.lineStyle(3, 0xffd76a, 0.98);
    g.beginPath();
    g.moveTo(sx - d * 42, sy + 20);
    g.lineTo(sx + d * 36, sy + 20);
    g.lineTo(sx + d * 48, sy + 10);
    g.strokePath();

    g.fillStyle(0xc81d34, 0.98);
    g.fillRect(sx - 34, sy - 6, 68, 22);
    g.fillTriangle(
      sx + d * 28,
      sy - 6,
      sx + d * 42,
      sy + 14,
      sx + d * 24,
      sy + 14,
    );
    g.lineStyle(2, 0xffd76a, 0.96);
    g.strokeRect(sx - 34, sy - 6, 68, 22);

    // Bulging gift sack behind Santa
    g.fillStyle(0x9a5b2c, 0.98);
    g.fillCircle(sx - d * 18, sy - 10, 15);
    g.fillStyle(0xffe066, 0.9);
    g.fillRect(sx - d * 24, sy - 24, 12, 6);

    // Jolly Santa waving
    g.fillStyle(0xe6293c, 0.98);
    g.fillRect(sx - 6, sy - 22, 16, 16);
    g.fillStyle(0xffd7b8, 0.98);
    g.fillCircle(sx + d * 2, sy - 26, 7);
    g.fillStyle(0xffffff, 0.98);
    g.fillCircle(sx + d * 4, sy - 21, 5.5); // White beard
    drawSantaHat(g, glowG, sx + d * 2, sy - 30, d, 0.72, true, 0, clock);
    const waveY = sy - 24 + Math.sin(clock * 12) * 5;
    g.lineStyle(3.2, 0xe6293c, 0.98);
    g.beginPath();
    g.moveTo(sx + d * 6, sy - 18);
    g.lineTo(sx + d * 17, waveY);
    g.strokePath();

    // Golden reins leading to two galloping reindeer
    const r1x = sx + d * 88;
    const r2x = sx + d * 138;
    const r1y = sy + 4 + Math.sin(clock * 9) * 4;
    const r2y = sy + 2 + Math.sin(clock * 9 + 1.1) * 4;
    g.lineStyle(1.4, 0xffdf80, 0.85);
    g.beginPath();
    g.moveTo(sx + d * 34, sy);
    g.lineTo(r1x, r1y - 4);
    g.lineTo(r2x, r2y - 4);
    g.strokePath();

    for (const [rx, ry, isRudolph] of [
      [r1x, r1y, false] as const,
      [r2x, r2y, true] as const,
    ]) {
      g.fillStyle(0x8e5630, 0.98);
      g.fillEllipse(rx, ry, 28, 14);
      g.fillCircle(rx + d * 13, ry - 8, 7);
      // Legs
      g.lineStyle(2.2, 0x6b3e20, 0.95);
      g.beginPath();
      g.moveTo(rx - 8, ry + 6);
      g.lineTo(rx - 14, ry + 16);
      g.moveTo(rx + 8, ry + 6);
      g.lineTo(rx + 14, ry + 16);
      g.strokePath();
      drawReindeerAntlers(g, glowG, rx + d * 11, ry - 13, clock, 0.65);

      if (isRudolph) {
        const nosePulse = 0.72 + 0.28 * Math.sin(clock * 14);
        g.fillStyle(0xff1e38, 1);
        g.fillCircle(rx + d * 20, ry - 8, 3.8);
        glowG.fillStyle(0xff2b4a, 0.85 * nosePulse);
        glowG.fillCircle(rx + d * 20, ry - 8, 14 * nosePulse);
      }
    }
  }

  // 2. Collectible Gingerbread Men drops
  for (const drop of rt.drops) {
    const bob = Math.sin(clock * 6 + drop.id) * 2.5;
    const gx = drop.x;
    const gy = drop.y - 14 + bob;
    const pulse = 0.72 + 0.28 * Math.sin(clock * 8 + drop.id);

    glowG.fillStyle(0xffcf6b, 0.36 * pulse);
    glowG.fillCircle(gx, gy, 18);

    // Gingerbread arms, legs, torso & round head
    g.fillStyle(0xb96c36, 0.98);
    g.fillRect(gx - 9, gy - 3, 18, 5);
    g.fillRect(gx - 6, gy + 4, 5, 9);
    g.fillRect(gx + 1, gy + 4, 5, 9);
    g.fillRect(gx - 5, gy - 5, 10, 12);
    g.fillCircle(gx, gy - 10, 6);

    // Icing smile & festive candy buttons
    g.lineStyle(1.4, 0xffffff, 0.95);
    g.strokeCircle(gx, gy - 10, 6);
    g.fillStyle(0xff3854, 0.98);
    g.fillCircle(gx, gy - 1, 1.8);
    g.fillStyle(0x4be884, 0.98);
    g.fillCircle(gx, gy + 3.5, 1.8);
  }
}

export function drawChristmasCharacterOutfits(
  g: GfxLike,
  glowG: GfxLike,
  opts: {
    rt: ChristmasEggRuntime;
    heroX: number;
    heroY: number;
    heroFacing: 1 | -1;
    heroTankMounted: boolean;
    heroTankBarrelAngle: number;
    heroHeadBones?: HeadBonesPair | null;
    heroTorso?: { x: number; y: number } | null;
    enemies: readonly Enemy[];
    enemyHeadBonesOf?: (id: string) => HeadBonesPair | null;
    townUnits: readonly TownCombatant[];
    townUnitHeadBonesOf?: (id: string) => HeadBonesPair | null;
    royalWearers: readonly {
      x: number;
      y: number;
      facing: 1 | -1;
      scale?: number;
      headBones?: HeadBonesPair | null;
    }[];
    tanks: readonly {
      x: number;
      y: number;
      facing: 1 | -1;
      barrelAngle: number;
      turretDetached?: boolean;
      recoil?: number;
    }[];
    airship: AirshipRuntime | null;
    clock: number;
  },
): void {
  const { rt, clock } = opts;
  if (!rt.active) return;

  // 1. Hero Santa Hat + Fluttering Red Scarf (tracked to solved Action-A head & crown bones)
  if (!opts.heroTankMounted) {
    const heroHat = computeSnugHeadAnchor(
      opts.heroHeadBones,
      {
        x: opts.heroX,
        y: opts.heroY - 49,
        facing: opts.heroFacing,
        scale: 0.98,
      },
      { seatFrac: 0.58, scaleMult: 1.06 },
    );
    drawSantaHat(
      g,
      glowG,
      heroHat.x,
      heroHat.y,
      heroHat.facing,
      heroHat.scale,
      false,
      heroHat.tilt,
      clock,
    );
    const tailWave = Math.sin(clock * 11) * 4;
    const f = opts.heroFacing;
    const neckX = opts.heroHeadBones?.head?.x ?? opts.heroTorso?.x ?? opts.heroX;
    const neckY = opts.heroHeadBones?.head
      ? opts.heroHeadBones.head.y + 11
      : opts.heroTorso
        ? opts.heroTorso.y - 6
        : opts.heroY - 37;
    g.fillStyle(0xd91f38, 0.96);
    g.fillRect(neckX - 9, neckY - 2, 18, 5);
    g.fillTriangle(
      neckX - f * 6,
      neckY,
      neckX - f * 24,
      neckY + 5 + tailWave,
      neckX - f * 22,
      neckY + 12 + tailWave,
    );
    g.fillStyle(0xffffff, 0.95);
    g.fillCircle(neckX - f * 23, neckY + 8.5 + tailWave, 2.8);
  }

  // 2. Enemies in snug bone-tracked Santa hats & curved headband reindeer antlers
  for (let i = 0; i < opts.enemies.length; i++) {
    const e = opts.enemies[i]!;
    if (e.hp <= 0) continue;
    const dir: 1 | -1 = e.dir >= 0 ? 1 : -1;
    const anchor = computeSnugHeadAnchor(
      opts.enemyHeadBonesOf?.(e.id),
      { x: e.x, y: e.y - 44, facing: dir, scale: 0.88 },
      { seatFrac: 0.6, scaleMult: 1.0 },
    );
    if (i % 2 === 0) {
      drawSantaHat(
        g,
        glowG,
        anchor.x,
        anchor.y,
        anchor.facing,
        anchor.scale,
        !!e.elite,
        anchor.tilt,
        clock,
      );
    } else {
      drawReindeerAntlers(
        g,
        glowG,
        anchor.x,
        anchor.y,
        clock,
        anchor.scale * 0.95,
        anchor.tilt,
      );
    }
  }

  // 3. Sivi Town Guards / Captain in snug bone-tracked Santa hats & antlers
  for (let i = 0; i < opts.townUnits.length; i++) {
    const u = opts.townUnits[i]!;
    if (u.hp <= 0 || u.phase === "defeated") continue;
    const anchor = computeSnugHeadAnchor(
      opts.townUnitHeadBonesOf?.(u.id),
      {
        x: u.x,
        y: u.y - 44,
        facing: u.facing,
        scale: u.isCaptain ? 1.05 : 0.88,
      },
      { seatFrac: 0.58, scaleMult: u.isCaptain ? 1.06 : 0.98 },
    );
    if (u.isCaptain || i % 2 === 0) {
      drawSantaHat(
        g,
        glowG,
        anchor.x,
        anchor.y,
        anchor.facing,
        anchor.scale,
        u.isCaptain,
        anchor.tilt,
        clock,
      );
    } else {
      drawReindeerAntlers(
        g,
        glowG,
        anchor.x,
        anchor.y,
        clock,
        anchor.scale * 0.94,
        anchor.tilt,
      );
    }
  }

  // 4. Bosses / Morning Star Princess Elenoa / Lord Inquisitor in Royal Gold-Trimmed Santa Hats
  for (const rw of opts.royalWearers) {
    const anchor = computeSnugHeadAnchor(
      rw.headBones,
      {
        x: rw.x,
        y: rw.y,
        facing: rw.facing,
        scale: rw.scale ?? 1.18,
      },
      { seatFrac: 0.64, scaleMult: 1.08 },
    );
    drawSantaHat(
      g,
      glowG,
      anchor.x,
      anchor.y,
      anchor.facing,
      anchor.scale,
      true,
      anchor.tilt,
      clock,
    );
  }

  // 5. MBT-99M Tanks wearing Giant Turret-Seated Santa Hats + Exact-Pivot Candy-Cane Barrels
  for (const tk of opts.tanks) {
    if (!tk.turretDetached) {
      drawSantaHat(
        g,
        glowG,
        tk.x + 2,
        tk.y - 69,
        tk.facing,
        1.72,
        true,
        0,
        clock,
      );
    }
    const cos = Math.cos(tk.barrelAngle);
    const sin = Math.sin(tk.barrelAngle);
    const recoilOff = tk.recoil ?? 0;
    const sx = tk.x;
    const sy = tk.y - 54;
    for (let k = 0; k < 4; k++) {
      const dist = 28 + k * 14 - recoilOff;
      const bx = sx + cos * dist;
      const by = sy + sin * dist;
      g.fillStyle(k % 2 === 0 ? 0xff2f4a : 0xffffff, 0.94);
      g.fillCircle(bx, by, 3.2);
    }
  }

  // 6. Stardew Fief Airship decorated with Blinking Christmas Fairy Lights + Giant Bow Antlers
  if (opts.airship && opts.airship.active) {
    const ax = opts.airship.x;
    const ay = opts.airship.y;
    const f = opts.airship.facing;
    const lightColors = [0xff3b5c, 0xffe066, 0x56f09e, 0x6ce0ff];
    for (let i = -5; i <= 5; i++) {
      const lx = ax + i * 24;
      const ly = ay + 24 + Math.abs(i) * 1.6;
      const c = lightColors[(i + 12 + Math.floor(clock * 4)) % lightColors.length]!;
      g.fillStyle(c, 0.98);
      g.fillCircle(lx, ly, 4);
      glowG.fillStyle(c, 0.55);
      glowG.fillCircle(lx, ly, 11);
    }
    drawReindeerAntlers(g, glowG, ax + f * 124, ay - 22, clock, 1.65, 0);
  }
}
