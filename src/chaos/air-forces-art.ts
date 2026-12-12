import type { Enemy } from "../creature.ts";
import type { AirshipRuntime } from "./air-forces.ts";

export interface GfxLike {
  lineStyle(w: number, c: number, a?: number): void;
  fillStyle(c: number, a?: number): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  closePath(): void;
  strokePath(): void;
  fillPath(): void;
  fillEllipse(x: number, y: number, w: number, h: number): void;
  strokeEllipse(x: number, y: number, w: number, h: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  strokeRect(x: number, y: number, w: number, h: number): void;
  fillCircle(x: number, y: number, r: number): void;
  strokeCircle(x: number, y: number, r: number): void;
  fillTriangle(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
  ): void;
}

/**
 * Draws the Stardew Fief Noble Crest (星露双翼盾徽):
 * Symmetrical feathered twin wings + deep royal navy kite shield +
 * 3-point noble coronet + central 8-point golden star cradling a morning dewdrop.
 */
function drawStardewHouseCrest(
  g: GfxLike,
  glowG: GfxLike,
  cx: number,
  cy: number,
  scale: number,
  isRage: boolean,
  pulse: number,
): void {
  const s = scale;
  const wingFill = isRage ? 0xff7b6b : 0xf4e8c1;
  const wingEdge = isRage ? 0xff2b4a : 0xe9c46a;
  const shieldFill = isRage ? 0x3b0c1e : 0x0f254a;
  const goldTrim = isRage ? 0xff4f6d : 0xf4cf6a;
  const starColor = isRage ? 0xffb347 : 0xffe484;
  const dewColor = isRage ? 0xfff0b3 : 0x9bf6ff;

  // 1. Symmetrical layered feathered twin wings flanking the shield
  for (const side of [-1, 1]) {
    const plumes = [
      { ox: 10, oy: -4, tx: 38, ty: -14, bx: 28, by: -3 },
      { ox: 10, oy: 0, tx: 34, ty: -2, bx: 24, by: 6 },
      { ox: 9, oy: 4, tx: 27, ty: 8, bx: 18, by: 13 },
    ];
    for (const p of plumes) {
      g.fillStyle(wingFill, 0.95);
      g.fillTriangle(
        cx + side * p.ox * s,
        cy + p.oy * s,
        cx + side * p.tx * s,
        cy + p.ty * s,
        cx + side * p.bx * s,
        cy + p.by * s,
      );
      g.lineStyle(Math.max(1, 1.3 * s), wingEdge, 0.9);
      g.beginPath();
      g.moveTo(cx + side * p.ox * s, cy + p.oy * s);
      g.lineTo(cx + side * p.tx * s, cy + p.ty * s);
      g.lineTo(cx + side * p.bx * s, cy + p.by * s);
      g.closePath();
      g.strokePath();
    }
  }

  // 2. Central deep royal blue heraldic shield with golden border
  g.fillStyle(shieldFill, 0.98);
  g.beginPath();
  g.moveTo(cx - 12 * s, cy - 12 * s);
  g.lineTo(cx + 12 * s, cy - 12 * s);
  g.lineTo(cx + 12 * s, cy + 4 * s);
  g.lineTo(cx, cy + 16 * s);
  g.lineTo(cx - 12 * s, cy + 4 * s);
  g.closePath();
  g.fillPath();

  g.lineStyle(Math.max(1.2, 2.1 * s), goldTrim, 0.98);
  g.beginPath();
  g.moveTo(cx - 12 * s, cy - 12 * s);
  g.lineTo(cx + 12 * s, cy - 12 * s);
  g.lineTo(cx + 12 * s, cy + 4 * s);
  g.lineTo(cx, cy + 16 * s);
  g.lineTo(cx - 12 * s, cy + 4 * s);
  g.closePath();
  g.strokePath();

  // 3. 3-point noble coronet perched atop the shield
  g.fillStyle(goldTrim, 0.98);
  g.fillTriangle(cx - 8 * s, cy - 13 * s, cx - 9 * s, cy - 20 * s, cx - 3 * s, cy - 13 * s);
  g.fillTriangle(cx - 4 * s, cy - 13 * s, cx, cy - 23 * s, cx + 4 * s, cy - 13 * s);
  g.fillTriangle(cx + 3 * s, cy - 13 * s, cx + 9 * s, cy - 20 * s, cx + 8 * s, cy - 13 * s);

  // 4. 8-point golden star cradling luminous silver-cyan morning dewdrop
  g.fillStyle(starColor, 0.96);
  g.fillTriangle(cx, cy - 10 * s, cx + 2.6 * s, cy, cx - 2.6 * s, cy);
  g.fillTriangle(cx, cy + 10 * s, cx + 2.6 * s, cy, cx - 2.6 * s, cy);
  g.fillTriangle(cx - 9 * s, cy, cx, cy - 2.6 * s, cx, cy + 2.6 * s);
  g.fillTriangle(cx + 9 * s, cy, cx, cy - 2.6 * s, cx, cy + 2.6 * s);
  g.lineStyle(Math.max(1, 1.5 * s), starColor, 0.92);
  g.beginPath();
  g.moveTo(cx - 6 * s, cy - 6 * s);
  g.lineTo(cx + 6 * s, cy + 6 * s);
  g.moveTo(cx + 6 * s, cy - 6 * s);
  g.lineTo(cx - 6 * s, cy + 6 * s);
  g.strokePath();

  // Inner morning dewdrop gem
  g.fillStyle(dewColor, 0.98);
  g.fillTriangle(cx, cy - 5 * s, cx + 3.4 * s, cy + 1 * s, cx - 3.4 * s, cy + 1 * s);
  g.fillCircle(cx, cy + 1.5 * s, 3.2 * s);

  glowG.fillStyle(isRage ? 0xff3b5c : 0x8be4ff, (isRage ? 0.32 : 0.2) * pulse);
  glowG.fillCircle(cx, cy, 18 * s);
}

export function drawAirshipAndBarrage(
  g: GfxLike,
  glowG: GfxLike,
  opts: {
    rt: AirshipRuntime;
    heroX: number;
    heroY: number;
    clock: number;
    reduced: boolean;
  },
): void {
  const { rt, heroX, heroY, clock, reduced } = opts;
  if (!rt.active) return;

  const isRage = rt.phase === "berserk-barrage";
  const pulse = 0.65 + 0.35 * Math.sin(clock * (isRage ? 18 : 5));
  const ax = rt.x;
  const ay = rt.y;
  const f = rt.facing;

  // 1. High-altitude sweeping searchlight cone toward target street
  const beamColor = isRage ? 0xff2b4a : 0x7fd8ff;
  const beamAlpha = isRage ? 0.18 * pulse : 0.095;
  const aimX = heroX + Math.sin(clock * (isRage ? 6.4 : 1.7)) * (isRage ? 68 : 38);
  glowG.fillStyle(beamColor, beamAlpha);
  glowG.fillTriangle(ax + f * 30, ay + 46, aimX - 88, heroY + 10, aimX + 88, heroY + 10);
  glowG.lineStyle(1.6, beamColor, beamAlpha * 2.4);
  glowG.beginPath();
  glowG.moveTo(ax + f * 30, ay + 46);
  glowG.lineTo(aimX, heroY);
  glowG.strokePath();

  // 2. Glowing tactical rappel ropes & descending troopers
  if (rt.phase === "rappelling") {
    for (let i = 0; i < rt.rappelLines.length; i++) {
      const line = rt.rappelLines[i]!;
      const topX = ax + line.offsetX * 0.32;
      const topY = ay + 46;
      g.lineStyle(2.2, 0x8be4ff, 0.88);
      g.beginPath();
      g.moveTo(topX, topY);
      g.lineTo(line.targetX, line.targetY);
      g.strokePath();
      g.lineStyle(2, 0xffd773, 0.78);
      g.strokeEllipse(line.targetX, line.targetY - 2, 38, 11);
      const t = Math.max(0, Math.min(1, line.progress));
      const sx = topX + (line.targetX - topX) * t;
      const sy = topY + (line.targetY - topY) * t;
      const trooperColor = line.role === "striker" ? 0x67d8ff : 0xf4c86a;
      g.fillStyle(0x162744, 0.96);
      g.fillRect(sx - 8, sy - 26, 16, 24);
      g.fillStyle(trooperColor, 0.96);
      g.fillCircle(sx, sy - 29, 6.5);
      glowG.fillStyle(trooperColor, 0.34);
      glowG.fillCircle(sx, sy - 18, 17);
    }
  }

  // 3. Stardew Fief Sky Dreadnought Hull (~300 x 90px)
  const rimColor = isRage ? 0xff3b5c : 0xe9c46a;
  const hullBody = isRage ? 0x3b1224 : 0x152b4f;
  const hullUpper = isRage ? 0x611a34 : 0x22467a;

  // Triple stern stabilizer fins
  g.fillStyle(isRage ? 0x8a1e38 : 0x1d3b69, 0.97);
  g.fillTriangle(ax - f * 126, ay - 8, ax - f * 176, ay - 52, ax - f * 94, ay - 26);
  g.fillTriangle(ax - f * 126, ay + 8, ax - f * 170, ay + 42, ax - f * 94, ay + 22);
  g.lineStyle(2, rimColor, 0.9);
  g.strokeRect(ax - f * 144 - 12, ay - 3, 24, 6);

  // Main armored dirigible gasbag
  g.fillStyle(hullBody, 0.98);
  g.fillEllipse(ax, ay, 296, 88);
  g.fillStyle(hullUpper, 0.88);
  g.fillEllipse(ax, ay - 13, 258, 46);
  g.lineStyle(2.8, rimColor, 0.96);
  g.strokeEllipse(ax, ay, 296, 88);

  // Segmented armor ribs
  g.lineStyle(1.6, rimColor, 0.52);
  for (const rx of [-96, -54, 54, 96]) {
    g.beginPath();
    g.moveTo(ax + rx, ay - 38);
    g.lineTo(ax + rx, ay + 38);
    g.strokePath();
  }

  // Twin side arcane turbine pods & spinning propellers
  const propSpin = Math.sin(clock * 32) * 18;
  for (const side of [-1, 1]) {
    const px = ax + side * 86;
    const py = ay + 18;
    g.fillStyle(0x0e182d, 0.97);
    g.fillRect(px - 13, py - 8, 26, 16);
    g.lineStyle(1.8, rimColor, 0.92);
    g.strokeRect(px - 13, py - 8, 26, 16);
    g.lineStyle(2.2, isRage ? 0xff7088 : 0x9de6ff, 0.92);
    g.beginPath();
    g.moveTo(px - 18, py - propSpin);
    g.lineTo(px + 18, py + propSpin);
    g.strokePath();
    glowG.fillStyle(isRage ? 0xff2b4a : 0x56c8ff, 0.4 * pulse);
    glowG.fillCircle(px - f * 15, py, 16);
  }

  // Prominent center hull "Stardew Twin-Winged Shield Crest"
  drawStardewHouseCrest(g, glowG, ax, ay - 2, 1.05, isRage, pulse);

  // Bow sprit mast & fluttering Stardew House pennant flag
  const bowX = ax + f * 144;
  g.lineStyle(2.6, rimColor, 0.95);
  g.beginPath();
  g.moveTo(bowX, ay - 4);
  g.lineTo(bowX + f * 34, ay - 10);
  g.strokePath();
  const flagWave = Math.sin(clock * 11) * 5;
  const flagTipX = bowX + f * 34;
  const flagY = ay - 10;
  g.fillStyle(isRage ? 0x7c152d : 0x163260, 0.96);
  g.fillTriangle(
    flagTipX,
    flagY,
    flagTipX - f * 36,
    flagY - 12 + flagWave,
    flagTipX - f * 36,
    flagY + 12 + flagWave,
  );
  g.lineStyle(1.6, rimColor, 0.95);
  g.beginPath();
  g.moveTo(flagTipX, flagY);
  g.lineTo(flagTipX - f * 36, flagY - 12 + flagWave);
  g.lineTo(flagTipX - f * 36, flagY + 12 + flagWave);
  g.closePath();
  g.strokePath();
  drawStardewHouseCrest(
    g,
    glowG,
    flagTipX - f * 22,
    flagY + flagWave * 0.5,
    0.34,
    isRage,
    pulse,
  );

  // Extended keel armored bridge gondola + portholes
  g.fillStyle(0x0f192d, 0.98);
  g.fillRect(ax - 74, ay + 34, 148, 22);
  g.lineStyle(2.2, rimColor, 0.94);
  g.strokeRect(ax - 74, ay + 34, 148, 22);
  for (const wx of [-54, -28, 0, 28, 54]) {
    g.fillStyle(isRage ? 0xff4d6d : 0xffe082, 0.96);
    g.fillCircle(ax + wx, ay + 45, 3.5);
  }

  // Triple-barrel bottom Naval Mana Artillery Turret + muzzle flash
  const cannonAngle = Math.atan2(heroY - (ay + 54), heroX - ax);
  for (const ox of [-18, 0, 18]) {
    const bx = ax + ox + Math.cos(cannonAngle) * 30;
    const by = ay + 54 + Math.sin(cannonAngle) * 30;
    g.lineStyle(6.5, 0x1b263b, 1);
    g.beginPath();
    g.moveTo(ax + ox, ay + 54);
    g.lineTo(bx, by);
    g.strokePath();
    g.lineStyle(2.4, isRage ? 0xff5a75 : 0x8be4ff, 0.95);
    g.beginPath();
    g.moveTo(ax + ox, ay + 54);
    g.lineTo(bx, by);
    g.strokePath();
    if (clock < rt.muzzleFlashUntil) {
      glowG.fillStyle(0xff8e53, 0.72);
      glowG.fillCircle(bx, by, 22);
      g.fillStyle(0xffffff, 0.96);
      g.fillCircle(bx, by, 7);
    }
  }

  if (isRage && !reduced) {
    glowG.fillStyle(0xff2644, 0.28 * pulse);
    glowG.fillEllipse(ax, ay, 326, 108);
  }

  // 4. Persistent Scorched Craters & Rising Smoke
  for (const c of rt.craters) {
    const dur = Math.max(0.1, c.until - c.bornAt);
    const p = Math.max(0, Math.min(1, (clock - c.bornAt) / dur));
    const fade = 1 - p;
    g.fillStyle(0x160c0e, 0.75 * fade);
    g.fillEllipse(c.x, c.y - 2, c.radius * 0.95, 18);
    g.lineStyle(1.8, 0xff5e36, 0.65 * fade);
    g.strokeEllipse(c.x, c.y - 2, c.radius * 0.95, 18);
    glowG.fillStyle(0xff4d2a, 0.35 * fade);
    glowG.fillEllipse(c.x, c.y - 3, c.radius * 0.5, 10);
    // Rising smoke plumes
    for (let k = 0; k < 3; k++) {
      const sy = c.y - 16 - p * (65 + k * 24);
      const sx = c.x + Math.sin(clock * 2.5 + k * 2.1 + c.bornAt) * (14 + k * 5);
      g.fillStyle(0x2a181c, 0.32 * fade);
      g.fillCircle(sx, sy, 14 + p * 18);
    }
  }

  // 5. Falling Mana Shells + Ground AOE Danger Rings (only active launched shells)
  for (const s of rt.shells) {
    if (clock < s.bornAt) continue;
    const dur = Math.max(0.05, s.impactAt - s.bornAt);
    const prog = Math.max(0, Math.min(1, (clock - s.bornAt) / dur));

    // Ground danger reticle
    g.lineStyle(2.8, 0xff2b4a, 0.94);
    g.strokeEllipse(s.targetX, s.targetY - 2, s.radius * 2, s.radius * 0.44);
    g.fillStyle(0xff2b4a, 0.16 + prog * 0.28);
    g.fillEllipse(
      s.targetX,
      s.targetY - 2,
      s.radius * 2 * prog,
      s.radius * 0.44 * prog,
    );
    glowG.lineStyle(1.5, 0xff6b7a, 0.56);
    glowG.beginPath();
    glowG.moveTo(s.originX, s.originY);
    glowG.lineTo(s.targetX, s.targetY);
    glowG.strokePath();

    // Heavy blazing comet projectile
    const tailX = s.x - (s.targetX - s.originX) * 0.14;
    const tailY = s.y - (s.targetY - s.originY) * 0.14;
    glowG.lineStyle(8, 0xff4d4d, 0.92);
    glowG.beginPath();
    glowG.moveTo(tailX, tailY);
    glowG.lineTo(s.x, s.y);
    glowG.strokePath();
    g.fillStyle(0xffffff, 0.98);
    g.fillCircle(s.x, s.y, 9);
    glowG.fillStyle(0xff8e3c, 0.78);
    glowG.fillCircle(s.x, s.y, 20);
  }

  // 6. Towering 220px Mana Fire Pillars, Multi-Ring Shockwaves & Flying Shards
  for (const b of rt.blasts) {
    const dur = Math.max(0.05, b.until - b.bornAt);
    const p = Math.max(0, Math.min(1, (clock - b.bornAt) / dur));
    const fade = 1 - p;
    const r = b.radius * (0.48 + 0.66 * p);
    const blastColor = b.parried ? 0x7ef2ff : 0xff4a2a;
    const coreColor = b.parried ? 0xffffff : 0xffe27a;

    // 220px towering fire pillar shooting straight up from impact
    const pillarH = (220 - p * 55) * Math.min(1, p * 4 + 0.35);
    const pillarW = (b.radius * 0.62) * (1 - p * 0.35);
    glowG.fillStyle(blastColor, 0.45 * fade);
    glowG.fillRect(b.x - pillarW * 0.5, b.y - pillarH, pillarW, pillarH);
    glowG.fillStyle(coreColor, 0.55 * fade);
    glowG.fillRect(b.x - pillarW * 0.22, b.y - pillarH * 0.92, pillarW * 0.44, pillarH * 0.92);

    // Ground dome + shockwave ellipses
    glowG.fillStyle(blastColor, 0.44 * fade);
    glowG.fillCircle(b.x, b.y - 18, r * 0.8);
    g.lineStyle(3.8, coreColor, 0.95 * fade);
    g.strokeCircle(b.x, b.y - 18, r);
    g.lineStyle(2.6, blastColor, 0.86 * fade);
    g.strokeEllipse(b.x, b.y - 2, r * 2, r * 0.46);

    // 8 flying sparks/debris arcs bursting outward
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI + ((i + 0.5) / 8) * Math.PI;
      const dist = r * (0.45 + 0.75 * p);
      const px = b.x + Math.cos(ang) * dist;
      const py = b.y - 12 + Math.sin(ang) * dist * 1.15 - (1 - p) * 24;
      g.fillStyle(coreColor, fade);
      g.fillRect(px - 3, py - 3, 6, 6);
    }
  }
}

export function drawAirforceTrooperBadges(
  g: GfxLike,
  enemies: readonly Enemy[],
  clock: number,
): void {
  for (const e of enemies) {
    if (!e.airforceTrooper || e.hp <= 0) continue;
    const bob = Math.sin(clock * 7 + e.home) * 2;
    const bx = e.x;
    const by = e.y - 68 + bob;
    const badgeColor = e.airforceRole === "striker" ? 0x6ce0ff : 0xf6cf68;
    g.fillStyle(badgeColor, 0.94);
    g.fillTriangle(bx - 7, by - 4, bx, by + 3, bx + 7, by - 4);
    g.lineStyle(1.4, 0x142642, 0.95);
    g.strokeCircle(bx, by - 2, 9);
  }
}
