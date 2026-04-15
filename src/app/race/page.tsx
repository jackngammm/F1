"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CarState, MotionRefs } from "@/types";
import { getInitialCars } from "@/lib/data/drivers";
import { loadRaceMode, loadStrategies, loadCircuitId, type RaceMode } from "@/lib/data/strategies";
import { getCircuit } from "@/lib/data/circuits";
import { startMotionEngine } from "@/lib/sim/motionEngine";
import { TrackCanvas } from "@/components/track/TrackCanvas";
import type { CircuitDefinition } from "@/types";
import { TimingTower } from "@/components/timing/TimingTower";
import { DriverDetailPanel } from "@/components/driver/DriverDetailPanel";

const SPEED_OPTIONS = [1, 3, 5, 10, 20];

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function buildCars(mode: RaceMode, circuit: CircuitDefinition): CarState[] {
  const base = getInitialCars();
  const strategies = mode === "simulation" ? loadStrategies() : null;
  return base.map((car) => {
    const s = strategies?.find((s) => s.id === car.id);
    const pitDefaults = circuit.defaultPitSchedule[car.id];
    const pitLap = s?.pitLap ?? pitDefaults?.pitLap ?? 999;
    const pitCompound = s?.pitCompound ?? pitDefaults?.pitCompound ?? "M";
    const paceModifier = s?.paceModifier ?? 0;
    return {
      ...car,
      compound: s?.compound ?? car.compound,
      pitLap,
      pitCompound,
      baseSpeed: car.baseSpeed * (1 + paceModifier / 100),
    };
  });
}

