import Phaser from "phaser";
import type {
  RoyalCavalryUnit,
  SerenaGrudgePhase,
} from "./cavalry-boss-madness.ts";

/** Renders CHAOS Royal Heavy Cavalry mounts/riders and Serena lunar-bind rings. */
export class CavalryArt {
  private g: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(16);
  }

  render(
    units: readonly RoyalCavalryUnit[],
    now: number,
    heroX: number,
    heroY: number,
    serenaPhase: SerenaGrudgePhase,
  ) {
    const g = this.g;
    g.clear();

    if (serenaPhase === "bind" || serenaPhase === "re-bind") {
      const pulse = 1 + Math.sin(now * 16) * 0.08;
      const r = 34 * pulse;
      g.lineStyle(3.2, 0x9ce8ff, 0.92);
      g.strokeCircle(heroX, heroY - 30, r);
      g.lineStyle(1.6, 0xfff3ca, 0.85);
      g.strokeCircle(heroX, heroY - 30, r * 0.72);
      // Floating crescent above trapped hero
      const cy = heroY - 78 + Math.sin(now * 8) * 3;
      g.fillStyle(0xbcf0ff, 0.92);
      g.fillCircle(heroX, cy, 8);
      g.fillStyle(0x101c30, 0.9);
      g.fillCircle(heroX + 4, cy - 2, 6);
    }

    for (const u of units) {
      if (u.phase === "defeated") continue;
      const f = u.facing;
      const flash = now < u.flashUntil;
      const bodyTint = flash ? 0xffffff : 0xc93a44;
      const horseTint = flash ? 0xffffff : 0x3b2d30;
      const armorTint = flash ? 0xffffff : 0xcad6e8;

      if (u.phase === "dismounted") {
        // Unhorsed staggering knight on one knee
        const y = u.y;
        g.fillStyle(0x090b10, 0.45);
        g.fillEllipse(u.x, y + 2, 46, 10);
        g.fillStyle(armorTint, 1);
        g.fillRoundedRect(u.x - 14, y - 40, 28, 36, 8);
        g.fillStyle(bodyTint, 1);
        g.fillTriangle(
          u.x - f * 8,
          y - 38,
          u.x - f * 30,
          y - 16,
          u.x - f * 6,
          y - 12,
        );
        g.fillStyle(0xfff08a, 0.95);
        g.fillCircle(u.x + Math.sin(now * 12) * 8, y - 52, 4);
        this.drawHpBar(u);
        continue;
      }

      const gallop =
        u.phase === "charge" ? Math.sin(now * 26) * 7 : Math.sin(now * 6) * 1.5;
      const bodyY = u.y - 34 + Math.abs(gallop) * 0.35;

      // Ground shadow
      g.fillStyle(0x080a0e, 0.5);
      g.fillEllipse(u.x, u.y + 2, 86, 13);

      // Horn telegraph ring
      if (u.phase === "horn") {
        const ringR = 26 + ((now - u.phaseAt) * 90) % 42;
        g.lineStyle(2.5, 0xffd25a, 0.88);
        g.strokeCircle(u.x + f * 18, bodyY - 22, ringR);
      }

      // Armored Warhorse legs
      g.lineStyle(5, horseTint, 1);
      g.lineBetween(u.x - 22, bodyY + 12, u.x - 26 - gallop, u.y);
      g.lineBetween(u.x - 8, bodyY + 14, u.x - 10 + gallop, u.y);
      g.lineBetween(u.x + 12, bodyY + 14, u.x + 14 - gallop, u.y);
      g.lineBetween(u.x + 24, bodyY + 12, u.x + 28 + gallop, u.y);

      // Horse torso + crimson barding + steel chamfron
      g.fillStyle(horseTint, 1);
      g.fillRoundedRect(u.x - 34, bodyY - 12, 68, 28, 12);
      g.fillStyle(bodyTint, 0.92);
      g.fillRoundedRect(u.x - 30, bodyY - 10, 60, 18, 8);
      g.fillStyle(horseTint, 1);
      g.fillRoundedRect(u.x + f * 22 - 8, bodyY - 30, 22, 24, 7);
      g.fillStyle(armorTint, 1);
      g.fillTriangle(
        u.x + f * 30,
        bodyY - 30,
        u.x + f * 44,
        bodyY - 16,
        u.x + f * 26,
        bodyY - 14,
      );

      // Mounted Knight Rider + Crimson Plume + Couching Lance
      g.fillStyle(armorTint, 1);
      g.fillRoundedRect(u.x - 11, bodyY - 40, 22, 32, 6);
      g.fillCircle(u.x + f * 2, bodyY - 46, 9);
      g.fillStyle(bodyTint, 1);
      g.fillTriangle(
        u.x + f * 2,
        bodyY - 54,
        u.x - f * 22,
        bodyY - 58,
        u.x - f * 14,
        bodyY - 44,
      );

      // Lance & Crimson Pennant
      const lanceTipX = u.x + f * (u.phase === "charge" ? 84 : 62);
      const lanceTipY = bodyY - (u.phase === "charge" ? 18 : 26);
      g.lineStyle(4, 0xe8edf5, 1);
      g.lineBetween(u.x - f * 18, bodyY - 20, lanceTipX, lanceTipY);
      g.fillStyle(0xff4757, 0.95);
      g.fillTriangle(
        lanceTipX - f * 14,
        lanceTipY,
        lanceTipX - f * 28,
        lanceTipY + 8,
        lanceTipX - f * 24,
        lanceTipY - 4,
      );

      this.drawHpBar(u);
    }
  }

  private drawHpBar(u: RoyalCavalryUnit) {
    const g = this.g;
    const w = 52;
    const x = u.x - w / 2;
    const y = u.phase === "dismounted" ? u.y - 64 : u.y - 98;
    const ratio = Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
    g.fillStyle(0x101318, 0.85);
    g.fillRect(x - 1, y - 1, w + 2, 6);
    g.fillStyle(u.phase === "dismounted" ? 0xffe066 : 0xff5e6c, 1);
    g.fillRect(x, y, w * ratio, 4);
  }
}
