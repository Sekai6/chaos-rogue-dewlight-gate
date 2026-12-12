import type Phaser from "phaser";
import type {
  CanOpenerRuntime,
  TankModuleState,
  TankShellProjectile,
  TankVisualFx,
} from "./armored-malpractice.ts";

export function drawOutlandIndustrialScenery(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  camX: number,
  clock: number,
  reduced: boolean,
): void {
  // B1 heavy assembly bay smokestacks & warning gantries (x = 40300..44100, y = 1100)
  const stacks = [40420, 41260, 42180, 43120, 43920];
  for (let i = 0; i < stacks.length; i++) {
    const sx = stacks[i]!;
    if (Math.abs(sx - camX) > 1600) continue;

    // Iron smokestack column rising into B1 ceiling
    g.fillStyle(0x1f1924, 0.94);
    g.fillRect(sx - 24, 620, 48, 480);
    g.lineStyle(2, 0xf2b73b, 0.72);
    g.strokeRect(sx - 24, 620, 48, 480);

    // Hazard diagonal stripes near base
    g.fillStyle(0xf5b932, 0.88);
    for (let s = 0; s < 3; s++) {
      g.fillRect(sx - 22, 1020 + s * 22, 44, 10);
    }

    // Conveyor assembly gantry beam at y = 845
    g.fillStyle(0x2a232e, 0.9);
    g.fillRect(sx - 185, 832, 370, 28);
    g.lineStyle(2, 0xffaa2b, 0.78);
    g.strokeRect(sx - 185, 832, 370, 28);

    // Rising industrial smoke puffs
    if (!reduced) {
      for (let p = 0; p < 3; p++) {
        const t = ((clock * 0.55 + i * 0.31 + p * 0.33) % 1 + 1) % 1;
        const px = sx + Math.sin(clock * 1.9 + p + i) * 14 + t * 28;
        const py = 612 - t * 115;
        air.fillStyle(0x524b5c, (1 - t) * 0.42);
        air.fillCircle(px, py, 14 + t * 22);
      }
    }
  }

  // B2 assembly crane above Morga foundry (x = 40850..41750, y = 1940)
  if (camX >= 39800) {
    g.fillStyle(0x261d28, 0.86);
    g.fillRect(41160, 1938, 640, 24);
    g.lineStyle(2, 0xf5b932, 0.76);
    g.strokeRect(41160, 1938, 640, 24);
  }
}

