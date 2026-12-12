import type Phaser from "phaser";
import type { SampledGhostPose } from "./phantom-chronicles.ts";

/** Render translucent asynchronous speedrun ghost without obscuring Boss red telegraphs. */
export function drawGhostPhantom(
  gfx: Phaser.GameObjects.Graphics,
  pose: SampledGhostPose | null,
  now: number,
  reduced: boolean,
): void {
  gfx.clear();
  if (!pose) {
    gfx.setVisible(false);
    return;
  }
  gfx.setVisible(true);

  const { x, y, facing, actionCode } = pose;
  const hover = reduced ? 0 : Math.sin(now * 5.2) * 2.5;
  const bobY = y + hover;
  const alphaMain = pose.done ? 0.24 : 0.48;

  // Soft etheric foot aura
  gfx.fillStyle(0x64f0ff, alphaMain * 0.26);
  gfx.fillEllipse(x, y + 2, 34, 9);

  // Translucent cloak silhouette
  gfx.fillStyle(0x52e0ff, alphaMain * 0.45);
  gfx.lineStyle(1.4, 0x9df7ff, alphaMain * 0.85);
  gfx.beginPath();
  gfx.moveTo(x - facing * 12, bobY);
  gfx.lineTo(x - facing * 8, bobY - 34);
  gfx.lineTo(x + facing * 10, bobY - 36);
  gfx.lineTo(x + facing * 14, bobY - 4);
  gfx.closePath();
  gfx.fillPath();
  gfx.strokePath();

  // Hooded lantern head
  gfx.fillStyle(0xffe6a3, alphaMain * 0.72);
  gfx.fillCircle(x + facing * 2, bobY - 42, 7.5);
  gfx.lineStyle(1.2, 0x8ef5ff, alphaMain * 0.9);
  gfx.strokeCircle(x + facing * 2, bobY - 42, 8.5);

  // Ethereal blade line (glows stronger on attack / skill / parry)
  const isSkillOrAtk = actionCode >= 3 && actionCode <= 7;
  const bladeLen = isSkillOrAtk ? 28 : 19;
  const bladeAngle = isSkillOrAtk ? -0.35 : 0.25;
  const tipX = x + facing * (12 + Math.cos(bladeAngle) * bladeLen);
  const tipY = bobY - 26 + Math.sin(bladeAngle) * bladeLen;
  gfx.lineStyle(isSkillOrAtk ? 2.6 : 1.6, isSkillOrAtk ? 0xffdf88 : 0x7ef5ff, alphaMain);
  gfx.beginPath();
  gfx.moveTo(x + facing * 8, bobY - 24);
  gfx.lineTo(tipX, tipY);
  gfx.strokePath();

  // Action ring cue (parry / dash / skill)
  if (actionCode > 0 && !reduced) {
    const ringCol =
      actionCode === 4
        ? 0xffe488
        : actionCode >= 5 && actionCode <= 7
          ? 0x7cf5ff
          : 0x9ef0bd;
    gfx.lineStyle(1.8, ringCol, alphaMain * 0.9);
    gfx.strokeCircle(x, bobY - 26, 22 + Math.sin(now * 10) * 3);
  }
}
