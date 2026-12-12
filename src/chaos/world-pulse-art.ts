import type Phaser from "phaser";
import type { DeathHotspotRow } from "./cloud-malpractice.ts";
import type { EpitaphZone, WorldEpitaphRow } from "./world-pulse.ts";

export interface ActiveHotspotHint {
  hotspot: DeathHotspotRow;
  anchorX: number;
  anchorY: number;
}

export interface ActiveGravestoneHint {
  epitaph: WorldEpitaphRow;
  anchorX: number;
  anchorY: number;
}

const ZONE_ANCHORS: Readonly<
  Record<EpitaphZone, readonly { x: number; y: number }[]>
> = {
  garden: [
    { x: 260, y: 1120 },
    { x: 520, y: 1120 },
    { x: 980, y: 1120 },
  ],
  town: [
    { x: -1620, y: 1190 },
    { x: -2420, y: 1190 },
    { x: -3550, y: 1190 },
  ],
  manor: [
    { x: -4010, y: 1190 },
    { x: -4320, y: 1190 },
  ],
  outland: [
    { x: 41350, y: 1100 },
    { x: 42150, y: 1100 },
  ],
};

export function resolveCurrentEpitaphZone(
  heroX: number,
  inTown: boolean,
  inOutland: boolean,
  townPlane: string,
): EpitaphZone {
  if (inOutland) return "outland";
  if (inTown && townPlane === "manor") return "manor";
  if (inTown) return "town";
  return heroX < 0 ? "town" : "garden";
}

export function pickZoneGravestones(
  epitaphs: readonly WorldEpitaphRow[],
  heroX: number,
  inTown: boolean,
  inOutland: boolean,
  townPlane: string,
): Array<{ epitaph: WorldEpitaphRow; x: number; y: number }> {
  if (!epitaphs.length) return [];
  const zone = resolveCurrentEpitaphZone(heroX, inTown, inOutland, townPlane);
  const anchors = ZONE_ANCHORS[zone];
  const zoneMatches = epitaphs.filter((e) => e.zone === zone);
  const list = (zoneMatches.length > 0 ? zoneMatches : epitaphs).slice(
    0,
    anchors.length,
  );
  return list.map((ep, idx) => {
    const fallback = anchors[idx % anchors.length]!;
    const x =
      zoneMatches.length > 0 && Number.isFinite(ep.x) && Math.abs(ep.x - fallback.x) < 1600
        ? ep.x
        : fallback.x;
    return {
      epitaph: ep,
      x,
      y: fallback.y,
    };
  });
}

export function findNearbyMistGravestone(
  epitaphs: readonly WorldEpitaphRow[],
  heroX: number,
  heroY: number,
  inTown: boolean,
  inOutland: boolean,
  townPlane: string,
): ActiveGravestoneHint | null {
  const placed = pickZoneGravestones(
    epitaphs,
    heroX,
    inTown,
    inOutland,
    townPlane,
  );
  let best: ActiveGravestoneHint | null = null;
  let bestDist = 110;
  for (const item of placed) {
    const d = Math.hypot(heroX - item.x, heroY - item.y);
    if (d < bestDist) {
      bestDist = d;
      best = {
        epitaph: item.epitaph,
        anchorX: item.x,
        anchorY: item.y,
      };
    }
  }
  return best;
}

