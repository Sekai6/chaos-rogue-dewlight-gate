import type Phaser from "phaser";
import type { LabRuntime } from "./experimental-malpractice.ts";

export interface LabArtContext {
  heroX: number;
  heroY: number;
  facing: number;
  clock: number;
  reduced: boolean;
  runtime: LabRuntime;
  enemies?: readonly { x: number; y: number; hp: number }[];
}

export class LabArtRenderer {
  private readonly g: Phaser.GameObjects.Graphics;
  private readonly air: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(6.9);
    this.air = scene.add.graphics().setDepth(7.0);
  }

  update(ctx: LabArtContext): void {
    this.g.clear();
    this.air.clear();
    const { heroX: x, heroY: y, facing, clock, reduced, runtime } = ctx;

    // 1. Time Watch frozen clockwork ring
    if (clock < runtime.timeWatchUntil) {
      const a = reduced ? 0 : clock * 2.2;
      this.g.lineStyle(2, 0xffd86b, 0.85);
      this.g.strokeCircle(x, y - 28, 66);
      for (let i = 0; i < 6; i++) {
        const ang = a + (i * Math.PI) / 3;
        this.air.fillStyle(0x7be0ff, 0.72);
        this.air.fillCircle(
          x + Math.cos(ang) * 66,
          y - 28 + Math.sin(ang) * 66,
          4,
        );
      }
    }

    // 2. Forged Royal Sword colossal blade aura
    if (clock < runtime.forgedSwordUntil) {
      const tipX = x + facing * 108;
      this.air.fillStyle(0xa8e0ff, 0.28);
      this.air.fillTriangle(
        x + facing * 14,
        y - 44,
        tipX,
        y - 36,
        x + facing * 14,
        y - 16,
      );
      this.g.lineStyle(2.6, 0xfff0b5, 0.9);
      this.g.lineBetween(x + facing * 12, y - 30, tipX, y - 34);
    }

    // 3. Cheap Moon Mirror radar scan ring
    if (clock < runtime.cheapMirrorUntil) {
      const r = 40 + ((clock * 140) % 130);
      this.air.lineStyle(1.8, 0x99d9ff, 0.65);
      this.air.strokeCircle(x, y - 30, r);
    }

    // 4. Causal Boots 300% runaway exhaust streaks
    if (clock < runtime.causalBootsUntil) {
      this.air.lineStyle(2.4, 0xff9248, 0.85);
      for (let i = 0; i < 3; i++) {
        const yy = y - 10 - i * 10;
        this.air.lineBetween(x - facing * 12, yy, x - facing * (46 + i * 14), yy);
      }
    }

    // 5. Immortality Elixir emerald shield
    if (clock < runtime.immortalityUntil) {
      this.air.lineStyle(2.4, 0x62f2b8, 0.82);
      this.air.strokeEllipse(x, y - 28, 52, 72);
    }

    // 6. Temporary Royal Crown crooked gold silhouette above head
    if (clock < runtime.royalCrownUntil) {
      const cy = y - 72 + (reduced ? 0 : Math.sin(clock * 5) * 2);
      this.g.fillStyle(0xffd257, 0.95);
      this.g.lineStyle(1.6, 0xffefb3, 0.95);
      this.g.beginPath();
      this.g.moveTo(x - 12, cy);
      this.g.lineTo(x - 10, cy - 12);
      this.g.lineTo(x - 4, cy - 5);
      this.g.lineTo(x, cy - 14);
      this.g.lineTo(x + 5, cy - 5);
      this.g.lineTo(x + 11, cy - 11);
      this.g.lineTo(x + 12, cy);
      this.g.closePath();
      this.g.fillPath();
      this.g.strokePath();
    }

    // 7. Annihilation Core shockwave blast
    if (clock < runtime.annihilationFlashUntil) {
      const p = Math.max(
        0,
        Math.min(1, 1 - (runtime.annihilationFlashUntil - clock) / 1.0),
      );
      this.air.lineStyle(4 * (1 - p) + 1, 0xff6284, 0.85 * (1 - p));
      this.air.strokeCircle(x, y - 30, 40 + p * 340);
      this.air.fillStyle(0xffffff, 0.24 * (1 - p));
      this.air.fillCircle(x, y - 30, 30 + p * 210);
    }

    // 8. Out-of-control arcane hazard orbit
    if (clock < runtime.outOfControlUntil) {
      const pulse = 0.5 + 0.5 * Math.sin(clock * 12);
      this.air.lineStyle(2, 0xe86eff, 0.55 + pulse * 0.35);
      this.air.strokeCircle(x, y - 28, 38 + pulse * 14);
    }

    // 9. Combo Macro Overclock Ring + Cyan-Gold Afterimages
    if (clock < runtime.comboMacroUntil) {
      const spin = reduced ? 0 : clock * 6.5;
      const bladeStorm = clock < runtime.bladeStormUntil;
      const ringCol = bladeStorm ? 0xffe484 : 0x56f5ff;
      this.air.lineStyle(2.4, ringCol, 0.88);
      this.air.strokeCircle(x, y - 28, 46);
      for (let i = 0; i < 6; i++) {
        const ang = spin + (i * Math.PI) / 3;
        const px = x + Math.cos(ang) * 46;
        const py = y - 28 + Math.sin(ang) * 46;
        this.g.fillStyle(i % 2 === 0 ? 0xffe484 : 0x62f4ff, 0.95);
        this.g.fillCircle(px, py, 3.2);
      }
      for (const tr of runtime.comboMacroTrails) {
        const dur = Math.max(0.05, tr.until - tr.bornAt);
        const fade = Math.max(0, Math.min(1, (tr.until - clock) / dur));
        this.air.fillStyle(bladeStorm ? 0xffe484 : 0x56f5ff, 0.28 * fade);
        this.air.fillEllipse(tr.x, tr.y - 26, 26, 48);
        this.air.lineStyle(2, 0xffffff, 0.45 * fade);
        this.air.lineBetween(
          tr.x - tr.facing * 12,
          tr.y - 26,
          tr.x + tr.facing * 24,
          tr.y - 26,
        );
      }
    }

    // 10. Open-Source Shared Zero-CD Enemy Wi-Fi Hotspot Arcs
    if (clock < runtime.enemyMacroUntil && ctx.enemies) {
      const pulse = reduced ? 0.8 : 0.65 + 0.35 * Math.sin(clock * 14);
      for (const e of ctx.enemies) {
        if (e.hp <= 0 || Math.abs(e.x - x) > 950) continue;
        this.air.lineStyle(1.8, 0xff3b5c, 0.62 * pulse);
        this.air.strokeCircle(e.x, e.y - 26, 28 + pulse * 6);
        for (let r = 10; r <= 22; r += 6) {
          this.g.lineStyle(2, 0xff4462, 0.9 * pulse);
          this.g.beginPath();
          this.g.arc(
            e.x,
            e.y - 52,
            r,
            -Math.PI * 0.78,
            -Math.PI * 0.22,
            false,
          );
          this.g.strokePath();
        }
        this.g.fillStyle(0xff4462, 0.96);
        this.g.fillCircle(e.x, e.y - 52, 2.5);
      }
    }
  }

  destroy(): void {
    this.g.destroy();
    this.air.destroy();
  }
}
