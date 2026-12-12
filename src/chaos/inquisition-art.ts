import type Phaser from "phaser";
import type {
  InquisitorBossRuntime,
  RoyalSquadronRuntime,
  SquadronRider,
} from "./inquisition-madness.ts";

function drawEnchantedRider(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  r: SquadronRider,
  clock: number,
  reduced: boolean,
): void {
  const { x, y, facing, meta, phase, enraged } = r;
  const isTumbled = phase === "dismounted" || phase === "frozen-compat";
  const bounce =
    reduced || isTumbled
      ? 0
      : phase === "charge"
        ? Math.sin(clock * 22 + r.slotIndex) * 4
        : Math.sin(clock * 5 + r.slotIndex) * 1.5;
  const cy = y + bounce;

  // Shadow
  g.fillStyle(0x0b0a10, 0.52);
  g.fillEllipse(x, y + 2, isTumbled ? 82 : 66, 12);

  if (phase === "frozen-compat") {
    air.lineStyle(2.8, 0x8ef7ff, 0.9);
    air.strokeCircle(x, cy - 28, 38);
    air.lineStyle(2, 0xd48cff, 0.85);
    air.strokeCircle(x, cy - 28, 48);
  }

  // Horse chassis (tilted up-ended if tumbled in traffic pileup!)
  const tilt = isTumbled ? facing * 0.65 : 0;
  const rx = (lx: number, ly: number) => ({
    x: x + lx * Math.cos(tilt) - ly * Math.sin(tilt),
    y: cy - 22 + lx * Math.sin(tilt) + ly * Math.cos(tilt),
  });

  const bodyCol = enraged ? 0x5c1a24 : 0x26232e;
  const armorCol = enraged ? 0xff627a : meta.color;

  // Warhorse body + armored barding
  const b0 = rx(-28, -10);
  const b1 = rx(26, -12);
  const b2 = rx(22, 12);
  const b3 = rx(-24, 12);
  g.fillStyle(bodyCol, 0.98);
  g.beginPath();
  g.moveTo(b0.x, b0.y);
  g.lineTo(b1.x, b1.y);
  g.lineTo(b2.x, b2.y);
  g.lineTo(b3.x, b3.y);
  g.closePath();
  g.fillPath();
  g.lineStyle(2, armorCol, 0.95);
  g.strokePath();

  // Horse neck & head
  const h0 = rx(facing * 18, -8);
  const h1 = rx(facing * 36, -24);
  const h2 = rx(facing * 42, -14);
  g.fillStyle(armorCol, 0.9);
  g.fillTriangle(h0.x, h0.y, h1.x, h1.y, h2.x, h2.y);

  // Galloping legs
  const legSwing = isTumbled ? 0.8 : Math.sin(clock * 18 + r.slotIndex) * 10;
  g.lineStyle(3.2, 0x3b3544, 1);
  g.lineBetween(b3.x + 6, b3.y, b3.x + 2 - legSwing, y);
  g.lineBetween(b2.x - 6, b2.y, b2.x - 2 + legSwing, y);

  // Knight torso & plumed helm
  const torso = rx(-facing * 2, -28);
  g.fillStyle(0x2a1824, 0.98);
  g.fillRoundedRect(torso.x - 10, torso.y - 16, 20, 26, 5);
  g.lineStyle(2, armorCol, 0.96);
  g.strokeRoundedRect(torso.x - 10, torso.y - 16, 20, 26, 5);
  g.fillStyle(0xeee8df, 0.98);
  g.fillCircle(torso.x, torso.y - 23, 7);

  // Banner pole for Banner Knight
  if (meta.kind === "banner") {
    g.lineStyle(2.6, 0xffe49c, 0.96);
    g.lineBetween(torso.x - facing * 12, torso.y + 4, torso.x - facing * 12, torso.y - 68);
    g.fillStyle(0xd92b4b, 0.94);
    g.fillTriangle(
      torso.x - facing * 12,
      torso.y - 68,
      torso.x - facing * 42,
      torso.y - 54,
      torso.x - facing * 12,
      torso.y - 40,
    );
  }

  // Enchanted Heavy Lance (huge glow when charging!)
  if (!isTumbled) {
    const lx0 = torso.x - facing * 14;
    const ly0 = torso.y - 4;
    const lanceLen = phase === "charge" ? 86 : 64;
    const lx1 = lx0 + facing * lanceLen;
    const ly1 = ly0 + (phase === "charge" ? 2 : -14);
    g.lineStyle(4.2, 0x201820, 1);
    g.lineBetween(lx0, ly0, lx1, ly1);
    g.lineStyle(2.4, meta.color, 0.98);
    g.lineBetween(lx0, ly0, lx1, ly1);
    if (phase === "charge") {
      air.fillStyle(meta.color, meta.kind === "dawn" ? 0.36 : 0.24);
      air.fillCircle(lx1, ly1, meta.kind === "dawn" ? 24 : 15);
    }
  }

  // Individual tiny HP bar over rider
  const pct = Math.max(0, Math.min(1, r.hp / r.maxHp));
  g.fillStyle(0x100810, 0.85);
  g.fillRect(x - 20, cy - 86, 40, 5);
  g.fillStyle(isTumbled ? 0xffd35c : meta.color, 0.95);
  g.fillRect(x - 19, cy - 85, Math.max(2, 38 * pct), 3);
}