export function drawMbtTank(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  opts: {
    x: number;
    y: number;
    facing: -1 | 1;
    modules: TankModuleState;
    clock: number;
    isBoss: boolean;
    reduced: boolean;
    aimLaserTo?: { x: number; y: number } | null;
    driftBoost?: boolean;
    flyingMode?: boolean;
  },
): void {
  const { x, y, facing, modules, clock, isBoss, reduced } = opts;
  const hullPrimary = isBoss ? 0x3b242c : 0x263932;
  const hullTrim = isBoss ? 0xc84e58 : 0x5ec996;
  const turretPrimary = isBoss ? 0x4b2a36 : 0x314a3e;
  const brokenTracks = clock < modules.trackBrokenUntil;
  const turretGone = clock < modules.turretDetachedUntil;
  const pulse = reduced ? 1 : 0.75 + Math.sin(clock * 8) * 0.25;

  // Ground shadow
  g.fillStyle(0x070a0c, 0.55);
  g.fillEllipse(x, y + 2, 168, 16);

  // Boost / flying relic crossover VFX
  if (opts.driftBoost) {
    air.fillStyle(0x4be0ff, 0.35);
    air.fillEllipse(x - facing * 88, y - 22, 46, 18);
    air.lineStyle(2.4, 0x9ef6ff, 0.9);
    air.lineBetween(x - facing * 74, y - 22, x - facing * 136, y - 24);
  }
  if (opts.flyingMode) {
    air.fillStyle(0xaa7cff, 0.34);
    air.fillEllipse(x, y + 6, 148, 20);
  }

  // Tracks & 6 road wheels
  g.fillStyle(0x16191e, 0.98);
  g.fillRoundedRect(x - 78, y - 22, 156, 22, 10);
  g.lineStyle(2.4, brokenTracks ? 0xff4966 : 0x5c6670, 0.95);
  g.strokeRoundedRect(x - 78, y - 22, 156, 22, 10);
  for (let i = 0; i < 6; i++) {
    const wx = x - 58 + i * 23;
    g.fillStyle(0x2d353c, 1);
    g.fillCircle(wx, y - 11, 8);
    g.lineStyle(1.4, hullTrim, 0.6);
    g.strokeCircle(wx, y - 11, 8);
  }
  if (brokenTracks && !reduced) {
    air.lineStyle(2.4, 0xffc64b, 0.95);
    air.lineBetween(x - 42, y - 14, x - 62, y - 29);
    air.lineBetween(x + 32, y - 12, x + 56, y - 27);
  }

  // Composite sloped lower/upper glacis hull
  g.fillStyle(hullPrimary, 0.98);
  g.beginPath();
  g.moveTo(x - 84, y - 20);
  g.lineTo(x - 66, y - 42);
  g.lineTo(x + 66, y - 42);
  g.lineTo(x + 86, y - 22);
  g.closePath();
  g.fillPath();
  g.lineStyle(2, hullTrim, 0.92);
  g.strokePath();

  // 6 ERA Explosive Reactive Armor bricks: [0..2] front, [3..5] rear
  for (let side = 0; side < 2; side++) {
    const isFront = side === 0 ? facing >= 0 : facing < 0;
    for (let k = 0; k < 3; k++) {
      const idx = (side === 0 ? 0 : 3) + k;
      const bx = (isFront ? x + 22 : x - 68) + k * 17;
      const by = y - 39;
      if (modules.eraBricks[idx]) {
        g.fillStyle(isBoss ? 0xd9683b : 0x568e6b, 0.96);
        g.fillRect(bx, by, 14, 11);
        g.lineStyle(1.3, 0xffe49c, 0.9);
        g.strokeRect(bx, by, 14, 11);
      } else {
        // Scorched empty ERA mount
        g.fillStyle(0x181316, 0.9);
        g.fillRect(bx, by, 14, 11);
        g.lineStyle(1, 0x624d4d, 0.55);
        g.strokeRect(bx, by, 14, 11);
      }
    }
  }

  // Turret (either mounted on hull ring OR flying spinning into orbit!)
  const drawTurretAt = (
    tx: number,
    ty: number,
    rotAngle: number,
    barrelAng: number,
    drawGun: boolean,
  ) => {
    const cosR = Math.cos(rotAngle);
    const sinR = Math.sin(rotAngle);
    const rotPt = (lx: number, ly: number) => ({
      x: tx + lx * cosR - ly * sinR,
      y: ty + lx * sinR + ly * cosR,
    });

    const p0 = rotPt(-42, -16);
    const p1 = rotPt(-28, -34);
    const p2 = rotPt(32, -32);
    const p3 = rotPt(46, -12);
    const p4 = rotPt(38, 0);
    const p5 = rotPt(-42, 0);

    g.fillStyle(turretPrimary, 0.98);
    g.beginPath();
    g.moveTo(p0.x, p0.y);
    g.lineTo(p1.x, p1.y);
    g.lineTo(p2.x, p2.y);
    g.lineTo(p3.x, p3.y);
    g.lineTo(p4.x, p4.y);
    g.lineTo(p5.x, p5.y);
    g.closePath();
    g.fillPath();
    g.lineStyle(2.2, hullTrim, 0.96);
    g.strokePath();

    // APS Hard-kill Arena Radar Dome + green counter dots
    const dome = rotPt(-6, -40);
    g.fillStyle(0x1b242c, 0.98);
    g.fillCircle(dome.x, dome.y, 9);
    g.lineStyle(1.8, modules.apsAmmo > 0 ? 0x67ff9c : 0xff4b6e, 0.95);
    g.strokeCircle(dome.x, dome.y, 9);
    const sweepAng = clock * 5.2 + rotAngle;
    air.lineStyle(1.8, modules.apsAmmo > 0 ? 0x8cffb6 : 0xff5a7a, 0.72);
    air.lineBetween(
      dome.x,
      dome.y,
      dome.x + Math.cos(sweepAng) * 14,
      dome.y + Math.sin(sweepAng) * 14,
    );
    for (let a = 0; a < modules.apsMaxAmmo; a++) {
      const pipX = tx - 18 + a * 7;
      const pipY = ty - 52;
      g.fillStyle(a < modules.apsAmmo ? 0x5eff9a : 0x3b222a, 0.95);
      g.fillCircle(pipX, pipY, 2.4);
    }

    // 125mm Smoothbore Cannon + Bore Evacuator + Muzzle Brake
    if (drawGun) {
      const recoilOff = modules.recoil;
      const bx0 = tx + Math.cos(barrelAng) * (18 - recoilOff);
      const by0 = ty - 14 + Math.sin(barrelAng) * (18 - recoilOff);
      const bx1 = tx + Math.cos(barrelAng) * (92 - recoilOff);
      const by1 = ty - 14 + Math.sin(barrelAng) * (92 - recoilOff);
      g.lineStyle(7.5, 0x22292f, 1);
      g.lineBetween(bx0, by0, bx1, by1);
      g.lineStyle(3.2, hullTrim, 0.88);
      g.lineBetween(bx0, by0, bx1, by1);
      // Bore evacuator bulge
      const evX = tx + Math.cos(barrelAng) * (54 - recoilOff);
      const evY = ty - 14 + Math.sin(barrelAng) * (54 - recoilOff);
      g.fillStyle(0x414b54, 1);
      g.fillCircle(evX, evY, 5.5);

      // Boss APFSDS Laser Rangefinder Telegraph
      if (opts.aimLaserTo) {
        air.lineStyle(2.2, 0xff3455, 0.85 * pulse);
        air.lineBetween(bx1, by1, opts.aimLaserTo.x, opts.aimLaserTo.y);
        air.fillStyle(0xff2b4f, 0.75 * pulse);
        air.fillCircle(opts.aimLaserTo.x, opts.aimLaserTo.y, 7);
      }
    }
  };

  if (!turretGone) {
    drawTurretAt(x, y - 40, 0, modules.barrelAngle, true);
  } else {
    // Open smoking turret ring when popped / can-openered!
    g.fillStyle(0x130d10, 0.96);
    g.fillEllipse(x, y - 43, 62, 12);
    if (!reduced) {
      air.fillStyle(0xff6b3d, 0.45 * pulse);
      air.fillCircle(x, y - 48, 12);
      air.fillStyle(0x3a343b, 0.52);
      air.fillCircle(x + Math.sin(clock * 4) * 8, y - 74, 18);
    }
    if (modules.turretFly.active) {
      drawTurretAt(
        modules.turretFly.x,
        modules.turretFly.y,
        modules.turretFly.angle,
        modules.barrelAngle + modules.turretFly.angle,
        true,
      );
    }
  }

  // APS active shield halo ring
  if (modules.apsAmmo > 0 && clock - modules.apsLastInterceptAt < 0.35) {
    air.lineStyle(3.5, 0x6dffaa, 0.92);
    air.strokeCircle(x, y - 34, 96);
  }
}

