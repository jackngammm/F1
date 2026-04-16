import type { TrackPoint } from "@/types";

// Generic oval circuit — used for all circuits without a custom path.
// Clean asymmetric oval in 1000×700 SVG space.
// Main straight on the right side running bottom→top (clockwise).
export const GENERIC_MAIN_PATH: TrackPoint[] = [
  // Start/finish — right straight, bottom to top
  { x: 710, y: 570 },
  { x: 710, y: 490 },
  { x: 710, y: 410 },
  { x: 710, y: 330 },
  { x: 710, y: 245 },
  // Top-right curve
  { x: 695, y: 192 },
  { x: 660, y: 158 },
  { x: 615, y: 143 },
  // Top straight
  { x: 550, y: 138 },
  { x: 500, y: 136 },
  { x: 450, y: 138 },
  { x: 385, y: 143 },
  // Top-left curve
  { x: 340, y: 158 },
  { x: 305, y: 192 },
  { x: 290, y: 245 },
  // Left straight
  { x: 290, y: 330 },
  { x: 290, y: 410 },
  { x: 290, y: 490 },
  { x: 290, y: 535 },
  // Bottom-left curve
  { x: 308, y: 575 },
  { x: 350, y: 594 },
  // Bottom straight
  { x: 420, y: 600 },
  { x: 500, y: 602 },
  { x: 580, y: 600 },
  // Bottom-right curve (pit entry zone)
  { x: 650, y: 594 },
  { x: 693, y: 577 },
  { x: 710, y: 570 },
];

// Pit lane parallel to main straight, offset 16 units to the right
export const GENERIC_PIT_LANE: TrackPoint[] = [
  { x: 726, y: 565 }, // entry
  { x: 726, y: 490 },
  { x: 726, y: 407 }, // pit boxes (midpoint)
  { x: 726, y: 325 },
  { x: 726, y: 253 }, // exit
];

export const GENERIC_PIT_ENTRY_PROGRESS = 0.870;
export const GENERIC_PIT_EXIT_PROGRESS  = 0.060;
export const GENERIC_PIT_BOX_POSITION   = 0.5;
export const GENERIC_PIT_SPEED          = 0.030;
export const GENERIC_PIT_STOP_DURATION  = 4.0;

// Driver order and default compound assignment for generated schedules
const DRIVER_ORDER = [
  "NOR","LEC","HAM","VER","PIA","RUS","ANT","ALO","SAI","HAD",
  "ALB","GAS","LAW","COL","STR","OCO","HUL","BEA","LIN","BOR","PER","BOT",
];
const PIT_COMPOUNDS = [
  "M","H","M","M","M","H","M","M","M","H",
  "M","H","M","M","M","M","H","M","M","M","M","M",
];

/**
 * Generate a default 22-driver pit schedule for a given circuit.
 * Pit window: laps 30%–42% of total laps, staggered evenly across drivers.
 */
export function generatePitSchedule(
  totalLaps: number
): Record<string, { pitLap: number; pitCompound: string }> {
  const start = Math.round(totalLaps * 0.30);
  const end   = Math.round(totalLaps * 0.42);
  return Object.fromEntries(
    DRIVER_ORDER.map((id, i) => [
      id,
      {
        pitLap: start + Math.round((i / (DRIVER_ORDER.length - 1)) * (end - start)),
        pitCompound: PIT_COMPOUNDS[i],
      },
    ])
  );
}
