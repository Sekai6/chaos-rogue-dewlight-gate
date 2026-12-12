import type Phaser from "phaser";
import type {
  GardenTrapRuntime,
  RoyalEtiquetteRuntime,
  RoyalPatrolRuntime,
} from "./her-highness.ts";

export interface HerHighnessDrawContext {
  heroX: number;
  heroY: number;
  heroFacing: number;
  clock: number;
  reduced: boolean;
  trap: GardenTrapRuntime;
  etiquette: RoyalEtiquetteRuntime;
  patrol: RoyalPatrolRuntime;
}

function drawLunarAvatarSilhouette(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  scale: number,
  facingToHero: number,
  clock: number,
  reduced: boolean,
  alpha = 0.94,
  wrathTint = false,
) {
  const bob = reduced ? 0 : Math.sin(clock * 2.8) * 3.5;
  const cx = x;
  const cy = y + bob;
  const mainCol = wrathTint ? 0xff7ca8 : 0xa6e0ff;
  const rimCol = wrathTint ? 0xffe4ec : 0xf2fbff;

  // Aura & floating halo crescent
  air.fillStyle(mainCol, 0.16 * alpha);
  air.fillCircle(cx, cy - 28 * scale, 48 * scale);
  air.lineStyle(2.2, rimCol, 0.72 * alpha);
  air.strokeCircle(cx, cy - 32 * scale, 28 * scale);

  // Flowing royal mantle / gown
  g.fillStyle(0x1b2944, 0.92 * alpha);
  g.lineStyle(2, mainCol, 0.9 * alpha);
  g.beginPath();
  g.moveTo(cx, cy - 42 * scale);
  g.lineTo(cx - 22 * scale, cy + 28 * scale);
  g.lineTo(cx + 22 * scale, cy + 28 * scale);
  g.closePath();
  g.fillPath();
  g.strokePath();

  // Head & noble silhouette
  g.fillStyle(0xeef7ff, alpha);
  g.fillCircle(cx, cy - 52 * scale, 11 * scale);

  // Crescent antler crown (her Highness signature silhouette)
  g.lineStyle(2.6, rimCol, alpha);
  g.beginPath();
  g.moveTo(cx - 8 * scale, cy - 61 * scale);
  g.lineTo(cx - 20 * scale, cy - 82 * scale);
  g.lineTo(cx - 12 * scale, cy - 72 * scale);
  g.moveTo(cx + 8 * scale, cy - 61 * scale);
  g.lineTo(cx + 20 * scale, cy - 82 * scale);
  g.lineTo(cx + 12 * scale, cy - 72 * scale);
  g.strokePath();

  // Contemptuous glowing eyes
  const eyeOffset = facingToHero * 3 * scale;
  g.fillStyle(wrathTint ? 0xff3f6c : 0x70c7ff, alpha);
  g.fillEllipse(cx + eyeOffset - 3 * scale, cy - 52 * scale, 4 * scale, 2.2 * scale);
  g.fillEllipse(cx + eyeOffset + 4 * scale, cy - 52 * scale, 4 * scale, 2.2 * scale);
}

function drawHitTeamAssassin(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  facing: number,
  progress: number,
  parryFlash: boolean,
) {
  const dashIn = Math.min(1, progress / 0.35);
  const ax = x + facing * (1 - dashIn) * 38;
  // Dark silver-cloak elf hitman
  g.fillStyle(0x162238, 0.96);
  g.lineStyle(2, parryFlash ? 0xff5a7a : 0x8ad0ff, 0.95);
  g.fillTriangle(ax, y - 54, ax - 15, y, ax + 15, y);
  g.strokeTriangle(ax, y - 54, ax - 15, y, ax + 15, y);
  g.fillStyle(0xdff3ff, 0.96);
  g.fillCircle(ax, y - 58, 7.5);
  // Dual crossed starlight daggers converging toward hero
  air.lineStyle(parryFlash ? 3.4 : 2.2, parryFlash ? 0xff3b66 : 0xaee6ff, 0.96);
  air.lineBetween(ax, y - 34, ax + facing * (34 + progress * 24), y - 28);
}