export function drawMistGravestones(
  gfx: Phaser.GameObjects.Graphics,
  epitaphs: readonly WorldEpitaphRow[],
  heroX: number,
  heroY: number,
  now: number,
  inTown: boolean,
  inOutland: boolean,
  townPlane: string,
): ActiveGravestoneHint | null {
  const placed = pickZoneGravestones(
    epitaphs,
    heroX,
    inTown,
    inOutland,
    townPlane,
  );
  let nearby: ActiveGravestoneHint | null = null;
  let bestDist = 110;

  for (const item of placed) {
    const { x, y, epitaph } = item;
    const dist = Math.hypot(heroX - x, heroY - y);
    const isNear = dist < 110;
    if (isNear && dist < bestDist) {
      bestDist = dist;
      nearby = { epitaph, anchorX: x, anchorY: y };
    }

    const pulse = 0.65 + 0.35 * Math.sin(now * 2.4 + x * 0.02);

    // Base mist halo
    gfx.fillStyle(isNear ? 0xffe49c : 0xaadfff, isNear ? 0.2 : 0.1 * pulse);
    gfx.fillEllipse(x, y - 2, 42, 11);

    // Tombstone slab
    gfx.fillStyle(0x2a3444, 0.72);
    gfx.lineStyle(1.4, isNear ? 0xffdf88 : 0x9ac6dc, isNear ? 0.95 : 0.65);
    gfx.beginPath();
    gfx.moveTo(x - 10, y);
    gfx.lineTo(x - 10, y - 24);
    gfx.lineTo(x - 4, y - 34);
    gfx.lineTo(x + 4, y - 34);
    gfx.lineTo(x + 10, y - 24);
    gfx.lineTo(x + 10, y);
    gfx.closePath();
    gfx.fillPath();
    gfx.strokePath();

    // Glowing rune sigil
    gfx.lineStyle(1.5, isNear ? 0xfff0aa : 0x9de6ff, 0.85 * pulse);
    gfx.beginPath();
    gfx.moveTo(x, y - 27);
    gfx.lineTo(x, y - 13);
    gfx.moveTo(x - 4.5, y - 22);
    gfx.lineTo(x + 4.5, y - 22);
    gfx.strokePath();

    // Floating soul fireflies
    for (let i = 0; i < 3; i++) {
      const mx = x + Math.sin(now * 1.9 + i * 2.1) * 14;
      const my = y - 14 - ((now * 12 + i * 9) % 24);
      gfx.fillStyle(isNear ? 0xffe999 : 0x9deeff, 0.68 * pulse);
      gfx.fillCircle(mx, my, 1.8);
    }
  }

  return nearby;
}

export function drawDeathHotspotSigns(
  gfx: Phaser.GameObjects.Graphics,
  hotspots: readonly DeathHotspotRow[],
  heroX: number,
  heroY: number,
  now: number,
  inTown: boolean,
  inOutland: boolean,
  townPlane: string,
): ActiveHotspotHint | null {
  if (!hotspots.length) return null;
  const zone = resolveCurrentEpitaphZone(heroX, inTown, inOutland, townPlane);
  const anchors = ZONE_ANCHORS[zone];
  const zoneMatches = hotspots.filter((h) => h.zone === zone).slice(0, 4);
  if (!zoneMatches.length) return null;

  let nearby: ActiveHotspotHint | null = null;
  let bestDist = 115;

  for (let i = 0; i < zoneMatches.length; i += 1) {
    const hs = zoneMatches[i]!;
    const fallback = anchors[i % anchors.length]!;
    const x =
      Number.isFinite(hs.bucketX) && Math.abs(hs.bucketX - fallback.x) < 1800
        ? hs.bucketX
        : fallback.x;
    const y = fallback.y;
    const dist = Math.hypot(heroX - x, heroY - y);
    const isNear = dist < 115;
    if (isNear && dist < bestDist) {
      bestDist = dist;
      nearby = { hotspot: hs, anchorX: x, anchorY: y };
    }

    const flicker = 0.65 + 0.35 * Math.sin(now * 4.2 + x * 0.03);
    gfx.fillStyle(0xff6b57, isNear ? 0.22 : 0.1 * flicker);
    gfx.fillEllipse(x, y - 2, 46, 12);

    // Wooden post & hazard board
    gfx.fillStyle(0x4b2c20, 0.9);
    gfx.fillRect(x - 2, y - 34, 4, 34);
    gfx.fillStyle(0x3a1c1a, 0.92);
    gfx.lineStyle(1.4, isNear ? 0xffcb74 : 0xff7b66, isNear ? 0.95 : 0.72);
    gfx.fillRoundedRect(x - 14, y - 48, 28, 17, 3);
    gfx.strokeRoundedRect(x - 14, y - 48, 28, 17, 3);

    // Exclamation mark inside warning sign
    gfx.fillStyle(isNear ? 0xffe494 : 0xff9d84, 0.95 * flicker);
    gfx.fillRect(x - 1.2, y - 45, 2.4, 7.5);
    gfx.fillCircle(x, y - 35, 1.5);
  }

  return nearby;
}
