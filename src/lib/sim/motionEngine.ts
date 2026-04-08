import type { CarState, MotionRefs } from "@/types";

// At 1x speed, one simulated lap takes ~90 seconds of wall-clock time.
// progress/sec = 1/90 = ~0.01111 for a car with baseSpeed 1.0
const BASE_PROGRESS_PER_SIM_SECOND = 1 / 90;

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
  onThrottledFrame: (cars: CarState[], elapsedSimTime: number) => void
): () => void {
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
      car.progress += car.baseSpeed * BASE_PROGRESS_PER_SIM_SECOND * simDelta;
      if (car.progress >= 1) {
        car.progress -= 1;
        car.lap += 1;
      }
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
