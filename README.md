# strength-tools

Small, dependency-free JavaScript utilities for strength training
calculations: one-rep-max estimates, RPE-based intensity, barbell plate
loading, and volume load.

一个零依赖的 JavaScript 力量训练计算工具库：1RM 估算、RPE 强度换算、
杠铃片装载计算与训练容量统计。

## Install

```bash
npm install github:bslicrypto/strength-tools
```

## Usage

```js
import {
  estimateOneRepMax,
  percentageTable,
  plateLoad,
  rpeToPercent,
  trainingMax,
  volumeLoad,
  warmupSets,
  weightForReps,
} from "strength-tools";

estimateOneRepMax(100, 5);        // 116.67 (Epley)
estimateOneRepMax(100, 5, "brzycki"); // 112.5
weightForReps(140, 5);            // 120
rpeToPercent(8, 5);               // ≈ 0.81, i.e. about 81% of 1RM
plateLoad(102.5);                 // { perSide: [25, 15, 1.25], achievedWeight: 102.5, remainder: 0 }
volumeLoad([{ weight: 100, reps: 5, sets: 3 }]); // 1500
trainingMax(200);                 // 180 (90% of 1RM)
percentageTable(180, [65, 75, 85]);
// [{ percent: 65, weight: 117 }, { percent: 75, weight: 135 },
//  { percent: 85, weight: 153 }]
warmupSets(140);
// [{ weight: 20, reps: 10, ... }, { weight: 55, reps: 8, ... }, ...,
//  { weight: 130, reps: 1, ... }]
```

TypeScript type definitions are included.

All weights are unit-agnostic: pass kilograms or pounds consistently.

## Notes on the estimates

One-rep-max formulas and RPE conversions are approximations. They are useful
for planning training loads, not a substitute for coaching judgement or
medical advice. `rpeToPercent` uses a transparent Epley-based approximation
(reps performed + reps in reserve) rather than a proprietary chart, so its
behaviour is easy to reason about and test.

## Development

```bash
npm test
```

Node.js 18 or newer. No runtime or development dependencies.

## Roadmap

- [x] TypeScript type definitions
- [x] Percentage-based program tables
- [x] Warm-up set generator
- [ ] Exercise and muscle-group dataset with Chinese and English names
- [ ] RIR/RPE chart based on published tables

## License

MIT
