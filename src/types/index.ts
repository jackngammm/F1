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
}

export interface MotionRefs {
  isPlaying: boolean;
  playbackSpeed: number;
  elapsedSimTime: number; // seconds of simulated race time
}
