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

/**
 * Round a weight to the nearest loadable increment.
 *
 * @param {number} weight Weight to round.
 * @param {number} [increment=2.5] Smallest loadable step, e.g. 2.5 kg total
 *   with a pair of 1.25 kg plates, or 5 lb with a pair of 2.5 lb plates.
 * @returns {number} Rounded weight.
 */
export function roundToIncrement(weight, increment = 2.5) {
  assertPositive("weight", weight);
  assertPositive("increment", increment);
  return Math.round(weight / increment) * increment;
}

/**
 * Training max: a deliberately submaximal reference load that percentage
 * programs are based on, commonly 90% of a true one-rep max.
 *
 * @param {number} oneRepMax Known or estimated one-rep max.
 * @param {number} [factor=0.9] Fraction of the one-rep max to use.
 * @returns {number} Training max in the same unit as `oneRepMax`.
 */
export function trainingMax(oneRepMax, factor = 0.9) {
  assertPositive("oneRepMax", oneRepMax);
  if (!Number.isFinite(factor) || factor <= 0 || factor > 1) {
    throw new RangeError("factor must be between 0 and 1");
  }
  return oneRepMax * factor;
}

/**
 * Percentage table for a reference load, e.g. for percentage-based programs.
 *
 * @param {number} referenceMax One-rep max or training max.
 * @param {number[]} [percentages] Percentages to tabulate.
 * @param {object} [options]
 * @param {number} [options.roundTo] Round each weight to this increment.
 * @returns {Array<{percent: number, weight: number}>}
 */
export function percentageTable(
  referenceMax,
  percentages = [50, 60, 70, 75, 80, 85, 90, 95, 100],
  options = {},
) {
  assertPositive("referenceMax", referenceMax);
  if (!Array.isArray(percentages) || percentages.length === 0) {
    throw new TypeError("percentages must be a non-empty array");
  }
  return percentages.map((percent) => {
    if (!Number.isFinite(percent) || percent <= 0 || percent > 150) {
      throw new RangeError("percentages must be between 0 and 150");
    }
    const raw = (referenceMax * percent) / 100;
    return {
      percent,
      weight: options.roundTo ? roundToIncrement(raw, options.roundTo) : raw,
    };
  });
}

/**
 * Generate a simple ramp of warm-up sets up to a working weight.
 * Percentages and reps shrink as the load approaches the working weight;
 * weights are rounded to a loadable increment and never exceed it.
 *
 * @param {number} workingWeight Top working weight for the session.
 * @param {object} [options]
 * @param {number} [options.barWeight=20] Empty-bar weight, used as the
 *   first set when it is below the first percentage step.
 * @param {number} [options.roundTo=2.5] Loadable increment for rounding.
 * @returns {Array<{weight: number, reps: number, percent: number}>}
 */
export function warmupSets(workingWeight, options = {}) {
  const { barWeight = 20, roundTo = 2.5 } = options;
  assertPositive("workingWeight", workingWeight);
  assertPositive("barWeight", barWeight);
  assertPositive("roundTo", roundTo);

  const scheme = [
    { percent: 40, reps: 8 },
    { percent: 55, reps: 5 },
    { percent: 70, reps: 3 },
    { percent: 82.5, reps: 2 },
    { percent: 92.5, reps: 1 },
  ];

  const sets = [];
  if (barWeight < workingWeight * 0.4) {
    sets.push({ weight: barWeight, reps: 10, percent: Math.round((barWeight / workingWeight) * 1000) / 10 });
  }
  for (const { percent, reps } of scheme) {
    const weight = Math.min(
      roundToIncrement((workingWeight * percent) / 100, roundTo),
      workingWeight,
    );
    if (weight <= barWeight && sets.length > 0) continue;
    if (sets.length > 0 && weight <= sets[sets.length - 1].weight) continue;
    sets.push({ weight, reps, percent });
  }
  return sets;
}