export function drawTankProjectilesAndFx(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  shells: readonly TankShellProjectile[],
  fxList: readonly TankVisualFx[],
  clock: number,
): void {
  for (const s of shells) {
    const dirX = Math.cos(s.angle);
    const dirY = Math.sin(s.angle);
    if (s.kind === "APFSDS") {
      // Hypersonic tungsten long-rod dart + mach cone + sabot discards
      air.lineStyle(3.2, 0xffef9e, 0.98);
      air.lineBetween(s.x - dirX * 36, s.y - dirY * 36, s.x + dirX * 14, s.y + dirY * 14);
      air.lineStyle(1.6, s.owner === "boss" ? 0xff4668 : 0x70f8ff, 0.85);
      air.lineBetween(s.x - dirX * 92, s.y - dirY * 92, s.x, s.y);
      g.fillStyle(0xffffff, 0.98);
      g.fillCircle(s.x + dirX * 12, s.y + dirY * 12, 3.2);
    } else {
      // HEAT-FS chemical-energy warhead with glowing orange flame tail
      const col = s.parriedByPlayer ? 0x86ffd5 : 0xff7b36;
      air.fillStyle(col, 0.44);
      air.fillCircle(s.x, s.y, 13);
      g.fillStyle(0xffefba, 0.98);
      g.fillCircle(s.x, s.y, 6);
      air.lineStyle(4, col, 0.88);
      air.lineBetween(s.x - dirX * 26, s.y - dirY * 26, s.x, s.y);
    }
  }

  for (const fx of fxList) {
    const span = Math.max(0.08, fx.until - fx.bornAt);
    const t = Math.max(0, Math.min(1, (clock - fx.bornAt) / span));
    const a = 1 - t;
    if (fx.kind === "aps") {
      air.lineStyle(3.2, 0x6dffaa, a);
      air.strokeCircle(fx.x, fx.y, 14 + t * fx.radius);
    } else if (fx.kind === "era") {
      air.fillStyle(0xff9b3d, 0.45 * a);
      air.fillCircle(fx.x, fx.y, 16 + t * 52);
      air.lineStyle(3, 0xffe48a, a);
      air.strokeCircle(fx.x, fx.y, 24 + t * 68);
    } else if (fx.kind === "ricochet") {
      air.lineStyle(2.8, 0xfff3a8, a);
      air.lineBetween(fx.x, fx.y, fx.x + 28, fx.y - 36);
      air.lineBetween(fx.x, fx.y, fx.x - 24, fx.y - 30);
    } else if (fx.kind === "overpen-trail" && fx.x2 !== undefined && fx.y2 !== undefined) {
      air.lineStyle(2.4, 0x9ef8ff, a * 0.9);
      air.lineBetween(fx.x, fx.y, fx.x2, fx.y2);
    } else if (fx.kind === "cookoff") {
      air.fillStyle(0xff5b2e, 0.55 * a);
      air.fillRect(fx.x - 18, fx.y - 240 * t, 36, 240 * t);
      air.lineStyle(4, 0xffea96, a);
      air.strokeCircle(fx.x, fx.y, 35 + t * 140);
    } else {
      air.fillStyle(0xff7d3a, 0.42 * a);
      air.fillCircle(fx.x, fx.y, 18 + t * fx.radius);
      air.lineStyle(3, 0xffea9b, a);
      air.strokeCircle(fx.x, fx.y, 22 + t * fx.radius);
    }
  }
}

