import type Phaser from "phaser";
import type { AstralPeerState } from "./astral-presence.ts";

export function drawAstralPeers(
  gfx: Phaser.GameObjects.Graphics,
  peers: readonly AstralPeerState[],
  nowSec: number,
  reduced: boolean,
): void {
  if (!peers.length) return;
  for (let i = 0; i < peers.length; i++) {
    const p = peers[i]!;
    const ageFade = Math.max(0.18, Math.min(0.75, 1 - (Date.now() - p.seenAt) / 8000));
    const pulse = reduced ? 1 : 0.85 + Math.sin(nowSec * 3.8 + i * 1.7) * 0.15;
    const bob = reduced ? 0 : Math.sin(nowSec * 2.6 + i * 1.3) * 3.2;
    const cx = p.x;
    const cy = p.y - 36 + bob;

    // Soft outer astral aura
    gfx.fillStyle(0x88f0ff, 0.16 * ageFade * pulse);
    gfx.fillCircle(cx, cy, 18 * pulse);
    gfx.lineStyle(1.3, 0xbef6ff, 0.38 * ageFade);
    gfx.strokeCircle(cx, cy, 12 * pulse);

    // Inner Dark-Souls-style ember spirit wisp + directional visor spark
    gfx.fillStyle(0xe8fbff, 0.52 * ageFade);
    gfx.fillCircle(cx, cy, 5.2);
    gfx.fillStyle(0xffdf8e, 0.65 * ageFade);
    gfx.fillCircle(cx + p.facing * 5, cy - 1, 2.1);

    // Subtle rising dewlight filament
    gfx.lineStyle(1, 0x9cf4ff, 0.25 * ageFade);
    gfx.beginPath();
    gfx.moveTo(cx, cy + 7);
    gfx.lineTo(cx - p.facing * 3, cy + 20);
    gfx.strokePath();
  }
}
