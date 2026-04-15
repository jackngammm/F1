import type { TrackPoint, CircuitDefinition } from "@/types";

export const MONZA_MAIN_PATH: TrackPoint[] = [
  // Start/finish — right side, running upward
  { x: 820, y: 540 },
  { x: 820, y: 480 },
  { x: 820, y: 418 },
  { x: 820, y: 355 },
  { x: 820, y: 292 },
  { x: 820, y: 245 },
  // Variante del Rettifilo chicane (left-right)
  { x: 806, y: 210 },
  { x: 782, y: 192 },
  { x: 758, y: 192 },
  { x: 742, y: 208 },
  { x: 748, y: 228 },
  // Transition to Curva Grande
  { x: 722, y: 228 },
  { x: 684, y: 218 },
  // Curva Grande — broad left sweep
  { x: 640, y: 208 },
  { x: 590, y: 215 },
  { x: 545, y: 238 },
  { x: 510, y: 272 },
  { x: 488, y: 315 },
  // Lesmo section
  { x: 472, y: 362 },
  { x: 468, y: 405 },
  { x: 480, y: 430 },
  { x: 506, y: 442 }, // Lesmo 1 apex
  { x: 532, y: 434 },
  { x: 555, y: 448 },
  { x: 562, y: 470 }, // Lesmo 2 apex
  { x: 546, y: 488 },
  // Back straight
  { x: 505, y: 492 },
  { x: 450, y: 492 },
  { x: 390, y: 490 },
  { x: 330, y: 485 },
  // Variante Ascari (left-right-left)
  { x: 286, y: 472 },
  { x: 268, y: 452 },
  { x: 275, y: 432 },
  { x: 295, y: 428 }, // right apex
  { x: 308, y: 440 },
  { x: 308, y: 458 },
  { x: 292, y: 468 }, // exit
  // Parabolica approach
  { x: 268, y: 474 },
  { x: 248, y: 490 },
  { x: 234, y: 515 }, // Parabolica entry
  { x: 240, y: 542 }, // Parabolica apex
  { x: 270, y: 556 },
  // Exit Parabolica — long curve back to main straight
  { x: 340, y: 554 },
  { x: 440, y: 550 },
  { x: 560, y: 546 },
  { x: 680, y: 542 },
  { x: 778, y: 540 },
  { x: 820, y: 540 },
];

// Pit lane: right (east) side of main straight, bottom portion
export const MONZA_PIT_LANE: TrackPoint[] = [
  { x: 835, y: 532 }, // entry — from Parabolica exit, before S/F
  { x: 835, y: 468 },
  { x: 835, y: 404 }, // pit boxes (midpoint)
  { x: 835, y: 340 },
  { x: 835, y: 292 }, // exit — upper third of main straight (before chicane)
];

export const MONZA_CIRCUIT: CircuitDefinition = {
  id: "monza",
  name: "Autodromo Nazionale Monza",
  country: "Italy",
  round: 15,
  totalLaps: 53,
  lapLengthM: 5793,
  mainPath: MONZA_MAIN_PATH,
  pitLane: MONZA_PIT_LANE,
  pitEntryProgress: 0.880,
  pitExitProgress: 0.080,
  pitBoxPosition: 0.5,
  pitSpeed: 0.035,
  pitStopDuration: 4.0,
  defaultPitSchedule: {
    ANT: { pitLap: 14, pitCompound: "M" },
    ALO: { pitLap: 15, pitCompound: "M" },
    GAS: { pitLap: 16, pitCompound: "H" },
    LEC: { pitLap: 17, pitCompound: "H" },
    HAM: { pitLap: 18, pitCompound: "M" },
    VER: { pitLap: 19, pitCompound: "M" },
    ALB: { pitLap: 20, pitCompound: "M" },
    SAI: { pitLap: 21, pitCompound: "M" },
    NOR: { pitLap: 22, pitCompound: "M" },
    HAD: { pitLap: 23, pitCompound: "H" },
    LAW: { pitLap: 24, pitCompound: "M" },
    RUS: { pitLap: 25, pitCompound: "H" },
    PIA: { pitLap: 26, pitCompound: "M" },
    COL: { pitLap: 27, pitCompound: "M" },
    OCO: { pitLap: 28, pitCompound: "M" },
    HUL: { pitLap: 29, pitCompound: "M" },
    BEA: { pitLap: 30, pitCompound: "H" },
    STR: { pitLap: 31, pitCompound: "M" },
    LIN: { pitLap: 32, pitCompound: "M" },
    BOR: { pitLap: 33, pitCompound: "M" },
    PER: { pitLap: 34, pitCompound: "M" },
    BOT: { pitLap: 35, pitCompound: "M" },
  },
};
