"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ALL_CIRCUITS } from "@/lib/data/circuits";
import { saveCircuitId, saveReplayMode } from "@/lib/data/strategies";
import { getInitialCars } from "@/lib/data/drivers";

// ── Race status ───────────────────────────────────────────────────
type RaceStatus = "completed" | "next" | "upcoming";

function getRaceStatus(round: number): RaceStatus {
  if (round <= 3) return "completed";
  if (round === 4) return "next";
  return "upcoming";
}

// ── Completed results (rounds 1–3) ───────────────────────────────
const RACE_RESULTS: Record<string, [string, string, string]> = {
  australia: ["RUS", "ANT", "LEC"],
  china:     ["ANT", "RUS", "HAM"],
  japan:     ["ANT", "PIA", "LEC"],
};

const CHAMPIONSHIP_LEADER = "ANT — 68 pts";
const RACES_COMPLETE = 3;

// ── Driver name lookup ────────────────────────────────────────────
const DRIVER_NAMES: Record<string, string> = Object.fromEntries(
  getInitialCars().map((c) => [c.id, c.name])
);

// ── SVG path helper ───────────────────────────────────────────────
function pointsToSvgPath(pts: { x: number; y: number }[]): string {
  return pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
}

// ── Standings data ────────────────────────────────────────────────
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

// ── Status visual config ──────────────────────────────────────────
const STATUS_CONFIG = {
  completed: {
    borderColor: "#22c55e",
    badgeColor:  "#22c55e",
    badgeText:   "✓  DONE",
    rowBg:       undefined,
    dimmed:      false,
  },
  next: {
    borderColor: "#e10600",
    badgeColor:  "#e10600",
    badgeText:   "◉  UP NEXT",
    rowBg:       "#140505",
    dimmed:      false,
  },
  upcoming: {
    borderColor: "#2a2a2a",
    badgeColor:  "#555",
    badgeText:   "UPCOMING",
    rowBg:       undefined,
    dimmed:      true,
  },
} as const;

// ── Component ─────────────────────────────────────────────────────
export default function MenuPage() {
  const router = useRouter();
  const [showStandings, setShowStandings] = useState(false);
  const nextRowRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to the UP NEXT row after mount
  useEffect(() => {
    if (nextRowRef.current) {
      nextRowRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  function handleReplay(circuitId: string) {
    saveCircuitId(circuitId);
    saveReplayMode();
    router.push("/race");
  }

  function handleSimulate(circuitId: string) {
    saveCircuitId(circuitId);
    router.push("/simulate");
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-mono flex flex-col">
      {/* ── Season header ── */}
      <header className="shrink-0 border-b border-[#1a1a1a] px-6 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-[#e10600] text-[10px] tracking-[0.4em] uppercase mb-1">
            Formula 1
          </div>
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-black tracking-tight uppercase leading-tight">
                2026 World Championship
              </h1>
              <div className="flex items-center gap-3 mt-1 text-xs">
                <span className="text-[#555]">P1</span>
                <span className="text-white font-bold">{CHAMPIONSHIP_LEADER}</span>
                <span className="text-[#333]">·</span>
                <span className="text-[#555]">{RACES_COMPLETE} / 22 races</span>
              </div>
            </div>
            <button
              onClick={() => setShowStandings(true)}
              className="text-[10px] text-[#555] hover:text-[#aaa] tracking-wider uppercase transition-colors border border-[#222] hover:border-[#444] px-3 py-1.5 rounded shrink-0"
            >
              2025 Standings
            </button>
          </div>
        </div>
      </header>

      {/* ── Calendar list ── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto py-2">
          {ALL_CIRCUITS.map((circuit) => {
            const status = getRaceStatus(circuit.round);
            const cfg = STATUS_CONFIG[status];
            const result = RACE_RESULTS[circuit.id];
            const trackPathD = pointsToSvgPath(circuit.mainPath);
            const isNext = status === "next";

            return (
              <div
                key={circuit.id}
                ref={isNext ? nextRowRef : null}
                className="flex items-center gap-4 px-4 py-3 border-b border-[#111] transition-colors hover:bg-[#0f0f0f]"
                style={{
                  borderLeft: `4px solid ${cfg.borderColor}`,
                  background: cfg.rowBg,
                }}
              >
                {/* Round number */}
                <div
                  className="w-8 text-center shrink-0"
                >
                  <span
                    className="text-[11px] font-bold tabular-nums"
                    style={{ color: cfg.dimmed ? "#444" : "#888" }}
                  >
                    {circuit.round}
                  </span>
                </div>

                {/* Track silhouette */}
                <div className="shrink-0 opacity-70">
                  <svg
                    viewBox="0 0 1000 700"
                    width="56"
                    height="39"
                    style={{ display: "block" }}
                  >
                    <path
                      d={trackPathD}
                      fill="none"
                      stroke={cfg.borderColor}
                      strokeWidth={18}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                {/* Circuit info */}
                <div className="flex-1 min-w-0">
                  <div
                    className="text-sm font-bold tracking-wide truncate leading-tight"
                    style={{ color: cfg.dimmed ? "#666" : "#eee" }}
                  >
                    {circuit.name.toUpperCase()}
                  </div>
                  <div
                    className="text-[10px] tracking-wider mt-0.5"
                    style={{ color: cfg.dimmed ? "#333" : "#555" }}
                  >
                    {circuit.country} · {circuit.totalLaps} LAPS
                  </div>
                  {/* Podium for completed races */}
                  {result && (
                    <div className="flex items-center gap-2 mt-1">
                      {result.map((driverId, pos) => (
                        <span key={pos} className="text-[9px] tabular-nums">
                          <span className="text-[#444]">P{pos + 1} </span>
                          <span className="text-[#888] font-bold">{DRIVER_NAMES[driverId] ?? driverId}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status badge */}
                <div
                  className="text-[9px] font-bold tracking-wider shrink-0 hidden sm:block"
                  style={{ color: cfg.badgeColor }}
                >
                  {cfg.badgeText}
                </div>

                {/* Action button */}
                <div className="shrink-0">
                  {status === "completed" ? (
                    <button
                      onClick={() => handleReplay(circuit.id)}
                      className="px-3 py-1.5 text-[10px] font-bold tracking-widest uppercase rounded border transition-colors hover:bg-[#e10600]/10"
                      style={{ borderColor: "#e10600", color: "#e10600" }}
                    >
                      ▶ REPLAY
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSimulate(circuit.id)}
                      className="px-3 py-1.5 text-[10px] font-bold tracking-widest uppercase rounded border transition-colors"
                      style={
                        isNext
                          ? { background: "#e10600", borderColor: "#e10600", color: "white" }
                          : { borderColor: "#333", color: "#555", background: "transparent" }
                      }
                      onMouseEnter={(e) => {
                        if (!isNext) {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = "#555";
                          (e.currentTarget as HTMLButtonElement).style.color = "#aaa";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isNext) {
                          (e.currentTarget as HTMLButtonElement).style.borderColor = "#333";
                          (e.currentTarget as HTMLButtonElement).style.color = "#555";
                        }
                      }}
                    >
                      SIMULATE
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Standings modal ── */}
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
    </div>
  );
}
