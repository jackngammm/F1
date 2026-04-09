"use client";

import React, { useRef, useEffect, useMemo, useCallback } from "react";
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

// Build geometry once at module level — never re-runs
const mainGeo = buildPathGeometry(BAHRAIN_MAIN_PATH);
const pitGeo = buildPathGeometry(BAHRAIN_PIT_LANE);

function pointsToSvgPath(pts: { x: number; y: number }[]): string {
  return pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`)
    .join(" ");
}

interface TrackCanvasProps {
  carsRef: React.MutableRefObject<CarState[]>;
}

export const TrackCanvas = React.memo(function TrackCanvas({
  carsRef,
}: TrackCanvasProps) {
  // Map from car ID → <g> SVG element for direct DOM writes
  const elementMapRef = useRef<Map<string, SVGGElement>>(new Map());

  // Ref to the FPS <text> SVG element — updated directly in RAF
  const fpsTextRef = useRef<SVGTextElement | null>(null);

  // FPS tracking — all refs, never state
  const frameCountRef = useRef<number>(0);
  const lastFpsTimeRef = useRef<number | null>(null);

  // Capture the initial car list once at mount.
  // React.memo ensures this component only renders once, so this
  // is stable for the lifetime of the component.
  // Car identities (id, teamColor, number) are static for a race session.
  const initialCars = carsRef.current;

  // Stable callback-ref factory — creates a ref callback per car ID.
  // useCallback([]) ensures the same function object is returned on
  // every render, preventing React from triggering null/re-mount cycles.
  const makeCarRef = useCallback(
    (carId: string) => (el: SVGGElement | null) => {
      if (el) {
        elementMapRef.current.set(carId, el);
      } else {
        elementMapRef.current.delete(carId);
      }
    },
    []
  );

  // 60 Hz RAF loop — reads carsRef.current directly, writes SVG transform
  // attributes without going through React at all.
  useEffect(() => {
    let rafId: number;

    function frame(timestamp: number) {
      rafId = requestAnimationFrame(frame);

      const cars = carsRef.current;
      const map = elementMapRef.current;

      for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        const el = map.get(car.id);
        if (!el) continue;
        const pos = getPointOnPath(mainGeo.points, mainGeo.arcTable, car.progress);
        el.setAttribute(
          "transform",
          `translate(${pos.x}, ${pos.y}) rotate(${pos.angle})`
        );
      }

      // FPS counter: update DOM text node once per second
      frameCountRef.current += 1;
      if (lastFpsTimeRef.current === null) {
        lastFpsTimeRef.current = timestamp;
      } else {
        const delta = timestamp - lastFpsTimeRef.current;
        if (delta >= 1000) {
          const fps = Math.round((frameCountRef.current * 1000) / delta);
          if (fpsTextRef.current) {
            fpsTextRef.current.textContent = `${fps} FPS`;
          }
          frameCountRef.current = 0;
          lastFpsTimeRef.current = timestamp;
        }
      }
    }

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, []); // empty deps — loop is permanent; all data access is via refs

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
        x1={720}
        y1={548}
        x2={720}
        y2={572}
        stroke="white"
        strokeWidth={2}
        opacity={0.8}
      />

      {/* Cars — rendered ONCE at mount; transforms updated via DOM in RAF loop */}
      {initialCars.map((car, i) => {
        const pos = getPointOnPath(mainGeo.points, mainGeo.arcTable, car.progress);
        return (
          <CarMarker
            key={car.id}
            ref={makeCarRef(car.id)}
            pos={pos}
            teamColor={car.teamColor}
            number={car.number}
            isLeader={i === 0}
          />
        );
      })}

      {/* FPS counter — bottom-right corner, DOM-direct update in RAF */}
      <text
        ref={fpsTextRef}
        x={980}
        y={690}
        textAnchor="end"
        fontSize={10}
        fill="#444"
        fontFamily="monospace"
      >
        -- FPS
      </text>
    </svg>
  );
});
