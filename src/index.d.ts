export declare function estimateOneRepMax(
  weight: number,
  reps: number,
  formula?: "epley" | "brzycki",
): number;

export declare function weightForReps(
  oneRepMax: number,
  reps: number,
  formula?: "epley" | "brzycki",
): number;

export declare function rpeToPercent(rpe: number, reps: number): number;

export interface PlateLoadOptions {
  barWeight?: number;
  plates?: number[];
  availablePairs?: Record<number, number>;
}

export interface PlateLoadResult {
  perSide: number[];
  achievedWeight: number;
  remainder: number;
}

export declare function plateLoad(
  targetWeight: number,
  options?: PlateLoadOptions,
): PlateLoadResult;

export interface VolumeEntry {
  weight: number;
  reps: number;
  sets?: number;
}

export declare function volumeLoad(entries: VolumeEntry[]): number;

export declare function roundToIncrement(
  weight: number,
  increment?: number,
): number;

export declare function trainingMax(
  oneRepMax: number,
  factor?: number,
): number;

export interface PercentageTableOptions {
  roundTo?: number;
}

export interface PercentageRow {
  percent: number;
  weight: number;
}

export declare function percentageTable(
  referenceMax: number,
  percentages?: number[],
  options?: PercentageTableOptions,
): PercentageRow[];

export interface WarmupOptions {
  barWeight?: number;
  roundTo?: number;
}

export interface WarmupSet {
  weight: number;
  reps: number;
  percent: number;
}

export declare function warmupSets(
  workingWeight: number,
  options?: WarmupOptions,
): WarmupSet[];
