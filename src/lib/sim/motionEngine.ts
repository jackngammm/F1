import type { CarState, MotionRefs, CircuitDefinition } from "@/types";

// At 1x speed, one simulated lap takes ~90 seconds of wall-clock time.
// progress/sec = 1/90 = ~0.01111 for a car with baseSpeed 1.0
const BASE_PROGRESS_PER_SIM_SECOND = 1 / 90;

// ── Tire model constants ─────────────────────────────────────────
const TIRE_COMPOUNDS = {
  S: { gripMultiplier: 1.02, degradationRate: 2.7  },
  M: { gripMultiplier: 1.00, degradationRate: 1.75 },
  H: { gripMultiplier: 0.98, degradationRate: 1.0  },
} as const;

const TIRE_WEAR_PACE_SCALE = 0.06;  // max pace loss at 0% health (normal curve)
const TIRE_CLIFF_THRESHOLD = 20;    // % health below which cliff activates
const TIRE_CLIFF_PENALTY   = 0.15;  // additional max penalty at 0% health
const TIRE_DEG_VARIANCE    = 0.2;   // ± random variance per lap
// ─────────────────────────────────────────────────────────────────

// Lap convention: cars start at lap=1. Total distance covered (in laps) is:
//   totalProgress = (car.lap - 1) + car.progress
// Used consistently for position ranking and gap calculation.

// Reference lap time for gap-to-seconds conversion. Independent of driver baseSpeed
// so all gaps are on the same scale. Exported so consumers (e.g. DriverDetailPanel)
// share one source of truth instead of hardcoding 90.
export const REFERENCE_LAP_TIME = 90; // seconds per lap

/**
 * Start the RAF-driven motion engine.
 *
 * - Reads/writes `carsRef.current` directly every frame (no React state).
 * - Calls `onThrottledFrame` at ~10 Hz with a shallow copy of cars + elapsed time,
 *   so React can re-render the SVG and update the UI at a reasonable rate.
 *
 * Returns a cleanup function to cancel the loop.
 */
