function assertPositive(name, value) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number`);
  }
}

function assertReps(reps) {
  if (!Number.isInteger(reps) || reps < 1) {
    throw new RangeError("reps must be a positive integer");
  }
}

/**
 * Estimate a one-rep max from a submaximal set.
 *
 * @param {number} weight Weight lifted, in any consistent unit.
 * @param {number} reps Completed repetitions.
 * @param {"epley" | "brzycki"} [formula="epley"] Estimation formula.
 * @returns {number} Estimated one-rep max in the same unit as `weight`.
 */
export function estimateOneRepMax(weight, reps, formula = "epley") {
  assertPositive("weight", weight);
  assertReps(reps);
  if (reps === 1) return weight;

  if (formula === "epley") return weight * (1 + reps / 30);
  if (formula === "brzycki") {
    if (reps >= 37) throw new RangeError("brzycki is undefined for 37 or more reps");
    return (weight * 36) / (37 - reps);
  }
  throw new RangeError(`unknown formula: ${formula}`);
}

/**
 * Estimate the load for a target rep count from a known one-rep max.
 *
 * @param {number} oneRepMax Known or estimated one-rep max.
 * @param {number} reps Target repetitions.
 * @param {"epley" | "brzycki"} [formula="epley"] Estimation formula.
 * @returns {number} Estimated working weight.
 */
export function weightForReps(oneRepMax, reps, formula = "epley") {
  assertPositive("oneRepMax", oneRepMax);
  assertReps(reps);
  if (reps === 1) return oneRepMax;

  if (formula === "epley") return oneRepMax / (1 + reps / 30);
  if (formula === "brzycki") {
    if (reps >= 37) throw new RangeError("brzycki is undefined for 37 or more reps");
    return (oneRepMax * (37 - reps)) / 36;
  }
  throw new RangeError(`unknown formula: ${formula}`);
}

/**
 * Approximate intensity as a fraction of one-rep max for a set taken to a
 * given RPE. RPE 10 means no reps in reserve; RPE 8 means roughly two.
 * This is a transparent Epley-based approximation, not a coaching prescription.
 *
 * @param {number} rpe Rating of perceived exertion, from 1 to 10.
 * @param {number} reps Repetitions performed.
 * @returns {number} Fraction of one-rep max, e.g. 0.85 for 85%.
 */
export function rpeToPercent(rpe, reps) {
  if (!Number.isFinite(rpe) || rpe < 1 || rpe > 10) {
    throw new RangeError("rpe must be between 1 and 10");
  }
  assertReps(reps);
  const effectiveReps = reps + (10 - rpe);
  return 1 / (1 + effectiveReps / 30);
}

/**
 * Work out which plates to put on each side of a barbell.
 * Greedy loading with the plates supplied; unlimited pairs are assumed
 * unless `availablePairs` limits a denomination.
 *
 * @param {number} targetWeight Total target weight including the bar.
 * @param {object} [options]
 * @param {number} [options.barWeight=20] Bar weight.
 * @param {number[]} [options.plates] Plate denominations available per side.
 * @param {Record<number, number>} [options.availablePairs] Max pairs per denomination.
 * @returns {{perSide: number[], achievedWeight: number, remainder: number}}
 */
export function plateLoad(targetWeight, options = {}) {
  const {
    barWeight = 20,
    plates = [25, 20, 15, 10, 5, 2.5, 1.25],
    availablePairs = {},
  } = options;

  assertPositive("targetWeight", targetWeight);
  assertPositive("barWeight", barWeight);
  if (targetWeight < barWeight) {
    throw new RangeError("targetWeight cannot be below barWeight");
  }

  let remainingPerSide = (targetWeight - barWeight) / 2;
  const perSide = [];

  for (const plate of [...plates].sort((a, b) => b - a)) {
    assertPositive("plate", plate);
    const maxPairs = availablePairs[plate] ?? Infinity;
    let used = 0;
    while (remainingPerSide + 1e-9 >= plate && used < maxPairs) {
      perSide.push(plate);
      remainingPerSide -= plate;
      used += 1;
    }
  }

  const loadedPerSide = perSide.reduce((sum, plate) => sum + plate, 0);
  return {
    perSide,
    achievedWeight: barWeight + loadedPerSide * 2,
    remainder: Math.round(remainingPerSide * 2 * 1e9) / 1e9,
  };
}

/**
 * Total volume load for a list of sets.
 *
 * @param {Array<{weight: number, reps: number, sets?: number}>} entries
 * @returns {number} Sum of weight × reps × sets.
 */
export function volumeLoad(entries) {
  if (!Array.isArray(entries)) throw new TypeError("entries must be an array");
  return entries.reduce((total, { weight, reps, sets = 1 }) => {
    assertPositive("weight", weight);
    assertReps(reps);
    if (!Number.isInteger(sets) || sets < 1) {
      throw new RangeError("sets must be a positive integer");
    }
    return total + weight * reps * sets;
  }, 0);
}
