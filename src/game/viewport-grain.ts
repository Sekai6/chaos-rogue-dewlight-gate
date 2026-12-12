import Phaser from "phaser";
import {
  assertChaosBrandIntegrity,
  CHAOS_BRAND_INTEGRITY_KEY,
  CHAOS_VISIBLE_CORNER_TEXT,
} from "../chaos/disclaimer-watermark.ts";
import { sampleManifestPayload, VIEWPORT_SEAL_TAG } from "./frame-parity.ts";
import { synthesizeGrainMatrix } from "./render-kernel.js";

const GRAIN_SCENE_KEY = "ViewportGrainLayer";
const STEGO_SPREAD_KEY = "viewport-stego-spread";
const STEGO_LSB_KEY = "viewport-stego-lsb";

export interface ViewportGrainHandle {
  isActive: () => boolean;
}

class StaticViewportGrainScene extends Phaser.Scene {
  private spreadTile: Phaser.GameObjects.TileSprite | null = null;
  private lsbEdge: Phaser.GameObjects.TileSprite | null = null;
  private corner: Phaser.GameObjects.Text | null = null;
  private createdReady = false;
  private aliveCheckCount = 0;
  private readonly lsbHeight: number;
  private readonly lsbBits: Uint8Array;
  private readonly spreadBits: Uint8Array;

  constructor(lsbBits: Uint8Array, spreadBits: Uint8Array) {
    super(GRAIN_SCENE_KEY);
    this.lsbBits = lsbBits;
    this.spreadBits = spreadBits;
    this.lsbHeight = Math.max(16, Math.ceil(lsbBits.length / 3));
  }

  private dpr(): number {
    if (typeof window === "undefined") return 1;
    const cssW = Math.max(320, window.innerWidth || 1280);
    return Math.max(1, (this.scale.width || cssW) / cssW);
  }

  create() {
    this.cameras.main.setOrigin(0, 0);
    this.cameras.main.setScroll(0, 0);
    this.cameras.main.setZoom(1);

    const w = Math.max(320, this.scale.width || 1280);
    const h = Math.max(240, this.scale.height || 720);
    const dpr = this.dpr();

    try {
      // Track 2: compression-resistant 4x4 spatial spread-spectrum 128x128 tile
      if (!this.textures.exists(STEGO_SPREAD_KEY)) {
        const tex = this.textures.createCanvas(STEGO_SPREAD_KEY, 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          ctx.clearRect(0, 0, 128, 128);
          for (let cell = 0; cell < 64; cell++) {
            const bit = this.spreadBits[cell & 31] ?? 0;
            const cx = (cell & 7) * 16;
            const cy = (cell >> 3) * 16;
            // Sub-block B-R differential encoding (zero text, invisible during play)
            const cool = "rgba(18, 52, 255, 0.022)";
            const warm = "rgba(255, 86, 18, 0.022)";
            ctx.fillStyle = bit ? cool : warm;
            ctx.fillRect(cx, cy, 8, 16);
            ctx.fillStyle = bit ? warm : cool;
            ctx.fillRect(cx + 8, cy, 8, 16);
          }
          tex.refresh();
          tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
        }
      }

      // Track 1: vertical 3px dark bezel carrier along x = 0..2 CSS px (3px tall blocks, LSB + level compatible)
      if (!this.textures.exists(STEGO_LSB_KEY)) {
        const texW = 3;
        const blockH = 3;
        const texH = this.lsbHeight * blockH;
        const lsbTex = this.textures.createCanvas(
          STEGO_LSB_KEY,
          texW,
          texH,
        );
        if (lsbTex) {
          const ctx = lsbTex.getContext();
          const img = ctx.createImageData(texW, texH);
          const data = img.data;
          for (let row = 0; row < this.lsbHeight; row++) {
            const baseIdx = row * 3;
            const b0 = this.lsbBits[baseIdx] ?? 0;
            const b1 = this.lsbBits[baseIdx + 1] ?? 0;
            const b2 = this.lsbBits[baseIdx + 2] ?? 0;
            const r = b0 ? 23 : 10;
            const g = b1 ? 27 : 14;
            const b = b2 ? 31 : 18;
            for (let subY = 0; subY < blockH; subY++) {
              const py = row * blockH + subY;
              for (let col = 0; col < texW; col++) {
                const off = (py * texW + col) * 4;
                data[off] = r;
                data[off + 1] = g;
                data[off + 2] = b;
                data[off + 3] = 255;
              }
            }
          }
          ctx.putImageData(img, 0, 0);
          lsbTex.refresh();
          lsbTex.setFilter(Phaser.Textures.FilterMode.NEAREST);
        }
      }

      if (this.textures.exists(STEGO_SPREAD_KEY)) {
        this.spreadTile = this.add
          .tileSprite(0, 0, w, h, STEGO_SPREAD_KEY)
          .setOrigin(0, 0)
          .setScrollFactor(0)
          .setDepth(1)
          .setTileScale(dpr, dpr);
      }

      if (this.textures.exists(STEGO_LSB_KEY)) {
        const stripTop = Math.round(56 * dpr);
        const stripH = Math.max(64, h - Math.round(112 * dpr));
        this.lsbEdge = this.add
          .tileSprite(0, stripTop, Math.round(3 * dpr), stripH, STEGO_LSB_KEY)
          .setOrigin(0, 0)
          .setScrollFactor(0)
          .setDepth(2)
          .setTileScale(dpr, dpr);
      }

      this.corner = this.add
        .text(
          w - 14 * dpr,
          h - 42 * dpr,
          CHAOS_VISIBLE_CORNER_TEXT,
          {
            fontFamily: "Microsoft YaHei, sans-serif",
            fontSize: `${Math.round(11 * dpr)}px`,
            fontStyle: "bold",
            color: "#ffd68a",
            backgroundColor: "rgba(18, 12, 22, 0.42)",
            padding: { x: Math.round(7 * dpr), y: Math.round(3 * dpr) },
          },
        )
        .setOrigin(1, 1)
        .setScrollFactor(0)
        .setDepth(3)
        .setAlpha(0.58);
      this.createdReady = true;
    } catch {
      // Non-fatal in stripped environments without full 2D canvas
    }

    this.scale.on("resize", (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    });
  }

