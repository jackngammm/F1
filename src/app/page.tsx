"use client";

import { useState } from "react";
import Link from "next/link";
import { ALL_CIRCUITS } from "@/lib/data/circuits";
import { saveCircuitId } from "@/lib/data/strategies";

const CIRCUIT_STATUS: Record<string, string> = {
  bahrain: "AVAILABLE",
  monaco: "UP NEXT",
  monza: "UPCOMING",
};

const STANDINGS_2025 = [
  { id: "NOR", name: "Norris",     team: "McLaren",       teamColor: "#FF8000", points: 340 },
  { id: "VER", name: "Verstappen", team: "Red Bull",      teamColor: "#3671C6", points: 305 },
  { id: "PIA", name: "Piastri",    team: "McLaren",       teamColor: "#FF8000", points: 235 },
  { id: "LEC", name: "Leclerc",    team: "Ferrari",       teamColor: "#E8002D", points: 210 },
  { id: "HAM", name: "Hamilton",   team: "Ferrari",       teamColor: "#E8002D", points: 178 },
  { id: "RUS", name: "Russell",    team: "Mercedes",      teamColor: "#27F4D2", points: 162 },
  { id: "ANT", name: "Antonelli",  team: "Mercedes",      teamColor: "#27F4D2", points:  92 },
  { id: "SAI", name: "Sainz",      team: "Williams",      teamColor: "#00A3E0", points:  88 },
  { id: "ALO", name: "Alonso",     team: "Aston Martin",  teamColor: "#229971", points:  75 },
  { id: "ALB", name: "Albon",      team: "Williams",      teamColor: "#00A3E0", points:  62 },
  { id: "GAS", name: "Gasly",      team: "Alpine",        teamColor: "#0090FF", points:  55 },
  { id: "HAD", name: "Hadjar",     team: "Red Bull",      teamColor: "#3671C6", points:  48 },
  { id: "LAW", name: "Lawson",     team: "Racing Bulls",  teamColor: "#6692FF", points:  40 },
  { id: "COL", name: "Colapinto",  team: "Alpine",        teamColor: "#0090FF", points:  28 },
  { id: "OCO", name: "Ocon",       team: "Haas",          teamColor: "#B6BABD", points:  24 },
  { id: "HUL", name: "Hülkenberg", team: "Audi",          teamColor: "#D00000", points:  22 },
  { id: "STR", name: "Stroll",     team: "Aston Martin",  teamColor: "#229971", points:  18 },
  { id: "BEA", name: "Bearman",    team: "Haas",          teamColor: "#B6BABD", points:  12 },
  { id: "BOR", name: "Bortoleto",  team: "Audi",          teamColor: "#D00000", points:   8 },
  { id: "PER", name: "Perez",      team: "Cadillac",      teamColor: "#CF0A2C", points:   0 },
  { id: "BOT", name: "Bottas",     team: "Cadillac",      teamColor: "#CF0A2C", points:   0 },
  { id: "LIN", name: "Lindblad",   team: "Racing Bulls",  teamColor: "#6692FF", points:   0 },
];

function pointsToSvgPath(pts: { x: number; y: number }[]): string {
  return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
}

