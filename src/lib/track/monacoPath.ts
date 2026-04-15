import type { TrackPoint, CircuitDefinition } from "@/types";

export const MONACO_MAIN_PATH: TrackPoint[] = [
  // Start/finish — right side, running upward (south to north in SVG y-axis)
  { x: 812, y: 548 },
  { x: 812, y: 508 },
  { x: 812, y: 462 },
  { x: 812, y: 418 },
  // Ste. Devote (right-hander, car goes left/west)
  { x: 800, y: 388 },
  { x: 778, y: 368 },
  { x: 752, y: 360 },
  // Uphill winding toward Casino
  { x: 715, y: 350 },
  { x: 674, y: 325 },
  { x: 635, y: 292 },
  { x: 598, y: 255 },
  { x: 565, y: 215 },
  // Casino Square area (top center)
  { x: 540, y: 182 },
  { x: 508, y: 162 },
  { x: 472, y: 152 },
  { x: 436, y: 160 },
  { x: 408, y: 180 },
  // Mirabeau hairpin
  { x: 384, y: 210 },
  { x: 370, y: 248 },
  { x: 372, y: 280 },
  { x: 398, y: 296 },
  { x: 428, y: 298 },
  // Down to Grand (Loews) hairpin
  { x: 392, y: 320 },
  { x: 350, y: 350 },
  { x: 298, y: 385 },
  { x: 248, y: 422 },
  { x: 218, y: 465 },
  // Grand hairpin (nearly 180°, tightest corner)
  { x: 215, y: 500 },
  { x: 225, y: 530 },
  { x: 255, y: 548 },
  { x: 295, y: 542 },
  // Portier — heading east
  { x: 340, y: 530 },
  { x: 392, y: 520 },
  { x: 452, y: 512 },
  // Toward tunnel
  { x: 515, y: 518 },
  { x: 578, y: 516 },
  { x: 638, y: 508 },
  { x: 698, y: 500 },
  { x: 732, y: 496 },
  // Swimming pool chicane
  { x: 756, y: 488 },
  { x: 764, y: 476 },
  { x: 748, y: 466 },
  { x: 730, y: 472 },
  { x: 720, y: 488 },
  { x: 728, y: 504 },
  { x: 746, y: 512 },
  // Rascasse / Anthony Noghes
  { x: 762, y: 518 },
  { x: 770, y: 532 },
  { x: 765, y: 548 },
  { x: 748, y: 558 },
  { x: 728, y: 560 },
  // Return to S/F
  { x: 762, y: 558 },
  { x: 790, y: 553 },
  { x: 812, y: 548 },
];

// Pit lane runs parallel to start/finish straight, offset east (right)
export const MONACO_PIT_LANE: TrackPoint[] = [
  { x: 826, y: 544 }, // entry — after Rascasse, before S/F
  { x: 826, y: 505 },
  { x: 826, y: 466 }, // pit boxes (midpoint)
  { x: 826, y: 430 },
  { x: 826, y: 408 }, // exit — onto main straight past S/F
];

export const MONACO_CIRCUIT: CircuitDefinition = {
  id: "monaco",
  name: "Circuit de Monaco",
  country: "Monaco",
  round: 6,
  totalLaps: 78,
  lapLengthM: 3337,
  mainPath: MONACO_MAIN_PATH,
  pitLane: MONACO_PIT_LANE,
  pitEntryProgress: 0.875,
  pitExitProgress: 0.035,
  pitBoxPosition: 0.5,
  pitSpeed: 0.025,
  pitStopDuration: 4.0,
  defaultPitSchedule: {
    ANT: { pitLap: 25, pitCompound: "H" },
    ALO: { pitLap: 27, pitCompound: "M" },
    GAS: { pitLap: 29, pitCompound: "M" },
    LEC: { pitLap: 31, pitCompound: "H" },
    HAM: { pitLap: 33, pitCompound: "M" },
    VER: { pitLap: 35, pitCompound: "M" },
    ALB: { pitLap: 36, pitCompound: "M" },
    SAI: { pitLap: 37, pitCompound: "M" },
    NOR: { pitLap: 38, pitCompound: "M" },
    HAD: { pitLap: 39, pitCompound: "H" },
    LAW: { pitLap: 40, pitCompound: "M" },
    RUS: { pitLap: 41, pitCompound: "H" },
    PIA: { pitLap: 42, pitCompound: "M" },
    COL: { pitLap: 43, pitCompound: "M" },
    OCO: { pitLap: 44, pitCompound: "M" },
    HUL: { pitLap: 45, pitCompound: "M" },
    BEA: { pitLap: 46, pitCompound: "H" },
    STR: { pitLap: 47, pitCompound: "M" },
    LIN: { pitLap: 48, pitCompound: "M" },
    BOR: { pitLap: 49, pitCompound: "M" },
    PER: { pitLap: 50, pitCompound: "M" },
    BOT: { pitLap: 52, pitCompound: "M" },
  },
};