export function drawRoyalSquadron(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  sq: RoyalSquadronRuntime,
  clock: number,
  reduced: boolean,
): void {
  for (const fp of sq.frostPatches) {
    g.fillStyle(0x88ebff, 0.25);
    g.fillEllipse(fp.x, fp.y - 1, 68, 12);
    air.lineStyle(1.8, 0xbef6ff, 0.72);
    air.strokeEllipse(fp.x, fp.y - 1, 68, 12);
  }
  if (!sq.active) return;
  for (const r of sq.riders) {
    if (r.phase === "defeated") continue;
    drawEnchantedRider(g, air, r, clock, reduced);
  }
}

export function drawInquisitorBoss(
  g: Phaser.GameObjects.Graphics,
  air: Phaser.GameObjects.Graphics,
  b: InquisitorBossRuntime,
  clock: number,
  reduced: boolean,
): void {
  if (!b.active || b.phase === "defeated") return;

  const pulse = reduced ? 1 : 0.76 + Math.sin(clock * 6.4) * 0.24;

  // Court 1 Golden Judicial Barrier Walls
  air.lineStyle(3.2, 0xffd15c, 0.65 * pulse);
  air.lineBetween(b.barrierLeft, b.y - 380, b.barrierLeft, b.y + 10);
  air.lineBetween(b.barrierRight, b.y - 380, b.barrierRight, b.y + 10);
  air.fillStyle(0xffc94d, 0.08 * pulse);
  air.fillRect(b.barrierLeft - 8, b.y - 380, 16, 390);
  air.fillRect(b.barrierRight - 8, b.y - 380, 16, 390);

  const bob = reduced ? 0 : Math.sin(clock * 3.4) * 2.5;
  const cx = b.x;
  const cy = b.y + bob;
  const isStun = b.phase === "objection-stun" || b.phase === "recess";
  const trimCol =
    b.phase === "recess"
      ? 0x70ffb8
      : b.phase === "objection-stun"
        ? 0xffe46b
        : b.parryWindowOpen
          ? 0xff4668
          : 0xffd466;

  // Shadow
  g.fillStyle(0x0c070a, 0.6);
  g.fillEllipse(b.x, b.y + 2, 74, 14);

  // Crimson & Gold Inquisitor Greatcoat / Robe
  g.fillStyle(0x3a0c16, 0.98);
  g.beginPath();
  g.moveTo(cx, cy - 82);
  g.lineTo(cx - 28, cy);
  g.lineTo(cx + 28, cy);
  g.closePath();
  g.fillPath();
  g.lineStyle(2.6, trimCol, 0.96);
  g.strokePath();

  // Tall Inquisitor Mitre / Crowned Hat
  g.fillStyle(0x26080f, 1);
  g.fillTriangle(cx, cy - 122, cx - 14, cy - 86, cx + 14, cy - 86);
  g.lineStyle(2.2, 0xffd970, 0.98);
  g.strokeTriangle(cx, cy - 122, cx - 14, cy - 86, cx + 14, cy - 86);

  // Floating Golden Scales Codex behind shoulders
  const sx = cx - b.facing * 24;
  const sy = cy - 68;
  air.lineStyle(2, 0xffde7a, 0.85);
  air.strokeCircle(sx, sy, 14);
  air.lineBetween(sx - 12, sy, sx + 12, sy);

  // Great Verdict Sword + Red Parry Glint Telegraph
  const swLen = b.attackKind === "final-verdict" ? 96 : 74;
  const swAng =
    b.phase === "windup"
      ? -Math.PI * 0.65
      : b.phase === "strike"
        ? b.facing > 0
          ? 0.08
          : Math.PI - 0.08
        : isStun
          ? Math.PI * 0.48
          : b.facing > 0
            ? -0.45
            : Math.PI + 0.45;
  const sx0 = cx + b.facing * 12;
  const sy0 = cy - 48;
  const sx1 = sx0 + Math.cos(swAng) * swLen;
  const sy1 = sy0 + Math.sin(swAng) * swLen;
  g.lineStyle(5.5, b.attackKind === "final-verdict" ? 0xff4c6b : 0xffdc72, 0.98);
  g.lineBetween(sx0, sy0, sx1, sy1);

  if (b.parryWindowOpen) {
    air.lineStyle(3.4, 0xff3b66, 0.95);
    air.strokeCircle(sx1, sy1, 20 * pulse);
    air.lineBetween(sx1 - 24, sy1, sx1 + 24, sy1);
    air.lineBetween(sx1, sy1 - 24, sx1, sy1 + 24);
  }

  if (b.phase === "recess") {
    air.lineStyle(3.5, 0x7effbf, 0.82);
    air.strokeCircle(cx, cy - 52, 56 + (clock * 40) % 24);
  }
}
