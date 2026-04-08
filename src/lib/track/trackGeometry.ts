import type { TrackPoint, PathPoint } from "@/types";

/**
 * Build a cumulative arc-length table for a polyline.
 * arcTable[i] = total distance from point 0 to point i.
 */
export function buildArcLengthTable(points: TrackPoint[]): number[] {
  const table: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    table.push(table[i - 1] + Math.sqrt(dx * dx + dy * dy));
  }
  return table;
}

/** Total arc length of a path given its table. */
export function totalLength(arcTable: number[]): number {
  return arcTable[arcTable.length - 1];
}

/**
 * Map progress [0, 1) → {x, y, angle} on the polyline.
 * angle is in degrees, pointing in the direction of travel.
 * Uses binary search + linear interpolation.
 */
export function getPointOnPath(
  points: TrackPoint[],
  arcTable: number[],
  progress: number
): PathPoint {
  const total = arcTable[arcTable.length - 1];
  // Wrap progress to [0, 1)
  const p = ((progress % 1) + 1) % 1;
  const target = p * total;

  // Binary search for the segment containing `target`
  let lo = 0;
  let hi = arcTable.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (arcTable[mid] <= target) lo = mid;
    else hi = mid - 1;
  }

  const segStart = arcTable[lo];
  const segEnd = arcTable[lo + 1];
  const segLen = segEnd - segStart;

  let t = segLen > 0 ? (target - segStart) / segLen : 0;
  t = Math.max(0, Math.min(1, t));

  const a = points[lo];
  const b = points[lo + 1] ?? points[0]; // wrap for closed loops

  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;

  // Tangent angle: atan2 of (dx, dy) — note SVG y-axis is flipped
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  return { x, y, angle };
}

/** Pre-built geometry bundle for a single path. */
export interface PathGeometry {
  points: TrackPoint[];
  arcTable: number[];
  length: number;
}

export function buildPathGeometry(points: TrackPoint[]): PathGeometry {
  const arcTable = buildArcLengthTable(points);
  return {
    points,
    arcTable,
    length: arcTable[arcTable.length - 1],
  };
}