export function startMotionEngine(
  carsRef: React.MutableRefObject<CarState[]>,
  motionRefs: React.MutableRefObject<MotionRefs>,
  circuitDef: CircuitDefinition,
  onThrottledFrame: (cars: CarState[], elapsedSimTime: number) => void
): () => void {
  const PIT_ENTRY_PROGRESS = circuitDef.pitEntryProgress;
  const PIT_EXIT_PROGRESS  = circuitDef.pitExitProgress;
  const PIT_BOX_POSITION   = circuitDef.pitBoxPosition;
  const PIT_SPEED          = circuitDef.pitSpeed;
  const PIT_STOP_DURATION  = circuitDef.pitStopDuration;

  let rafId: number;
  let lastTimestamp: number | null = null;
  let lastFrameTime = 0; // wall clock ms of last throttled frame

  const THROTTLE_MS = 100; // ~10 Hz for React re-renders

  function tick(timestamp: number) {
    rafId = requestAnimationFrame(tick);

    const { isPlaying, playbackSpeed } = motionRefs.current;
    if (!isPlaying) {
      lastTimestamp = null;
      return;
    }

    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
      return;
    }

    // Wall-clock delta in seconds, capped to avoid spiral-of-death after tab focus
    const wallDelta = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
    lastTimestamp = timestamp;

    // Simulated time delta
    const simDelta = wallDelta * playbackSpeed;
    motionRefs.current.elapsedSimTime += simDelta;

    // Update every car's progress
    const cars = carsRef.current;
    for (let i = 0; i < cars.length; i++) {
      const car = cars[i];

      if (car.inPit) {
        // ----------------------------------------------------------------
        // PIT STATE MACHINE
        // totalProgress = (car.lap - 1) + PIT_ENTRY_PROGRESS while inPit.
        // car.progress is frozen at PIT_ENTRY_PROGRESS so the existing
        // ranking formula produces correct results without modification.
        // ----------------------------------------------------------------
        switch (car.pitPhase) {
          case "entry":
            // One-tick transition: begin lane traversal next tick
            car.pitPhase = "lane";
            car.pitProgress = 0;
            break;

          case "lane":
            car.pitProgress += PIT_SPEED * simDelta;
            if (car.pitProgress >= PIT_BOX_POSITION) {
              car.pitProgress = PIT_BOX_POSITION; // clamp before stopping
              car.pitPhase = "stopped";
              car.pitStopTimer = 0;
            }
            break;

          case "stopped":
            car.pitStopTimer += simDelta;
            if (car.pitStopTimer >= PIT_STOP_DURATION) {
              car.compound   = car.pitCompound; // tyres fitted
              car.tireHealth = 100;             // fresh tires
              car.pitPhase = "exit";
            }
            break;

          case "exit":
            car.pitProgress += PIT_SPEED * simDelta;
            if (car.pitProgress >= 1.0) {
              // Rejoin: pit exit is past S/F line → increment lap
              car.inPit = false;
              car.pitComplete = true;
              car.pitPhase = "none";
              car.pitProgress = 0;
              car.lap += 1;
              car.progress = PIT_EXIT_PROGRESS;
              car.stintStartLap = car.lap; // new stint begins on this lap
              // After this: totalProgress = car.lap + PIT_EXIT_PROGRESS
              // Car ranks ahead of all on-track lap-N cars (correct)
            }
            break;

          default:
            car.inPit = false; // defensive guard
            break;
        }

      } else {
        // ----------------------------------------------------------------
        // NORMAL ON-TRACK MOTION
        // ----------------------------------------------------------------
        const cpd = TIRE_COMPOUNDS[car.compound as keyof typeof TIRE_COMPOUNDS];
        const gripMultiplier = cpd?.gripMultiplier ?? 1.0;
        const normalPenalty  = (1 - car.tireHealth / 100) * TIRE_WEAR_PACE_SCALE;
        const cliffPenalty   = car.tireHealth < TIRE_CLIFF_THRESHOLD
          ? ((TIRE_CLIFF_THRESHOLD - car.tireHealth) / TIRE_CLIFF_THRESHOLD) * TIRE_CLIFF_PENALTY
          : 0;
        const tireFactor = Math.max(0.5, 1 - normalPenalty - cliffPenalty);
        car.progress += car.baseSpeed * gripMultiplier * tireFactor * BASE_PROGRESS_PER_SIM_SECOND * simDelta;
        if (car.progress >= 1) {
          car.progress -= 1;
          car.lap += 1;
          // Lap timing — record how long the completed lap took
          car.lastLapTime = motionRefs.current.elapsedSimTime - car.lapStartTime;
          car.lapStartTime = motionRefs.current.elapsedSimTime;
          // Tire degradation — applied once per completed lap
          if (cpd) {
            const variance = (Math.random() - 0.5) * 2 * TIRE_DEG_VARIANCE;
            car.tireHealth = Math.max(0, car.tireHealth - cpd.degradationRate - variance);
          }
        }

        // Pit entry trigger — fires when car crosses PIT_ENTRY_PROGRESS on pitLap
        if (!car.pitComplete && car.lap === car.pitLap && car.progress >= PIT_ENTRY_PROGRESS) {
          car.inPit = true;
          car.pitPhase = "entry";
          car.pitProgress = 0;
          // Freeze at entry: totalProgress becomes (car.lap-1) + PIT_ENTRY_PROGRESS
          car.progress = PIT_ENTRY_PROGRESS;
        }
      }
    }

    // --- Position ranking ---
    // O(n²) with n=10: trivially cheap at 60 Hz
    const n = cars.length;
    for (let i = 0; i < n; i++) {
      const dI = (cars[i].lap - 1) + cars[i].progress;
      let rank = 1;
      for (let j = 0; j < n; j++) {
        if (j !== i) {
          if ((cars[j].lap - 1) + cars[j].progress > dI) rank++;
        }
      }
      cars[i].position = rank;
    }

    // --- Gap to leader ---
    let leaderTotalProgress = 0;
    for (let i = 0; i < n; i++) {
      if (cars[i].position === 1) {
        leaderTotalProgress = (cars[i].lap - 1) + cars[i].progress;
        cars[i].gapToLeader = 0;
        break;
      }
    }
    for (let i = 0; i < n; i++) {
      if (cars[i].position !== 1) {
        const diff = leaderTotalProgress - ((cars[i].lap - 1) + cars[i].progress);
        cars[i].gapToLeader = Math.max(0, diff * REFERENCE_LAP_TIME);
      }
    }

    // --- Race finish check ---
    const leader = cars.find((c) => c.position === 1)!;
    if (!motionRefs.current.isFinished && leader.lap > motionRefs.current.totalLaps) {
      motionRefs.current.isFinished = true;
      motionRefs.current.isPlaying = false;
      motionRefs.current.winnerId = leader.id;
    }

    // Throttled React sync
    if (timestamp - lastFrameTime >= THROTTLE_MS) {
      lastFrameTime = timestamp;
      onThrottledFrame(
        cars.map((c) => ({ ...c })), // shallow copy for React
        motionRefs.current.elapsedSimTime
      );
    }
  }

  rafId = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(rafId);
}
