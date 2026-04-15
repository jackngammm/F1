import type { CarState } from "@/types";

const PIT_SCHEDULE: Record<string, { pitLap: number; pitCompound: string }> = {
  NOR: { pitLap: 20, pitCompound: "M" },
  LEC: { pitLap: 15, pitCompound: "H" },
  HAM: { pitLap: 16, pitCompound: "M" },
  VER: { pitLap: 17, pitCompound: "M" },
  PIA: { pitLap: 24, pitCompound: "M" },
  RUS: { pitLap: 23, pitCompound: "H" },
  ANT: { pitLap: 12, pitCompound: "M" },
  ALO: { pitLap: 13, pitCompound: "M" },
  SAI: { pitLap: 19, pitCompound: "M" },
  HAD: { pitLap: 21, pitCompound: "H" },
  ALB: { pitLap: 18, pitCompound: "M" },
  GAS: { pitLap: 14, pitCompound: "H" },
  LAW: { pitLap: 22, pitCompound: "M" },
  COL: { pitLap: 25, pitCompound: "M" },
  STR: { pitLap: 29, pitCompound: "M" },
  OCO: { pitLap: 26, pitCompound: "M" },
  HUL: { pitLap: 27, pitCompound: "M" },
  BEA: { pitLap: 28, pitCompound: "H" },
  LIN: { pitLap: 30, pitCompound: "M" },
  BOR: { pitLap: 31, pitCompound: "M" },
  PER: { pitLap: 32, pitCompound: "M" },
  BOT: { pitLap: 33, pitCompound: "M" },
};

function makeCar(
  id: string,
  name: string,
  team: string,
  teamColor: string,
  number: number,
  baseSpeed: number,
  startProgress: number,
  position: number
): CarState {
  return {
    id,
    name,
    team,
    teamColor,
    number,
    baseSpeed,
    startProgress,
    progress: startProgress,
    lap: 1,
    position,
    gapToLeader: 0,
    lastLapTime: null,
    lapStartTime: 0,
    stintStartLap: 1,
    inPit: false,
    pitPhase: "none",
    pitProgress: 0,
    pitStopTimer: 0,
    pitComplete: false,
    compound: "S",
    tireHealth: 100,
    pitLap: 0,
    pitCompound: "",
  };
}

export const INITIAL_CARS: CarState[] = [
  makeCar("NOR", "Norris",     "McLaren",       "#FF8000",  1, 1.010, 0.000,  1),
  makeCar("LEC", "Leclerc",    "Ferrari",       "#E8002D", 16, 1.008, 0.004,  2),
  makeCar("HAM", "Hamilton",   "Ferrari",       "#E8002D", 44, 1.006, 0.008,  3),
  makeCar("VER", "Verstappen", "Red Bull",      "#3671C6", 33, 1.005, 0.012,  4),
  makeCar("PIA", "Piastri",    "McLaren",       "#FF8000", 81, 1.004, 0.016,  5),
  makeCar("RUS", "Russell",    "Mercedes",      "#27F4D2", 63, 1.003, 0.020,  6),
  makeCar("ANT", "Antonelli",  "Mercedes",      "#27F4D2", 12, 1.001, 0.024,  7),
  makeCar("ALO", "Alonso",     "Aston Martin",  "#229971", 14, 1.000, 0.028,  8),
  makeCar("SAI", "Sainz",      "Williams",      "#00A3E0", 55, 0.999, 0.032,  9),
  makeCar("HAD", "Hadjar",     "Red Bull",      "#3671C6",  6, 0.998, 0.036, 10),
  makeCar("ALB", "Albon",      "Williams",      "#00A3E0", 23, 0.997, 0.040, 11),
  makeCar("GAS", "Gasly",      "Alpine",        "#0090FF", 10, 0.996, 0.044, 12),
  makeCar("LAW", "Lawson",     "Racing Bulls",  "#6692FF", 30, 0.995, 0.048, 13),
  makeCar("COL", "Colapinto",  "Alpine",        "#0090FF", 43, 0.994, 0.052, 14),
  makeCar("STR", "Stroll",     "Aston Martin",  "#229971", 18, 0.993, 0.056, 15),
  makeCar("OCO", "Ocon",       "Haas",          "#B6BABD", 31, 0.992, 0.060, 16),
  makeCar("HUL", "Hülkenberg", "Audi",          "#D00000", 27, 0.991, 0.064, 17),
  makeCar("BEA", "Bearman",    "Haas",          "#B6BABD", 87, 0.990, 0.068, 18),
  makeCar("LIN", "Lindblad",   "Racing Bulls",  "#6692FF", 34, 0.989, 0.072, 19),
  makeCar("BOR", "Bortoleto",  "Audi",          "#D00000",  5, 0.988, 0.076, 20),
  makeCar("PER", "Perez",      "Cadillac",      "#CF0A2C", 11, 0.987, 0.080, 21),
  makeCar("BOT", "Bottas",     "Cadillac",      "#CF0A2C", 77, 0.986, 0.084, 22),
];

export function getInitialCars(): CarState[] {
  return INITIAL_CARS.map((c) => {
    const s = PIT_SCHEDULE[c.id];
    return { ...c, pitLap: s?.pitLap ?? 999, pitCompound: s?.pitCompound ?? "M" };
  });
}
