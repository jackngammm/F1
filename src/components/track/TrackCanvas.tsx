"use client";

import React, { useRef, useEffect, useMemo, useCallback } from "react";
import type { CarState, CircuitDefinition } from "@/types";
import { CarMarker } from "./CarMarker";
import {
  buildPathGeometry,
  getPointOnPath,
} from "@/lib/track/trackGeometry";

function pointsToSvgPath(pts: { x: number; y: number }[]): string {
  return pts
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`)
    .join(" ");
}

interface TrackCanvasProps {
  carsRef: React.MutableRefObject<CarState[]>;
  selectedDriverIdRef: React.MutableRefObject<string | null>;
  circuitDef: CircuitDefinition;
}

export const TrackCanvas = React.memo(function TrackCanvas({
  carsRef,
  selectedDriverIdRef,
  circuitDef,
}: TrackCanvasProps) {
  // Map from car ID → <g> SVG element for direct DOM writes
  const elementMapRef = useRef<Map<string, SVGGElement>>(new Map());
  // Map from car ID → ring <circle> element for selection emphasis
  const ringMapRef = useRef<Map<string, SVGCircleElement>>(new Map());

  // Ref to the FPS <text> SVG element — updated directly in RAF
  const fpsTextRef = useRef<SVGTextElement | null>(null);

  // FPS tracking — all refs, never state
  const frameCountRef = useRef<number>(0);
  const lastFpsTimeRef = useRef<number | null>(null);

  // Geometry — built from circuitDef, stored in refs for RAF access
  const mainGeo = useMemo(() => buildPathGeometry(circuitDef.mainPath), [circuitDef]);
  const pitGeo  = useMemo(() => buildPathGeometry(circuitDef.pitLane),  [circuitDef]);
  const mainGeoRef = useRef(mainGeo);
  const pitGeoRef  = useRef(pitGeo);
  useEffect(() => { mainGeoRef.current = mainGeo; pitGeoRef.current = pitGeo; }, [mainGeo, pitGeo]);

  // Capture the initial car list once at mount.
  const initialCars = carsRef.current;

  // Stable callback-ref factories
  const makeCarRef = useCallback(
    (carId: string) => (el: SVGGElement | null) => {
      if (el) elementMapRef.current.set(carId, el);
      else elementMapRef.current.delete(carId);
    },
    []
  );

  const makeRingRef = useCallback(
    (carId: string) => (el: SVGCircleElement | null) => {
      if (el) ringMapRef.current.set(carId, el);
      else ringMapRef.current.delete(carId);
    },
    []
  );

  // 60 Hz RAF loop
  useEffect(() => {
    let rafId: number;

    function frame(timestamp: number) {
      rafId = requestAnimationFrame(frame);

      const cars = carsRef.current;
      const map = elementMapRef.current;
      const rings = ringMapRef.current;
      const selectedId = selectedDriverIdRef.current;

      for (let i = 0; i < cars.length; i++) {
        const car = cars[i];
        const el = map.get(car.id);
        if (!el) continue;

        if (car.inPit) {
          const pos = getPointOnPath(pitGeoRef.current.points, pitGeoRef.current.arcTable, car.pitProgress);
          el.setAttribute("transform", `translate(${pos.x}, ${pos.y}) rotate(${pos.angle})`);
          el.setAttribute("opacity", "0.45");
        } else {
          const pos = getPointOnPath(mainGeoRef.current.points, mainGeoRef.current.arcTable, car.progress);
          el.setAttribute("transform", `translate(${pos.x}, ${pos.y}) rotate(${pos.angle})`);
          el.setAttribute("opacity", "1");
        }

        // Selection ring — toggle based on selectedId
        const ring = rings.get(car.id);
        if (ring) {
          ring.setAttribute("opacity", car.id === selectedId ? "1" : "0");
        }
      }

      // FPS counter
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
  }, []); // empty deps — all data via refs

  const mainPathD = useMemo(() => pointsToSvgPath(circuitDef.mainPath), [circuitDef]);
  const pitPathD  = useMemo(() => pointsToSvgPath(circuitDef.pitLane),  [circuitDef]);

  return (
    <svg
      viewBox="0 0 1000 700"
      className="w-full h-full"
      style={{ background: "transparent" }}
    >
      {/* Track tarmac — wide dark outline */}
      <path
        d={mainPathD}
        fill="none"
        stroke="#2a2a2a"
        strokeWidth={20}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Track surface */}
      <path
        d={mainPathD}
        fill="none"
        stroke="#4a4a4a"
        strokeWidth={15}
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
        opacity={0.35}
      />

      {/* Pit lane — bluer tint to visually differentiate from main track */}
      <path
        d={pitPathD}
        fill="none"
        stroke="#1e2030"
        strokeWidth={11}
        strokeLinecap="round"
      />
      <path
        d={pitPathD}
        fill="none"
        stroke="#3a3d52"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <path
        d={pitPathD}
        fill="none"
        stroke="#555870"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="3 5"
        opacity={0.6}
      />

      {/* Start/finish line — thicker, with SF label */}
      <line
        x1={720}
        y1={546}
        x2={720}
        y2={574}
        stroke="white"
        strokeWidth={3}
        opacity={0.9}
      />
      <text
        x={726}
        y={553}
        fontSize={7}
        fill="rgba(255,255,255,0.5)"
        fontFamily="monospace"
        fontWeight="bold"
      >
        SF
      </text>

      {/* Cars — rendered ONCE at mount; transforms updated via DOM in RAF loop */}
      {initialCars.map((car, i) => {
        const pos = getPointOnPath(mainGeoRef.current.points, mainGeoRef.current.arcTable, car.progress);
        return (
          <CarMarker
            key={car.id}
            ref={makeCarRef(car.id)}
            onRingRef={makeRingRef(car.id)}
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