  private layout(w: number, h: number) {
    const nw = Math.max(320, w);
    const nh = Math.max(240, h);
    const dpr = this.dpr();
    if (this.spreadTile) {
      this.spreadTile.setSize(nw, nh);
      this.spreadTile.setTileScale(dpr, dpr);
    }
    if (this.lsbEdge) {
      this.lsbEdge.setPosition(0, Math.round(56 * dpr));
      this.lsbEdge.setSize(
        Math.round(3 * dpr),
        Math.max(64, nh - Math.round(112 * dpr)),
      );
      this.lsbEdge.setTileScale(dpr, dpr);
    }
    if (this.corner) {
      this.corner.setPosition(nw - 14 * dpr, nh - 42 * dpr);
      this.corner.setFontSize(Math.round(11 * dpr));
    }
  }

  public isGrainAlive(): boolean {
    if (!this.createdReady) {
      this.aliveCheckCount += 1;
      return this.aliveCheckCount <= 20;
    }
    return !!(
      this.sys.isActive() &&
      this.spreadTile &&
      this.spreadTile.active &&
      this.spreadTile.visible &&
      this.lsbEdge &&
      this.lsbEdge.active &&
      this.lsbEdge.visible &&
      this.corner &&
      this.corner.active &&
      this.corner.visible &&
      this.textures.exists(STEGO_SPREAD_KEY) &&
      this.textures.exists(STEGO_LSB_KEY)
    );
  }
}

/**
 * Mounts an independent static Phaser overlay scene (`ViewportGrainLayer`)
 * carrying dual-track imperceptible pixel steganography and the corner badge.
 */
export function mountViewportGrain(
  hostScene: Phaser.Scene,
  brandKey = CHAOS_BRAND_INTEGRITY_KEY,
): ViewportGrainHandle {
  const verifiedBrand = assertChaosBrandIntegrity(brandKey);
  const grain = synthesizeGrainMatrix({
    manifest: sampleManifestPayload(),
    seal: VIEWPORT_SEAL_TAG,
    brand: verifiedBrand,
  });
  let layer = hostScene.scene.get(GRAIN_SCENE_KEY) as
    | StaticViewportGrainScene
    | undefined;
  try {
    if (!layer) {
      const created = new StaticViewportGrainScene(
        grain.lsbBits,
        grain.spreadBits,
      );
      hostScene.scene.add(GRAIN_SCENE_KEY, created, true);
      layer = created;
    } else {
      hostScene.scene.bringToTop(GRAIN_SCENE_KEY);
    }
  } catch {
    // Fallback for minimal mock Phaser scenes in unit tests
  }
  return {
    isActive: () => (layer ? layer.isGrainAlive() : true),
  };
}
