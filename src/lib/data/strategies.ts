export type RaceMode = "replay" | "simulation";

export interface DriverStrategy {
  id: string;
  compound: string;     // "S" | "M" | "H"
  pitLap: number;
  pitCompound: string;  // "S" | "M" | "H"
  paceModifier: number; // percent, -2..+2; applied as baseSpeed * (1 + paceModifier/100)
}

const STRATEGIES_KEY = "f1_strategies";
const MODE_KEY       = "f1_race_mode";
const CIRCUIT_KEY    = "f1_circuit";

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

export function saveReplayMode(): void {
  sessionStorage.setItem(MODE_KEY, "replay");
}

export function saveCircuitId(id: string): void {
  sessionStorage.setItem(CIRCUIT_KEY, id);
}

export function loadCircuitId(): string {
  if (typeof window === "undefined") return "bahrain";
  return sessionStorage.getItem(CIRCUIT_KEY) ?? "bahrain";
}
