import type { TrackPoint, CircuitDefinition } from "@/types";

// Bahrain International Circuit — stylized layout in 1000×700 viewBox.
// ~50 smooth points. Quality over geographic precision: cars must glide, not stutter.
// Circuit flows clockwise. Start/finish straight on the right side.
export const BAHRAIN_MAIN_PATH: TrackPoint[] = [
  // Start/finish straight (right side, going right→up)
  { x: 720, y: 560 },
  { x: 760, y: 555 },
  { x: 800, y: 548 },
  { x: 830, y: 535 },

  // Turn 1 – sweeping right-hander entry
  { x: 855, y: 515 },
  { x: 868, y: 490 },
  { x: 870, y: 460 },

  // Turn 2 – hairpin apex
  { x: 862, y: 430 },
  { x: 845, y: 410 },
  { x: 820, y: 400 },

  // Turn 3 – short straight then left
  { x: 790, y: 398 },
  { x: 760, y: 400 },
  { x: 735, y: 412 },

  // Turn 4 – right-hander, opening onto back straight
  { x: 715, y: 430 },
  { x: 700, y: 450 },
  { x: 690, y: 470 },
  { x: 685, y: 490 },

  // Back straight (going left across top)
  { x: 660, y: 340 },
  { x: 590, y: 295 },
  { x: 510, y: 270 },
  { x: 430, y: 258 },
  { x: 350, y: 255 },
  { x: 270, y: 260 },

  // Turn 8 – chicane entry (left-side)
  { x: 215, y: 278 },
  { x: 185, y: 305 },
  { x: 175, y: 335 },

  // Turn 9 – chicane exit
  { x: 182, y: 365 },
  { x: 200, y: 388 },
  { x: 225, y: 400 },

  // Turns 10–11 – sweeping left arc
  { x: 210, y: 430 },
  { x: 195, y: 460 },
  { x: 190, y: 495 },
  { x: 200, y: 525 },

  // Turn 12 – tightening right-hander
  { x: 225, y: 550 },
  { x: 258, y: 568 },
  { x: 295, y: 575 },

  // Turn 13 – final corner entry
  { x: 340, y: 572 },
  { x: 385, y: 568 },
  { x: 430, y: 562 },

  // Turn 14 – final corner apex
  { x: 475, y: 558 },
  { x: 520, y: 556 },
  { x: 570, y: 557 },

  // Back onto start/finish straight
  { x: 620, y: 558 },
  { x: 670, y: 559 },
  { x: 720, y: 560 }, // closes the loop
];

// Pit lane — runs inside and parallel to the start/finish straight.
// Entry near Turn 14, exit rejoins before Turn 1.
export const BAHRAIN_PIT_LANE: TrackPoint[] = [
  { x: 475, y: 580 }, // pit entry (branches off main track)
  { x: 530, y: 582 },
  { x: 590, y: 583 },
  { x: 650, y: 582 },
  { x: 710, y: 579 },
  { x: 760, y: 574 }, // pit exit (rejoins before Turn 1)
];

// Approximate track length in meters (Bahrain ≈ 5412m)
export const BAHRAIN_LAP_LENGTH_M = 5412;

// Total race laps for reference
export const BAHRAIN_TOTAL_LAPS = 57;

// --- Pit stop geometry (Milestone 3) ---
// PIT_ENTRY_PROGRESS, PIT_EXIT_PROGRESS: derived from main-track arc lengths.
//   arc[39]=1674.23, arc[1]=40.31, total=1919.31 SVG units
export const PIT_ENTRY_PROGRESS = 0.8723; // Turn 14 exit — where pit lane branches
export const PIT_EXIT_PROGRESS  = 0.0210; // past S/F line — car increments lap on exit
export const PIT_BOX_POSITION   = 0.5;    // mid pit lane — where car stops
// PIT_SPEED and PIT_STOP_DURATION are calibration values — tune after visual inspection.
export const PIT_SPEED         = 0.030;  // pit lane progress units per sim-sec
export const PIT_STOP_DURATION = 4.0;    // sim-sec stationary

export const BAHRAIN_CIRCUIT: CircuitDefinition = {
  id: "bahrain",
  name: "Bahrain International Circuit",
  country: "Bahrain",
  round: 1,
  totalLaps: 57,
  lapLengthM: 5412,
  mainPath: BAHRAIN_MAIN_PATH,
  pitLane: BAHRAIN_PIT_LANE,
  pitEntryProgress: PIT_ENTRY_PROGRESS,
  pitExitProgress: PIT_EXIT_PROGRESS,
  pitBoxPosition: PIT_BOX_POSITION,
  pitSpeed: PIT_SPEED,
  pitStopDuration: PIT_STOP_DURATION,
  defaultPitSchedule: {
    ANT: { pitLap: 12, pitCompound: "M" },
    ALO: { pitLap: 13, pitCompound: "M" },
    GAS: { pitLap: 14, pitCompound: "H" },
    LEC: { pitLap: 15, pitCompound: "H" },
    HAM: { pitLap: 16, pitCompound: "M" },
    VER: { pitLap: 17, pitCompound: "M" },
    ALB: { pitLap: 18, pitCompound: "M" },
    SAI: { pitLap: 19, pitCompound: "M" },
    NOR: { pitLap: 20, pitCompound: "M" },
    HAD: { pitLap: 21, pitCompound: "H" },
    LAW: { pitLap: 22, pitCompound: "M" },
    RUS: { pitLap: 23, pitCompound: "H" },
    PIA: { pitLap: 24, pitCompound: "M" },
    COL: { pitLap: 25, pitCompound: "M" },
    OCO: { pitLap: 26, pitCompound: "M" },
    HUL: { pitLap: 27, pitCompound: "M" },
    BEA: { pitLap: 28, pitCompound: "H" },
    STR: { pitLap: 29, pitCompound: "M" },
    LIN: { pitLap: 30, pitCompound: "M" },
    BOR: { pitLap: 31, pitCompound: "M" },
    PER: { pitLap: 32, pitCompound: "M" },
    BOT: { pitLap: 33, pitCompound: "M" },
  },
};
