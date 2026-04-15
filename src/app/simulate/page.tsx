"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getInitialCars } from "@/lib/data/drivers";
import { saveRaceSetup, loadCircuitId, type DriverStrategy } from "@/lib/data/strategies";
import { getCircuit } from "@/lib/data/circuits";

const COMPOUND_COLORS: Record<string, string> = {
  S: "#e8002d",
  M: "#ffd700",
  H: "#ffffff",
};

// Build a stable lookup of teamColor and name keyed by driver id
const DRIVER_META: Record<string, { teamColor: string; team: string; name: string }> = Object.fromEntries(
  getInitialCars().map((c) => [c.id, { teamColor: c.teamColor, team: c.team, name: c.name }])
);

function CompoundToggle({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex gap-1">
      {(["S", "M", "H"] as const).map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className="w-7 py-0.5 rounded text-[11px] font-bold transition-colors border"
          style={
            value === c
              ? {
                  color: c === "M" ? "#000" : COMPOUND_COLORS[c],
                  borderColor: COMPOUND_COLORS[c],
                  background: c === "M" ? "#ffd700" : "transparent",
                }
              : {
                  color: "#555",
                  borderColor: "#333",
                  background: "#1a1a1a",
                }
          }
        >
          {c}
        </button>
      ))}
    </div>
  );
}

export default function SimulatePage() {
  const router = useRouter();
  const [circuit] = useState(() => getCircuit(loadCircuitId()));

  const [strategies, setStrategies] = useState<DriverStrategy[]>(() => {
    return getInitialCars().map((c) => {
      const s = circuit.defaultPitSchedule[c.id];
      return {
        id: c.id,
        compound: c.compound,
        pitLap: s?.pitLap ?? Math.round(circuit.totalLaps * 0.35),
        pitCompound: s?.pitCompound ?? "M",
        paceModifier: 0,
      };
    });
  });

  function updateStrategy(id: string, patch: Partial<DriverStrategy>) {
    setStrategies((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }

  function handleRun() {
    saveRaceSetup(strategies);
    router.push("/race");
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-mono flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-[#222] shrink-0">
        <Link href="/" className="text-[#e10600] text-sm hover:underline">
          ← MENU
        </Link>
        <span className="text-xs text-[#888] tracking-widest uppercase">
          {circuit.name} · Strategy Configurator
        </span>
        <span className="text-sm text-[#555] tracking-wider">F1 SIM</span>
      </header>

      {/* Driver grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-3 max-w-2xl mx-auto">
          {strategies.map((s) => {
            const meta = DRIVER_META[s.id];
            return (
              <div
                key={s.id}
                className="bg-[#111] rounded p-3 flex flex-col gap-2"
                style={{ borderLeft: `3px solid ${meta.teamColor}` }}
              >
                {/* Driver name */}
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-white text-sm tracking-wider">{s.id}</span>
                  <span className="text-[10px] text-[#555]">{meta.team}</span>
                </div>

                {/* Starting compound */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#555] w-14 shrink-0">START</span>
                  <CompoundToggle
                    value={s.compound}
                    onChange={(v) => updateStrategy(s.id, { compound: v })}
                  />
                </div>

                {/* Pit lap */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#555] w-14 shrink-0">PIT LAP</span>
                  <input
                    type="number"
                    min={1}
                    max={circuit.totalLaps - 1}
                    value={s.pitLap}
                    onChange={(e) =>
                      updateStrategy(s.id, {
                        pitLap: Math.max(1, Math.min(circuit.totalLaps - 1, Number(e.target.value))),
                      })
                    }
                    className="w-12 bg-[#1a1a1a] border border-[#333] text-white text-center text-xs rounded px-1 py-0.5 tabular-nums"
                  />
                </div>

                {/* Pit compound */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#555] w-14 shrink-0">ON TIRES</span>
                  <CompoundToggle
                    value={s.pitCompound}
                    onChange={(v) => updateStrategy(s.id, { pitCompound: v })}
                  />
                </div>

                {/* Pace modifier */}
                <div className="flex items-center gap-2">
                  <span className="text-[9px] text-[#555] w-14 shrink-0">PACE</span>
                  <input
                    type="range"
                    min={-2}
                    max={2}
                    step={0.1}
                    value={s.paceModifier}
                    onChange={(e) =>
                      updateStrategy(s.id, { paceModifier: parseFloat(e.target.value) })
                    }
                    className="flex-1 accent-[#e10600]"
                  />
                  <span className="text-[10px] text-[#888] w-12 text-right tabular-nums">
                    {s.paceModifier > 0 ? "+" : ""}{s.paceModifier.toFixed(1)}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Run button */}
      <div className="px-4 py-4 border-t border-[#222] bg-[#0d0d0d]">
        <button
          onClick={handleRun}
          className="w-full max-w-2xl mx-auto block py-3 text-sm font-bold tracking-widest uppercase rounded bg-[#e10600] text-white hover:bg-[#c00000] transition-colors"
        >
          ▶ Run Simulation
        </button>
      </div>
    </div>
  );
}
