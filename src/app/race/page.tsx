"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import type { CarState, MotionRefs } from "@/types";
import { getInitialCars } from "@/lib/data/drivers";
import { startMotionEngine } from "@/lib/sim/motionEngine";
import { TrackCanvas } from "@/components/track/TrackCanvas";

const SPEED_OPTIONS = [1, 3, 5, 10, 20];

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function RacePage() {
  // Authoritative mutable state — read/written by RAF loop directly
  const carsRef = useRef<CarState[]>(getInitialCars());
  const motionRefs = useRef<MotionRefs>({
    isPlaying: false,
    playbackSpeed: 1,
    elapsedSimTime: 0,
  });

  // React state — throttled snapshots for rendering (~10 Hz)
  const [carsSnapshot, setCarsSnapshot] = useState<CarState[]>(() =>
    carsRef.current.map((c) => ({ ...c }))
  );
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  const onThrottledFrame = useCallback(
    (cars: CarState[], elapsed: number) => {
      setCarsSnapshot(cars);
      setElapsedTime(elapsed);
    },
    []
  );

  useEffect(() => {
    const cleanup = startMotionEngine(carsRef, motionRefs, onThrottledFrame);
    return cleanup;
  }, [onThrottledFrame]);

  function togglePlay() {
    const next = !motionRefs.current.isPlaying;
    motionRefs.current.isPlaying = next;
    setIsPlaying(next);
  }

  function setSpeed(speed: number) {
    motionRefs.current.playbackSpeed = speed;
    setPlaybackSpeed(speed);
  }

  function handleReset() {
    motionRefs.current.isPlaying = false;
    motionRefs.current.elapsedSimTime = 0;
    const fresh = getInitialCars();
    carsRef.current = fresh;
    setCarsSnapshot(fresh.map((c) => ({ ...c })));
    setElapsedTime(0);
    setIsPlaying(false);
  }

  // Leading lap (max lap across all cars)
  const leadLap = Math.max(...carsSnapshot.map((c) => c.lap));

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] text-white font-mono overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-[#222] shrink-0">
        <Link href="/" className="text-[#e10600] text-sm hover:underline">
          ← MENU
        </Link>
        <span className="text-xs text-[#888] tracking-widest uppercase">
          Bahrain Grand Prix · Replay
        </span>
        <span className="text-sm text-[#e10600] font-bold tracking-wider">
          F1 REPLAY
        </span>
      </header>

      {/* Main content */}
      <div className="flex flex-1 min-h-0">
        {/* Track area */}
        <div className="flex-1 flex items-center justify-center p-4 min-w-0">
          <div className="w-full h-full max-h-[calc(100vh-140px)]">
            <TrackCanvas cars={carsSnapshot} />
          </div>
        </div>
      </div>

      {/* Control bar */}
      <footer className="flex items-center gap-4 px-6 py-3 border-t border-[#222] bg-[#0d0d0d] shrink-0">
        {/* Play/Pause */}
        <button
          onClick={togglePlay}
          className="w-20 py-1.5 rounded text-sm font-bold tracking-wider border transition-colors"
          style={{
            borderColor: "#e10600",
            color: isPlaying ? "#0a0a0a" : "#e10600",
            background: isPlaying ? "#e10600" : "transparent",
          }}
        >
          {isPlaying ? "⏸ PAUSE" : "▶ PLAY"}
        </button>

        {/* Reset */}
        <button
          onClick={handleReset}
          className="px-3 py-1.5 rounded text-xs text-[#888] border border-[#333] hover:border-[#555] transition-colors"
        >
          RESET
        </button>

        {/* Speed selector */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-[#555] mr-1">SPEED</span>
          {SPEED_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className="w-9 py-1 rounded text-xs font-bold transition-colors"
              style={{
                background: playbackSpeed === s ? "#e10600" : "#1a1a1a",
                color: playbackSpeed === s ? "white" : "#888",
                border: `1px solid ${playbackSpeed === s ? "#e10600" : "#333"}`,
              }}
            >
              {s}×
            </button>
          ))}
        </div>

        {/* Lap counter */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-[#555]">LAP</span>
          <span className="text-lg font-bold text-white tabular-nums">
            {leadLap}
          </span>
        </div>

        {/* Elapsed time */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#555]">ELAPSED</span>
          <span className="text-sm font-bold text-[#aaa] tabular-nums w-14 text-right">
            {formatTime(elapsedTime)}
          </span>
        </div>
      </footer>
    </div>
  );
}
