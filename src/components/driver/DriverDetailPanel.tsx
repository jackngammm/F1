import type { CarState } from "@/types";
import { REFERENCE_LAP_TIME } from "@/lib/sim/motionEngine";

interface DriverDetailPanelProps {
  car: CarState;
  cars: CarState[];
  onClose: () => void;
}

const COMPOUND_COLORS: Record<string, string> = {
  S: "#e8002d",
  M: "#ffd700",
  H: "#ffffff",
};

const COMPOUND_LABELS: Record<string, string> = {
  S: "SOFT",
  M: "MEDIUM",
  H: "HARD",
};

const PIT_PHASE_LABELS: Record<string, string> = {
  entry: "ENTERING",
  lane: "IN LANE",
  stopped: "STOPPED",
  exit: "EXITING",
};

function computeGapToAhead(car: CarState, cars: CarState[]): number | null {
  if (car.position === 1) return null;
  const ahead = cars.find((c) => c.position === car.position - 1);
  if (!ahead) return null;
  const diff =
    (ahead.lap - 1 + ahead.progress) - (car.lap - 1 + car.progress);
  return Math.max(0, diff * REFERENCE_LAP_TIME);
}

function formatLapTime(seconds: number | null): string {
  if (seconds === null) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toFixed(3).padStart(6, "0")}`;
}

function tireHealthColor(health: number): string {
  if (health > 60) return "#22c55e";
  if (health > 30) return "#eab308";
  return "#e10600";
}

function positionColor(pos: number): string {
  if (pos === 1) return "#ffd700";
  if (pos === 2) return "#c0c0c0";
  if (pos === 3) return "#cd7f32";
  return "#ffffff";
}

export function DriverDetailPanel({ car, cars, onClose }: DriverDetailPanelProps) {
  const gapAhead = computeGapToAhead(car, cars);
  const healthColor = tireHealthColor(car.tireHealth);
  const stintLength = car.lap - car.stintStartLap + 1;
  const pitCount = car.pitComplete ? 1 : 0;

  return (
    <div className="shrink-0 border-t border-[#222] bg-[#0d0d0d] font-mono relative"
         style={{ height: "130px" }}>
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-2 right-3 text-[#555] hover:text-[#aaa] text-xs leading-none transition-colors"
        aria-label="Close driver panel"
      >
        ✕
      </button>

      <div className="flex h-full">
        {/* ── Section 1: Identity ── */}
        <div
          className="flex flex-col justify-center px-4 py-3 shrink-0 border-r border-[#1e1e1e]"
          style={{
            width: "160px",
            borderLeft: `4px solid ${car.teamColor}`,
          }}
        >
          <div className="text-white font-bold text-sm tracking-wide leading-tight">
            {car.name.toUpperCase()}
          </div>
          <div className="text-[#555] text-[10px] mt-0.5">
            #{car.number} · {car.team.toUpperCase()}
          </div>
          <div
            className="text-2xl font-bold mt-1 tabular-nums leading-none"
            style={{ color: positionColor(car.position) }}
          >
            P{car.position}
          </div>
          {car.inPit && (
            <div className="mt-1 text-[10px] font-bold tracking-widest text-[#ffd700] animate-pulse">
              {PIT_PHASE_LABELS[car.pitPhase] ?? "IN PIT"}
            </div>
          )}
        </div>

        {/* ── Section 2: Gaps ── */}
        <div className="flex flex-col justify-center px-4 py-3 shrink-0 border-r border-[#1e1e1e]"
             style={{ width: "150px" }}>
          <div className="text-[10px] text-[#555] uppercase tracking-wider mb-2">Gaps</div>
          <div className="flex flex-col gap-1.5">
            <div>
              <div className="text-[9px] text-[#444] tracking-wider">TO LEADER</div>
              <div
                className="text-sm font-bold tabular-nums"
                style={{ color: car.position === 1 ? "#e10600" : "#aaa" }}
              >
                {car.position === 1 ? "LEADER" : `+${car.gapToLeader.toFixed(2)}s`}
              </div>
            </div>
            <div>
              <div className="text-[9px] text-[#444] tracking-wider">TO CAR AHEAD</div>
              <div className="text-sm font-bold tabular-nums text-[#aaa]">
                {gapAhead === null ? "—" : `+${gapAhead.toFixed(2)}s`}
              </div>
            </div>
          </div>
        </div>

        {/* ── Section 3: Tires ── */}
        <div className="flex flex-col justify-center px-4 py-3 shrink-0 border-r border-[#1e1e1e]"
             style={{ width: "190px" }}>
          <div className="text-[10px] text-[#555] uppercase tracking-wider mb-2">Tires</div>

          {/* Compound badge */}
          <div className="flex items-center gap-2 mb-2">
            <span
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border"
              style={{
                color: COMPOUND_COLORS[car.compound] ?? "#888",
                borderColor: COMPOUND_COLORS[car.compound] ?? "#888",
                background: `${COMPOUND_COLORS[car.compound] ?? "#888"}18`,
              }}
            >
              {car.compound}
            </span>
            <span className="text-[10px] text-[#555]">
              {COMPOUND_LABELS[car.compound] ?? car.compound}
            </span>
          </div>

          {/* Tire health bar */}
          <div className="mb-1">
            <div className="flex justify-between mb-0.5">
              <span className="text-[9px] text-[#444] tracking-wider">HEALTH</span>
              <span className="text-[10px] font-bold tabular-nums" style={{ color: healthColor }}>
                {Math.round(car.tireHealth)}%
              </span>
            </div>
            <div className="h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-none"
                style={{
                  width: `${car.tireHealth}%`,
                  background: healthColor,
                }}
              />
            </div>
          </div>

          {/* Stint */}
          <div className="text-[9px] text-[#444] mt-1">
            STINT <span className="text-[#777]">LAP {stintLength}</span>
          </div>
        </div>

        {/* ── Section 4: Timing + Pit ── */}
        <div className="flex flex-col justify-center px-4 py-3 flex-1">
          <div className="text-[10px] text-[#555] uppercase tracking-wider mb-2">Timing</div>
          <div className="flex flex-col gap-1.5">
            <div>
              <div className="text-[9px] text-[#444] tracking-wider">LAST LAP</div>
              <div className="text-sm font-bold tabular-nums text-[#aaa]">
                {formatLapTime(car.lastLapTime)}
              </div>
            </div>
            <div>
              <div className="text-[9px] text-[#444] tracking-wider">PIT STOPS</div>
              <div className="text-sm font-bold tabular-nums text-[#aaa]">
                {pitCount} {pitCount === 1 ? "STOP" : "STOPS"}
              </div>
            </div>
            <div>
              <div className="text-[9px] text-[#444] tracking-wider">LAP</div>
              <div className="text-sm font-bold tabular-nums text-[#aaa]">
                {car.lap}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
