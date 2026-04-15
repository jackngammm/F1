export interface TrackPoint {
  x: number;
  y: number;
}

export interface PathPoint {
  x: number;
  y: number;
  angle: number; // radians, heading direction
}

export interface CarState {
  id: string;
  name: string;
  team: string;
  teamColor: string;
  number: number;
  progress: number;     // 0–1 fractional position on track
  lap: number;
  baseSpeed: number;    // normalized, 1.0 = average pace
  startProgress: number; // initial grid offset
  position: number;     // 1-indexed race position, computed every frame
  gapToLeader: number;  // seconds behind P1; 0 for leader

  // --- Lap timing fields (Milestone 6) ---
  lastLapTime: number | null;  // seconds; null until first lap completes
  lapStartTime: number;         // elapsedSimTime when current lap began (init: 0)
  stintStartLap: number;        // lap number when this stint began (init: 1)

  // --- Pit stop fields (Milestone 3) ---
  inPit: boolean;
  pitPhase: "none" | "entry" | "lane" | "stopped" | "exit";
  pitProgress: number;    // 0–1 along BAHRAIN_PIT_LANE
  pitStopTimer: number;   // sim-sec elapsed in "stopped" phase
  pitComplete: boolean;   // prevents re-entry
  compound: string;       // "S" | "M" | "H" — active tyre
  tireHealth: number;     // 0–100; 100 = fresh, degrades each lap
  pitLap: number;         // lap to enter pit
  pitCompound: string;    // compound to fit during stop
}

export interface MotionRefs {
  isPlaying: boolean;
  playbackSpeed: number;
  elapsedSimTime: number; // seconds of simulated race time
  totalLaps: number;        // 57 (Bahrain)
  isFinished: boolean;      // true once leader completes lap 57
  winnerId: string | null;  // set when race finishes; null before
}