export function drawHerHighnessEffects(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  ctx: HerHighnessDrawContext,
): void {
  g.clear();
  air.clear();
  const { heroX, heroY, clock, reduced, trap, etiquette, patrol } = ctx;

  // ── 1. Garden Trap + Execute ───────────────────────────────────────────────
  if (trap.phase === "bait") {
    const pulse = reduced ? 1 : 0.78 + Math.sin(clock * 5.2) * 0.22;
    g.lineStyle(1.8, 0x8fd6ff, 0.7 * pulse);
    g.strokeEllipse(trap.baitX, trap.baitY - 2, 74, 15);
    air.fillStyle(0x9ce2ff, 0.25 * pulse);
    air.fillCircle(trap.baitX, trap.baitY - 18, 12);
    g.fillStyle(0xffe9a8, 0.94);
    g.fillCircle(trap.baitX, trap.baitY - 18, 5.5);
  } else if (trap.phase === "trapped") {
    const total = Math.max(0.1, trap.executeAt - trap.trapAt);
    const prog = Math.max(0, Math.min(1, (clock - trap.trapAt) / total));
    const parryFlash =
      clock >= trap.parryWindowStart && clock <= trap.executeAt;
    const netColor = parryFlash ? 0xff4668 : 0x99deff;

    // Lunar snare web cage pinning the hero
    g.lineStyle(2.4, netColor, 0.92);
    g.strokeEllipse(heroX, heroY - 28, 78, 72);
    for (let i = -2; i <= 2; i++) {
      g.lineBetween(heroX + i * 14, heroY - 68, heroX - i * 14, heroY + 2);
    }
    air.lineStyle(3, netColor, 0.38);
    air.strokeCircle(heroX, heroY - 30, 56 * (1.15 - prog * 0.45));

    // Converging execution crosshair + 0.26s parry flash ring
    if (parryFlash) {
      air.lineStyle(4, 0xff2f5a, 0.98);
      air.strokeCircle(heroX, heroY - 32, 34);
    }
    air.lineStyle(1.8, 0xff627f, 0.85);
    air.strokeCircle(heroX, heroY - 32, 42 - prog * 22);

    // Flanking Hit Team Assassins
    drawHitTeamAssassin(g, air, trap.leftAgentX, heroY, 1, prog, parryFlash);
    drawHitTeamAssassin(g, air, trap.rightAgentX, heroY, -1, prog, parryFlash);
  }

  // ── 2. Moon Avatar Forced Royal Etiquette & Disarm/Pat ─────────────────────
  if (etiquette.phase !== "idle") {
    // Disarmed Lightblade stuck tilted in the ground beside hero
    if (etiquette.disarmed) {
      g.fillStyle(0x162421, 0.7);
      g.fillEllipse(etiquette.swordX, etiquette.swordY - 1, 22, 6);
      g.lineStyle(3.2, 0x8ef5c8, 0.95);
      g.lineBetween(
        etiquette.swordX - 3,
        etiquette.swordY - 4,
        etiquette.swordX - 18,
        etiquette.swordY - 42,
      );
      g.lineStyle(2.5, 0xf2ffd8, 0.95);
      g.lineBetween(
        etiquette.swordX - 19,
        etiquette.swordY - 32,
        etiquette.swordX - 9,
        etiquette.swordY - 38,
      );
      air.fillStyle(0x7af5be, 0.28);
      air.fillCircle(etiquette.swordX - 10, etiquette.swordY - 24, 14);
    }

    // Crushing gravity seal beneath dwarfed kneeling hero
    g.lineStyle(2.2, etiquette.traitorMode ? 0xff7da6 : 0xa5e2ff, 0.85);
    g.strokeEllipse(heroX, heroY - 2, 72, 14);
    air.lineStyle(1.6, 0xcdf0ff, 0.45);
    air.lineBetween(heroX, heroY - 140, heroX, heroY - 36);

    // Magnified towering Moon Princess Avatar (1.25x)
    drawLunarAvatarSilhouette(
      g,
      air,
      etiquette.avatarX,
      etiquette.avatarY + 42,
      1.25,
      -1,
      clock,
      reduced,
      0.96,
      etiquette.traitorMode || etiquette.refusals > 0,
    );

    // Condescending translucent lunar hand patting hero head (or slapping on slam)
    if (etiquette.phase === "kiss-and-pat" || etiquette.phase === "slammed") {
      const patOffset =
        etiquette.phase === "slammed"
          ? 0
          : Math.abs(Math.sin(clock * 9.5)) * 12;
      const hx = heroX;
      const hy = heroY - 48 * etiquette.dwarfScaleY - patOffset - 8;
      air.fillStyle(etiquette.phase === "slammed" ? 0xff6e94 : 0xd2f1ff, 0.72);
      air.fillEllipse(hx, hy, 22, 11);
      g.lineStyle(1.8, 0xffffff, 0.9);
      g.strokeEllipse(hx, hy, 22, 11);
      // Pat ripple
      air.lineStyle(1.6, 0xffe4a0, 0.65);
      air.strokeEllipse(hx, hy + 7, 28 + patOffset, 8);
    }

    // Execution Silver-Moon Pillar
    if (etiquette.phase === "executed") {
      air.fillStyle(0xe6f8ff, 0.78);
      air.fillRect(heroX - 38, heroY - 480, 76, 485);
      g.fillStyle(0xffffff, 0.92);
      g.fillRect(heroX - 18, heroY - 480, 36, 485);
    }
  }

  // ── 3. Standing Law Patrol Projection (H salute prompt / headpat) ──────────
  if (patrol.phase !== "idle") {
    drawLunarAvatarSilhouette(
      g,
      air,
      patrol.avatarX,
      patrol.avatarY + 38,
      0.92,
      -1,
      clock,
      reduced,
      0.86,
      false,
    );
    if (patrol.phase === "saluted") {
      const pat = Math.abs(Math.sin(clock * 10)) * 9;
      air.fillStyle(0xc8efff, 0.68);
      air.fillEllipse(heroX, heroY - 64 - pat, 18, 9);
    }
  }
}