export default function MenuPage() {
  const [selectedCircuitId, setSelectedCircuitId] = useState<string | null>(null);
  const [showStandings, setShowStandings] = useState(false);

  function selectCircuit(id: string) {
    saveCircuitId(id);
    setSelectedCircuitId(id);
  }

  return (
    <main className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center font-mono text-white px-6">
      {/* Title block */}
      <div className="mb-10 text-center">
        <div className="text-[#e10600] text-xs tracking-[0.4em] uppercase mb-2">
          Formula 1
        </div>
        <h1 className="text-5xl font-black tracking-tight uppercase mb-1">
          Race Replay
        </h1>
        <p className="text-[#555] text-sm tracking-widest uppercase">
          Strategy · Simulator
        </p>
      </div>

      {/* Race calendar */}
      <div className="mb-6 w-full max-w-3xl">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] tracking-[0.3em] text-[#444] uppercase">2026 Race Calendar</span>
          <button
            onClick={() => setShowStandings(true)}
            className="text-[10px] text-[#555] hover:text-[#aaa] tracking-wider uppercase transition-colors border border-[#2a2a2a] hover:border-[#444] px-2 py-0.5 rounded"
          >
            2025 Standings
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-1">
          {ALL_CIRCUITS.map((circuit) => {
            const isSelected = selectedCircuitId === circuit.id;
            const status = CIRCUIT_STATUS[circuit.id] ?? "UPCOMING";
            const statusColor = status === "AVAILABLE" ? "#22c55e" : status === "UP NEXT" ? "#eab308" : "#555";
            const trackPathD = pointsToSvgPath(circuit.mainPath);

            return (
              <button
                key={circuit.id}
                onClick={() => selectCircuit(circuit.id)}
                className="shrink-0 w-52 rounded border transition-all text-left p-3"
                style={{
                  borderColor: isSelected ? "#e10600" : "#222",
                  background: isSelected ? "#1a0a0a" : "#111",
                }}
              >
                {/* Round + status */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] text-[#444] tracking-wider">RND {circuit.round}</span>
                  <span className="text-[9px] font-bold tracking-wider" style={{ color: statusColor }}>
                    {status}
                  </span>
                </div>

                {/* Track silhouette */}
                <div className="flex justify-center mb-2">
                  <svg viewBox="0 0 1000 700" width="120" height="72" style={{ overflow: "visible" }}>
                    <path
                      d={trackPathD}
                      fill="none"
                      stroke={isSelected ? "#e10600" : "#444"}
                      strokeWidth={12}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* Name + country */}
                <div className="text-white text-[11px] font-bold leading-tight truncate">
                  {circuit.name}
                </div>
                <div className="text-[#555] text-[9px] mt-0.5 tracking-wider uppercase">
                  {circuit.country} · {circuit.totalLaps} laps
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode buttons — only shown when a circuit is selected */}
      {selectedCircuitId && (
        <div className="flex gap-3 mt-2">
          <Link
            href="/race"
            className="px-8 py-3 text-sm font-bold tracking-widest uppercase rounded border-2 border-[#e10600] text-[#e10600] hover:bg-[#e10600] hover:text-white transition-colors"
          >
            ▶ REPLAY
          </Link>
          <Link
            href="/simulate"
            className="px-8 py-3 text-sm font-bold tracking-widest uppercase rounded border-2 border-[#888] text-[#888] hover:border-white hover:text-white transition-colors"
          >
            ◼ SIMULATE
          </Link>
        </div>
      )}

      {/* Standings modal */}
      {showStandings && (
        <div
          className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4"
          onClick={() => setShowStandings(false)}
        >
          <div
            className="bg-[#111] border border-[#222] rounded w-80 max-h-[80vh] overflow-y-auto font-mono"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#222]">
              <span className="text-[10px] tracking-[0.3em] text-[#e10600] uppercase">2025 Championship</span>
              <button
                onClick={() => setShowStandings(false)}
                className="text-[#555] hover:text-[#aaa] text-xs transition-colors"
              >
                ✕
              </button>
            </div>
            {STANDINGS_2025.map((d, i) => (
              <div
                key={d.id}
                className="flex items-center gap-3 px-4 py-1.5 border-b border-[#1a1a1a] text-xs"
                style={{ borderLeft: `3px solid ${d.teamColor}` }}
              >
                <span className="w-5 text-right text-[#555] tabular-nums shrink-0">{i + 1}</span>
                <span className="w-8 font-bold text-white">{d.id}</span>
                <span className="flex-1 text-[#666] truncate">{d.team}</span>
                <span className="tabular-nums font-bold" style={{ color: i === 0 ? "#ffd700" : "#aaa" }}>
                  {d.points}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
