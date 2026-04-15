export type RaceMode = "replay" | "simulation";

export interface DriverStrategy {
  id: string;
  compound: string;     // "S" | "M" | "H"
  pitLap: number;
  pitCompound: string;  // "S" | "M" | "H"
}

const STRATEGIES_KEY = "f1_strategies";
const MODE_KEY       = "f1_race_mode";

export function saveRaceSetup(strategies: DriverStrategy[]): void {
  sessionStorage.setItem(STRATEGIES_KEY, JSON.stringify(strategies));
  sessionStorage.setItem(MODE_KEY, "simulation");
}

export function loadRaceMode(): RaceMode {
  if (typeof window === "undefined") return "replay";
  return (sessionStorage.getItem(MODE_KEY) as RaceMode) ?? "replay";
}

export function loadStrategies(): DriverStrategy[] | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(STRATEGIES_KEY);
  return raw ? (JSON.parse(raw) as DriverStrategy[]) : null;
}

export function clearRaceMode(): void {
  sessionStorage.removeItem(MODE_KEY);
  sessionStorage.removeItem(STRATEGIES_KEY);
}
