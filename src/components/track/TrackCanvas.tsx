"use client";

import { useMemo } from "react";
import type { CarState } from "@/types";
import { CarMarker } from "./CarMarker";
import {
  BAHRAIN_MAIN_PATH,
  BAHRAIN_PIT_LANE,
} from "@/lib/track/bahrainPath";
import {
  buildPathGeometry,
  getPointOnPath,
} from "@/lib/track/trackGeometry";

// Build geometry once at module level (not per render)
const mainGeo = buildPathGeometry(BAHRAIN_MAIN_PATH);
const pitGeo = buildPathGeometry(BAHRAIN_PIT_LANE);

function pointsToSvgPath(pts: { x: number; y: number }[]): string {
  return pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`)
    .join(" ");
}

interface TrackCanvasProps {
  cars: CarState[];
}

export function TrackCanvas({ cars }: TrackCanvasProps) {
  const mainPathD = useMemo(() => pointsToSvgPath(BAHRAIN_MAIN_PATH), []);
  const pitPathD = useMemo(() => pointsToSvgPath(BAHRAIN_PIT_LANE), []);

  return (
    <svg
      viewBox="0 0 1000 700"
      className="w-full h-full"
      style={{ background: "transparent" }}
    >
      {/* Track tarmac — wide gray stroke */}
      <path
        d={mainPathD}
        fill="none"
        stroke="#3a3a3a"
        strokeWidth={18}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Track surface */}
      <path
        d={mainPathD}
        fill="none"
        stroke="#555"
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Track center line */}
      <path
        d={mainPathD}
        fill="none"
        stroke="#666"
        strokeWidth={1}
        strokeDasharray="6 8"
        strokeLinecap="round"
        opacity={0.4}
      />

      {/* Pit lane */}
      <path
        d={pitPathD}
        fill="none"
        stroke="#3a3a3a"
        strokeWidth={10}
        strokeLinecap="round"
      />
      <path
        d={pitPathD}
        fill="none"
        stroke="#4a4a4a"
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray="4 4"
        opacity={0.7}
      />

      {/* Start/finish line */}
      <line
        x1={720} y1={548}
        x2={720} y2={572}
        stroke="white"
        strokeWidth={2}
        opacity={0.8}
      />

      {/* Cars */}
      {cars.map((car, i) => {
        const pos = getPointOnPath(mainGeo.points, mainGeo.arcTable, car.progress);
        return (
          <CarMarker
            key={car.id}
            pos={pos}
            teamColor={car.teamColor}
            number={car.number}
            isLeader={i === 0}
          />
        );
      })}
    </svg>
  );
}
