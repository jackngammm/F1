"use client";

import React from "react";
import type { PathPoint } from "@/types";

interface CarMarkerProps {
  pos: PathPoint;
  teamColor: string;
  number: number;
  isLeader?: boolean;
  onRingRef?: (el: SVGCircleElement | null) => void;
}

export const CarMarker = React.forwardRef<SVGGElement, CarMarkerProps>(
  function CarMarker({ pos, teamColor, number, isLeader, onRingRef }, ref) {
    const w = isLeader ? 14 : 12;
    const h = isLeader ? 7 : 6;

    return (
      <g
        ref={ref}
        transform={`translate(${pos.x}, ${pos.y}) rotate(${pos.angle})`}
      >
        {/* Selection ring — opacity toggled via DOM in RAF loop, no filter */}
        <circle
          ref={onRingRef}
          r={9}
          fill="none"
          stroke="white"
          strokeWidth={2}
          opacity={0}
        />
        {/* Car body — rotated rectangle centered on the path point */}
        <rect
          x={-w / 2}
          y={-h / 2}
          width={w}
          height={h}
          rx={h / 2}
          fill={teamColor}
          stroke="rgba(255,255,255,0.5)"
          strokeWidth={0.8}
        />
        {/* Car number — tiny label, only readable when zoomed */}
        <text
          x={0}
          y={0.5}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={4}
          fill="white"
          fontFamily="monospace"
          fontWeight="bold"
          style={{ userSelect: "none", pointerEvents: "none" }}
        >
          {number}
        </text>
      </g>
    );
  }
);
