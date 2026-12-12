import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BOONS,
  BOON_IDS,
  SYNERGIES,
  SYNERGY_IDS,
  chaosActiveSynergies,
  pendingSynergyFor,
  computeChaosBoonStats,
  pickChaosOocBoonChoices,
} from "../src/boons.ts";

test("16 项晨露祝福（含 4 项 CHAOS 祝福）与 6 组双祝福羁绊元数据齐全合法", () => {
  assert.equal(BOON_IDS.length, 16);
  assert.equal(Object.keys(BOONS).length, 16);
  for (const id of BOON_IDS) {
    const def = BOONS[id];
    assert.equal(def.id, id);
    assert.ok(def.name.length > 0);
    assert.ok(def.tag.length > 0);
    assert.ok(def.summary.length > 0);
    assert.match(def.accent, /^#[0-9a-f]{6}$/i);
  }
  assert.equal(SYNERGY_IDS.length, 6);
  assert.equal(Object.keys(SYNERGIES).length, 6);
  for (const sid of SYNERGY_IDS) {
    const s = SYNERGIES[sid];
    assert.equal(s.requires.length, 2);
    assert.ok(BOON_IDS.includes(s.requires[0]));
    assert.ok(BOON_IDS.includes(s.requires[1]));
    assert.ok(s.name.length > 0 && s.summary.length > 0);
  }
});

test("pickBoonChoices 返回不重复未拥有祝福，集齐后返回空数组", () => {
  const first = pickChaosOocBoonChoices([], 42, 3);
  assert.equal(first.length, 3);
  assert.equal(new Set(first.map((b) => b.id)).size, 3);

  const second = pickChaosOocBoonChoices(
    first.map((b) => b.id),
    99,
    3,
  );
  assert.equal(second.length, 3);
  for (const b of second) {
    assert.ok(!first.some((f) => f.id === b.id));
  }

  assert.deepEqual(pickChaosOocBoonChoices([...BOON_IDS], 7, 3), []);
});

test("computeBoonStats 与双祝福共鸣羁绊正确生效", () => {
  const base = computeChaosBoonStats([]);
  assert.equal(base.maxHp, 5);
  assert.equal(base.maxAirJumps, 1);
  assert.equal(base.dashCooldown, 0.7);
  assert.equal(base.skillCostScale, 1);
  assert.equal(base.bindCost, 25);
  assert.equal(base.riposteBonus, 1);
  assert.equal(base.energyRegenMultiplier, 1);
  assert.equal(chaosActiveSynergies([]).length, 0);

  assert.equal(
    pendingSynergyFor(["wind-feather"], "aerial-grace")?.id,
    "sky-dancer",
  );
  assert.equal(pendingSynergyFor(["wind-feather"], "heavy-cleave"), undefined);

  const built = computeChaosBoonStats(
    [
      "wind-feather",
      "aerial-grace",
      "mirror-riposte",
      "bullet-reflect",
      "light-dance",
      "dew-vitality",
      "streak-frenzy",
      "spore-chain",
      "vine-siphon",
      "prism-echo",
    ],
    { beads: 40, prisms: 5, seals: 3 },
  );
  assert.equal(built.maxHp, 7);
  assert.equal(built.maxAirJumps, 2);
  assert.equal(built.dashCooldown, 0.43);
  assert.equal(built.skillCostScale, 0.65);
  assert.equal(built.skillHitCooldownRefund, 1.0);
  assert.equal(built.bindCost, 12);
  assert.equal(built.riposteBonus, 3);
  assert.equal(built.reflectBonusDamage, 3);
  assert.equal(built.aerialBonusDamage, 2);
  assert.equal(built.synergySkyDancer, true);
  assert.equal(built.synergyMirrorVolley, true);
  assert.equal(built.synergyPetalStorm, true);
  assert.equal(built.synergyEternalDew, true);
  assert.equal(built.sporeExplosionRadius, 225);
  assert.ok(
    chaosActiveSynergies([
      "wind-feather",
      "aerial-grace",
      "mirror-riposte",
      "bullet-reflect",
    ]).some((s) => s.id === "sky-dancer"),
  );
});
