import { BAHRAIN_CIRCUIT } from "@/lib/track/bahrainPath";
import { MONACO_CIRCUIT } from "@/lib/track/monacoPath";
import { MONZA_CIRCUIT } from "@/lib/track/monzaPath";
import type { CircuitDefinition } from "@/types";

export const ALL_CIRCUITS: CircuitDefinition[] = [
  BAHRAIN_CIRCUIT,
  MONACO_CIRCUIT,
  MONZA_CIRCUIT,
];

export function getCircuit(id: string): CircuitDefinition {
  return ALL_CIRCUITS.find((c) => c.id === id) ?? BAHRAIN_CIRCUIT;
}