export default function RacePage() {
  const router = useRouter();
  const [mode] = useState<RaceMode>(() => loadRaceMode());
  const [circuit] = useState<CircuitDefinition>(() => getCircuit(loadCircuitId()));

  // Authoritative mutable state — read/written by RAF loop directly
  const carsRef = useRef<CarState[]>(buildCars(mode, circuit));
  const motionRefs = useRef<MotionRefs>({
    isPlaying: false,
    playbackSpeed: 1,
    elapsedSimTime: 0,
    totalLaps: circuit.totalLaps,
    isFinished: false,
    winnerId: null,
  });

  // React state — throttled snapshots for rendering (~10 Hz)
  const [carsSnapshot, setCarsSnapshot] = useState<CarState[]>(() =>
    carsRef.current.map((c) => ({ ...c }))
  );
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isFinished, setIsFinished] = useState(false);
  const [winnerId, setWinnerId] = useState<string | null>(null);

  // Driver selection — state for React UI, ref for RAF loop
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  const selectedDriverIdRef = useRef<string | null>(null);
  useEffect(() => {
    selectedDriverIdRef.current = selectedDriverId;
  }, [selectedDriverId]);

  function handleSelectDriver(id: string) {
    setSelectedDriverId((prev) => (prev === id ? null : id));
  }

  const selectedCar = carsSnapshot.find((c) => c.id === selectedDriverId) ?? null;

  const onThrottledFrame = useCallback(
    (cars: CarState[], elapsed: number) => {
      setCarsSnapshot(cars);
      setElapsedTime(elapsed);
      if (motionRefs.current.isFinished) {
        setIsFinished(true);
        setIsPlaying(false);
        setWinnerId(motionRefs.current.winnerId);
      }
    },
    []
  );

  useEffect(() => {
    const cleanup = startMotionEngine(carsRef, motionRefs, circuit, onThrottledFrame);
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
    motionRefs.current.isFinished = false;
    motionRefs.current.winnerId = null;
    setSelectedDriverId(null);

    if (mode === "simulation") {
      router.push("/simulate");
      return;
    }

    const fresh = buildCars(mode, circuit);
    carsRef.current = fresh;
    setCarsSnapshot(fresh.map((c) => ({ ...c })));
    setElapsedTime(0);
    setIsPlaying(false);
    setIsFinished(false);
    setWinnerId(null);
  }

  // Leading lap (max lap across all cars)
  const leadLap = Math.max(...carsSnapshot.map((c) => c.lap));

  // Finished overlay data
  const sortedFinished = [...carsSnapshot].sort((a, b) => a.position - b.position);
  const winner = sortedFinished[0];

  const isReplay = mode !== "simulation";
  const modeColor = isReplay ? "#e10600" : "#00d2ff";
  const modeLabel = isReplay ? "F1 REPLAY" : "F1 SIM";

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] text-white font-mono overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-[#222] shrink-0">
        <Link href="/" className="text-[#e10600] text-sm hover:underline">
          ← MENU
        </Link>
        <span className="text-xs text-[#555] tracking-widest uppercase">
          {circuit.name} · {isReplay ? "Replay" : "Simulation"}
        </span>
        <span
          className="text-sm font-bold tracking-widest px-3 py-0.5 rounded border"
          style={{
            color: modeColor,
            borderColor: `${modeColor}40`,
            background: `${modeColor}10`,
          }}
        >
          {modeLabel}
        </span>
      </header>

      {/* Main content — column so detail panel sits below track/tower */}
      <div className="flex flex-1 min-h-0 flex-col">
        {/* Track + tower row */}
        <div className="flex flex-1 min-h-0 relative">
          {/* Track area */}
          <div className="flex-1 flex items-center justify-center p-4 min-w-0">
            <div className="w-full h-full">
              <TrackCanvas
                carsRef={carsRef}
                selectedDriverIdRef={selectedDriverIdRef}
                circuitDef={circuit}
              />
            </div>
          </div>

          {/* Timing Tower */}
          <TimingTower
            cars={carsSnapshot}
            isFinished={isFinished}
            winnerId={winnerId}
            selectedDriverId={selectedDriverId}
            onSelectDriver={handleSelectDriver}
          />

          {/* Race finished overlay — absolute over content area */}
          {isFinished && winner && (
            <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center z-10">
              <div
                className="text-[10px] tracking-[0.3em] uppercase mb-3"
                style={{ color: modeColor }}
              >
                Race Finished
              </div>
              <div className="text-5xl font-bold text-white mb-1 tracking-wide">
                {winner.name.toUpperCase()}
              </div>
              <div
                className="text-sm mb-8 tracking-wider"
                style={{ color: winner.teamColor }}
              >
                {winner.team.toUpperCase()} · #{winner.number}
              </div>

              {/* Final classification */}
              <div className="border border-[#222] rounded overflow-hidden w-72">
                {sortedFinished.map((car) => (
                  <div
                    key={car.id}
                    className="flex items-center gap-3 px-4 py-1.5 border-b border-[#1a1a1a] text-xs"
                    style={{ borderLeft: `3px solid ${car.teamColor}` }}
                  >
                    <span className="w-4 text-right text-[#555] tabular-nums shrink-0">
                      {car.position}
                    </span>
                    <span className="w-8 font-bold text-white">{car.id}</span>
                    <span className="text-[#444] flex-1 truncate">{car.team}</span>
                    <span className="tabular-nums text-[#888] text-right">
                      {car.position === 1
                        ? "WINNER"
                        : `+${car.gapToLeader.toFixed(1)}s`}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleReset}
                className="mt-6 px-6 py-2 text-sm rounded border transition-colors hover:bg-[#e10600]/10"
                style={{ borderColor: "#e10600", color: "#e10600" }}
              >
                RESET
              </button>
            </div>
          )}
        </div>

        {/* Driver detail panel — shown when a driver is selected */}
        {selectedCar && (
          <DriverDetailPanel
            car={selectedCar}
            cars={carsSnapshot}
            onClose={() => setSelectedDriverId(null)}
          />
        )}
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
            {leadLap} <span className="text-sm text-[#555]">/ {circuit.totalLaps}</span>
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
