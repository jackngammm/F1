import type { CarState } from "@/types";

interface TimingTowerProps {
  cars: CarState[];
  isFinished: boolean;
  winnerId: string | null;
  selectedDriverId?: string | null;
  onSelectDriver?: (id: string) => void;
}

function formatGap(gap: number, position: number): string {
  if (position === 1) return "LEADER";
  return `+${gap.toFixed(1)}s`;
}

const COMPOUND_COLORS: Record<string, string> = {
  S: "#e8002d",  // red — Soft
  M: "#ffd700",  // yellow — Medium
  H: "#ffffff",  // white — Hard
};

export function TimingTower({
  cars,
  isFinished,
  winnerId,
  selectedDriverId,
  onSelectDriver,
}: TimingTowerProps) {
  const sorted = [...cars].sort((a, b) => a.position - b.position);

  return (
    <div className="w-[180px] shrink-0 flex flex-col bg-[#111] border-l border-[#222] overflow-y-auto font-mono">
      {/* Tower header */}
      <div className="px-3 py-1.5 border-b border-[#222] text-[10px] tracking-widest text-[#444] uppercase">
        Timing Tower
      </div>

      {/* Driver rows */}
      {sorted.map((car) => {
        const isSelected = car.id === selectedDriverId;
        return (
          <div
            key={car.id}
            onClick={() => onSelectDriver?.(car.id)}
            className="flex items-center gap-2 px-2 py-1 border-b border-[#1a1a1a] text-xs cursor-pointer transition-colors hover:bg-[#1a1a1a]"
            style={{
              borderLeft: `3px solid ${car.teamColor}`,
              background: isSelected ? "#1c1c2a" : undefined,
            }}
          >
            {/* Position number */}
            <span
              className="w-4 text-right text-[11px] tabular-nums shrink-0"
              style={{ color: isSelected ? "#e10600" : "#777" }}
            >
              {car.position}
            </span>

            {/* Driver abbreviation */}
            <span
              className="w-8 font-bold tracking-wider text-[11px] shrink-0"
              style={{ color: isSelected ? "white" : "#ccc" }}
            >
              {car.id}
            </span>

            {/* Compound badge */}
            <span
              className="w-4 text-center text-[10px] font-bold shrink-0 leading-none"
              style={{ color: COMPOUND_COLORS[car.compound] ?? "#888" }}
            >
              {car.compound}
            </span>

            {/* Gap */}
            <span
              className="flex-1 text-right text-[10px] tabular-nums truncate"
              style={{ color: car.position === 1 ? "#e10600" : isSelected ? "#ddd" : "#888" }}
            >
              {formatGap(car.gapToLeader, car.position)}
            </span>
          </div>
        );
      })}

      {/* Finished banner */}
      {isFinished && winnerId && (
        <div className="px-3 py-2 mt-1 text-center text-[10px] tracking-widest text-[#e10600] uppercase">
          Finished
          <div className="text-white mt-0.5">{winnerId} wins</div>
        </div>
      )}
    </div>
  );
}
