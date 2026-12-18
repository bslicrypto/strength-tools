import assert from "node:assert/strict";
import test from "node:test";

import {
  estimateOneRepMax,
  percentageTable,
  plateLoad,
  roundToIncrement,
  rpeToPercent,
  trainingMax,
  volumeLoad,
  warmupSets,
  weightForReps,
} from "../src/index.js";

const closeTo = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} !== ${expected}`);

test("estimateOneRepMax supports Epley and Brzycki", () => {
  closeTo(estimateOneRepMax(100, 5), 116.66666666666667);
  closeTo(estimateOneRepMax(100, 5, "brzycki"), 112.5);
  assert.equal(estimateOneRepMax(140, 1), 140);
});

test("weightForReps inverts the estimate", () => {
  closeTo(weightForReps(estimateOneRepMax(80, 8), 8), 80);
});

test("rpeToPercent decreases as reps in reserve increase", () => {
  assert.ok(rpeToPercent(10, 5) > rpeToPercent(8, 5));
  closeTo(rpeToPercent(10, 1), 30 / 31);
});

test("plateLoad loads each side greedily", () => {
  assert.deepEqual(plateLoad(100), {
    perSide: [25, 15],
    achievedWeight: 100,
    remainder: 0,
  });
  assert.deepEqual(plateLoad(102.5).perSide, [25, 15, 1.25]);
});

test("plateLoad respects limited plate pairs and reports the remainder", () => {
  const result = plateLoad(100, { availablePairs: { 25: 0, 20: 1 } });
  assert.deepEqual(result.perSide, [20, 15, 5]);
  assert.equal(result.achievedWeight, 100);
});

test("volumeLoad sums weight, reps and sets", () => {
  assert.equal(
    volumeLoad([
      { weight: 100, reps: 5, sets: 3 },
      { weight: 60, reps: 10 },
    ]),
    2100,
  );
});

test("invalid input is rejected", () => {
  assert.throws(() => estimateOneRepMax(0, 5), RangeError);
  assert.throws(() => rpeToPercent(11, 5), RangeError);
  assert.throws(() => plateLoad(10), RangeError);
});

test("roundToIncrement rounds to loadable steps", () => {
  assert.equal(roundToIncrement(101), 100);
  assert.equal(roundToIncrement(101.3), 102.5);
  assert.equal(roundToIncrement(101.3, 5), 100);
  assert.equal(roundToIncrement(103, 5), 105);
});

test("trainingMax and percentageTable support percentage programs", () => {
  assert.equal(trainingMax(200), 180);
  assert.deepEqual(percentageTable(180, [65, 75, 85]), [
    { percent: 65, weight: 117 },
    { percent: 75, weight: 135 },
    { percent: 85, weight: 153 },
  ]);
  assert.deepEqual(percentageTable(182.5, [85], { roundTo: 2.5 }), [
    { percent: 85, weight: 155 },
  ]);
});

test("warmupSets ramps up without exceeding the working weight", () => {
  const sets = warmupSets(140);
  assert.deepEqual(
    sets.map(({ weight, reps }) => [weight, reps]),
    [
      [20, 10],
      [55, 8],
      [77.5, 5],
      [97.5, 3],
      [115, 2],
      [130, 1],
    ],
  );
  assert.ok(sets.every((set) => set.weight < 140));
});