export function drawSerenaCanOpenerFx(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  co: CanOpenerRuntime,
  clock: number,
): void {
  if (co.phase === "idle" || co.phase === "done") return;
  const ax = co.avatarX;
  const ay = co.avatarY;

  // Hovering Lunar Avatar above the tank hatch
  air.fillStyle(0x9ce2ff, 0.25);
  air.fillCircle(ax, ay, 42);
  g.fillStyle(0x1b2944, 0.95);
  g.lineStyle(2.2, 0xff7ca8, 0.95);
  g.fillTriangle(ax, ay - 36, ax - 20, ay + 24, ax + 20, ay + 24);
  g.strokeTriangle(ax, ay - 36, ax - 20, ay + 24, ax + 20, ay + 24);
  g.fillStyle(0xf2fbff, 0.98);
  g.fillCircle(ax, ay - 44, 10);

  if (co.phase === "rip-turret") {
    const pulse = 0.7 + Math.sin(clock * 22) * 0.3;
    air.lineStyle(4.5, 0x8ef2ff, pulse);
    air.strokeCircle(co.tankX, co.tankY - 46, 72);
    air.lineStyle(3.2, 0xff5a82, pulse);
    air.lineBetween(ax, ay, co.tankX - 36, co.tankY - 52);
    air.lineBetween(ax, ay, co.tankX + 36, co.tankY - 52);
  } else if (co.phase === "yank-hero") {
    // Moonlight hand grabbing the player out of the popped hatch by the scruff
    air.lineStyle(3.6, 0x9ce8ff, 0.95);
    air.lineBetween(ax, ay + 12, co.heroGrabX, co.heroGrabY);
    air.fillStyle(0xdff7ff, 0.88);
    air.fillCircle(co.heroGrabX, co.heroGrabY, 12);
    g.fillStyle(0x9ee8c4, 0.95);
    g.fillRoundedRect(co.heroGrabX - 9, co.heroGrabY, 18, 28, 6);
  }
}
