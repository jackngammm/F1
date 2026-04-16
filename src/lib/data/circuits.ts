import { BAHRAIN_CIRCUIT } from "@/lib/track/bahrainPath";
import { MONACO_CIRCUIT } from "@/lib/track/monacoPath";
import { MONZA_CIRCUIT } from "@/lib/track/monzaPath";
import {
  GENERIC_MAIN_PATH,
  GENERIC_PIT_LANE,
  GENERIC_PIT_ENTRY_PROGRESS,
  GENERIC_PIT_EXIT_PROGRESS,
  GENERIC_PIT_BOX_POSITION,
  GENERIC_PIT_SPEED,
  GENERIC_PIT_STOP_DURATION,
  generatePitSchedule,
} from "@/lib/track/genericTrack";
import type { CircuitDefinition } from "@/types";

function generic(
  id: string,
  name: string,
  country: string,
  round: number,
  totalLaps: number,
  lapLengthM: number
): CircuitDefinition {
  return {
    id,
    name,
    country,
    round,
    totalLaps,
    lapLengthM,
    mainPath: GENERIC_MAIN_PATH,
    pitLane: GENERIC_PIT_LANE,
    pitEntryProgress: GENERIC_PIT_ENTRY_PROGRESS,
    pitExitProgress:  GENERIC_PIT_EXIT_PROGRESS,
    pitBoxPosition:   GENERIC_PIT_BOX_POSITION,
    pitSpeed:         GENERIC_PIT_SPEED,
    pitStopDuration:  GENERIC_PIT_STOP_DURATION,
    defaultPitSchedule: generatePitSchedule(totalLaps),
  };
}

export const ALL_CIRCUITS: CircuitDefinition[] = [
  generic("australia",   "Albert Park Circuit",               "Australia",    1,  58, 5278),
  generic("china",       "Shanghai International Circuit",    "China",        2,  56, 5451),
  generic("japan",       "Suzuka Circuit",                    "Japan",        3,  53, 5807),
  generic("miami",       "Miami International Autodrome",     "USA",          4,  57, 5412),
  generic("canada",      "Circuit Gilles Villeneuve",         "Canada",       5,  70, 4361),
  MONACO_CIRCUIT,                                                            // round: 6
  generic("barcelona",   "Circuit de Barcelona-Catalunya",    "Spain",        7,  66, 4675),
  generic("austria",     "Red Bull Ring",                     "Austria",      8,  71, 4318),
  generic("silverstone", "Silverstone Circuit",               "UK",           9,  52, 5891),
  generic("spa",         "Circuit de Spa-Francorchamps",      "Belgium",     10,  44, 7004),
  generic("hungary",     "Hungaroring",                       "Hungary",     11,  70, 4381),
  generic("zandvoort",   "Circuit Zandvoort",                 "Netherlands", 12,  72, 4259),
  MONZA_CIRCUIT,                                                             // round: 13
  generic("madrid",      "Madrid Street Circuit",             "Spain",       14,  66, 5500),
  generic("baku",        "Baku City Circuit",                 "Azerbaijan",  15,  51, 6003),
  generic("singapore",   "Marina Bay Street Circuit",         "Singapore",   16,  62, 5063),
  generic("cota",        "Circuit of the Americas",           "USA",         17,  56, 5513),
  generic("mexico",      "Autodromo Hermanos Rodriguez",      "Mexico",      18,  71, 4304),
  generic("saopaulo",    "Interlagos",                        "Brazil",      19,  71, 4309),
  generic("lasvegas",    "Las Vegas Strip Circuit",           "USA",         20,  50, 6201),
  generic("qatar",       "Lusail International Circuit",      "Qatar",       21,  57, 5380),
  generic("abudhabi",    "Yas Marina Circuit",                "UAE",         22,  58, 5281),
];

// BAHRAIN_CIRCUIT is not in the 2026 calendar but kept as fallback for
// any "bahrain" value still stored in sessionStorage from earlier sessions.
export function getCircuit(id: string): CircuitDefinition {
  return ALL_CIRCUITS.find((c) => c.id === id) ?? BAHRAIN_CIRCUIT;
}
