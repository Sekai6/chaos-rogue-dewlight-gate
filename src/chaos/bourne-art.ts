import type Phaser from "phaser";
import {
  TOWN_MANOR_BASEMENT_Y,
  TOWN_NPC_PLACEMENTS,
  type TownPlane,
} from "../town/level.ts";
import {
  TOWN_NPC_IDENTITY_META,
  type BourneRuntime,
} from "./bourne-madness.ts";

export interface BourneArtContext {
  scene: Phaser.Scene;
  inTown: boolean;
  plane: TownPlane;
  heroX: number;
  heroY: number;
  clock: number;
  scibSuspicion: number;
  runtime: BourneRuntime;
}

export class BourneArtRenderer {
  private readonly g: Phaser.GameObjects.Graphics;
  private readonly officeLabel: Phaser.GameObjects.Text;
  private readonly whisperBubble: Phaser.GameObjects.Text;
  private readonly shadowBadge: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(21);
    this.officeLabel = scene.add
      .text(-4120, TOWN_MANOR_BASEMENT_Y - 142, "SCIB · 西维反情报局", {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#ffd98a",
        backgroundColor: "rgba(17, 24, 39, 0.88)",
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(22)
      .setVisible(false);

    this.whisperBubble = scene.add
      .text(0, 0, "", {
        fontFamily: "system-ui, sans-serif",
        fontSize: "11px",
        color: "#e2f1ff",
        backgroundColor: "rgba(14, 21, 37, 0.88)",
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(24)
      .setVisible(false);

    this.shadowBadge = scene.add
      .text(0, 0, "🕵 SCIB 便衣记录中…", {
        fontFamily: "system-ui, sans-serif",
        fontSize: "11px",
        color: "#f8d57e",
        backgroundColor: "rgba(22, 18, 12, 0.86)",
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(23)
      .setVisible(false);
  }

  update(ctx: BourneArtContext): void {
    this.g.clear();
    if (!ctx.inTown) {
      this.officeLabel.setVisible(false);
      this.whisperBubble.setVisible(false);
      this.shadowBadge.setVisible(false);
      return;
    }

    // 1. SCIB Manor Basement Office corkboard + red string dossier board
    if (ctx.plane === "manor") {
      const bx = -4120;
      const by = TOWN_MANOR_BASEMENT_Y;
      this.officeLabel.setVisible(true);
      this.g.fillStyle(0x2a1d14, 0.92);
      this.g.lineStyle(2, 0xc99c4a, 0.88);
      this.g.fillRect(bx - 56, by - 104, 112, 58);
      this.g.strokeRect(bx - 56, by - 104, 112, 58);

      // Index cards + red conspiracy strings
      this.g.fillStyle(0xf2e8cf, 0.92);
      this.g.fillRect(bx - 46, by - 96, 22, 16);
      this.g.fillRect(bx - 8, by - 88, 22, 16);
      this.g.fillRect(bx + 26, by - 95, 22, 16);
      this.g.lineStyle(1.4, 0xe84a5f, 0.92);
      this.g.lineBetween(bx - 35, by - 88, bx + 3, by - 80);
      this.g.lineBetween(bx + 3, by - 80, bx + 37, by - 87);
      this.g.lineBetween(bx - 35, by - 88, bx + 37, by - 87);

      // Desk lamp glow
      this.g.fillStyle(0xffd27a, 0.2);
      this.g.fillCircle(bx - 22, by - 26, 36);
    } else {
      this.officeLabel.setVisible(false);
    }

    // 2. Tavern brawl visual sparks
    if (
      ctx.plane === "tavern" &&
      ctx.clock < ctx.runtime.brawlBubbleUntil
    ) {
      const tx = -2910;
      const ty = 1260 - 72;
      const pulse = 0.5 + 0.5 * Math.sin(ctx.clock * 14);
      this.g.lineStyle(2.4, 0xff5a7a, 0.85);
      this.g.strokeCircle(tx, ty, 24 + pulse * 10);
      this.g.lineStyle(2.4, 0x62d5ff, 0.85);
      this.g.strokeCircle(tx + 46, ty, 24 + (1 - pulse) * 10);
    }

    // 3. Nearest suspicious town NPC whisper tell bubble
    let nearest: { x: number; y: number; text: string; exposed: boolean } | null =
      null;
    let bestD = 220;
    for (const assign of ctx.runtime.npcIdentities) {
      if (assign.role === "ordinary") continue;
      const npc = TOWN_NPC_PLACEMENTS.find((p) => p.id === assign.npcId);
      if (!npc || npc.plane !== ctx.plane) continue;
      const d = Math.hypot(npc.x - ctx.heroX, npc.y - ctx.heroY);
      if (d < bestD) {
        bestD = d;
        const meta = TOWN_NPC_IDENTITY_META[assign.role];
        nearest = {
          x: npc.x,
          y: npc.y - 84,
          text: assign.exposed
            ? `【已识破 · ${meta.shortBadge}】`
            : meta.hintBubble,
          exposed: assign.exposed,
        };
      }
    }

    if (nearest) {
      this.whisperBubble
        .setPosition(nearest.x, nearest.y - Math.sin(ctx.clock * 3) * 2.5)
        .setText(nearest.text)
        .setColor(nearest.exposed ? "#ffd37a" : "#d9f0ff")
        .setVisible(true);
    } else {
      this.whisperBubble.setVisible(false);
    }

    // 4. SCIB undercover tail silhouette when suspicion >= 30
    if (ctx.scibSuspicion >= 30) {
      const sx = ctx.heroX - 96;
      const sy = ctx.heroY;
      this.g.fillStyle(0x1f2a3c, 0.88);
      this.g.fillTriangle(sx, sy - 54, sx - 13, sy, sx + 13, sy);
      this.g.fillStyle(0xd9c28c, 0.9);
      this.g.fillCircle(sx, sy - 58, 7);
      this.shadowBadge.setPosition(sx, sy - 70).setVisible(true);
    } else {
      this.shadowBadge.setVisible(false);
    }
  }

  destroy(): void {
    this.g.destroy();
    this.officeLabel.destroy();
    this.whisperBubble.destroy();
    this.shadowBadge.destroy();
  }
}
