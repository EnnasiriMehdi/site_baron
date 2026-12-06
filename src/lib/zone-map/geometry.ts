// Géométrie plane pour la carte de la zone d'intervention (fonctions pures).
export type Point = readonly [number, number];
export type Ring = readonly Point[];
export type Box = { minX: number; minY: number; maxX: number; maxY: number };

export function boundingBox(points: Ring): Box {
  const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const [x, y] of points) {
    box.minX = Math.min(box.minX, x);
    box.minY = Math.min(box.minY, y);
    box.maxX = Math.max(box.maxX, x);
    box.maxY = Math.max(box.maxY, y);
  }
  return box;
}

export function boxesOverlap(a: Box, b: Box): boolean {
  return a.minX < b.maxX && b.minX < a.maxX && a.minY < b.maxY && b.minY < a.maxY;
}

function distanceToChord([px, py]: Point, [ax, ay]: Point, [bx, by]: Point): number {
  const length = Math.hypot(bx - ax, by - ay);
  if (!length) return Math.hypot(px - ax, py - ay);
  return Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / length;
}

/** Simplification de Douglas-Peucker : retire les points qui s'écartent de moins de `tolerance`. */
export function simplify(points: Ring, tolerance: number): Point[] {
  if (points.length < 3) return [...points];
  const last = points.length - 1;
  let far = 0;
  let index = 0;
  for (let i = 1; i < last; i++) {
    const distance = distanceToChord(points[i], points[0], points[last]);
    if (distance > far) [far, index] = [distance, i];
  }
  if (far <= tolerance) return [points[0], points[last]];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

function areaAndCentroid(ring: Ring): { area: number; point: Point } {
  let [area, x, y] = [0, 0, 0];
  for (let i = 0; i < ring.length; i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[(i + 1) % ring.length];
    const cross = ax * by - bx * ay;
    area += cross;
    x += (ax + bx) * cross;
    y += (ay + by) * cross;
  }
  return { area: Math.abs(area), point: area ? [x / (3 * area), y / (3 * area)] : ring[0] };
}

/** Centre de surface du plus grand contour (les îles ne déplacent pas le repère). */
export function mainCentroid(rings: readonly Ring[]): Point {
  return rings.map(areaAndCentroid).reduce((best, next) => (next.area > best.area ? next : best)).point;
}

export function isInsideRing([x, y]: Point, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

/** Tracé SVG aux angles arrondis : courbes passant par le milieu de chaque côté. */
export function roundedPath(ring: Ring, tolerance: number): string {
  const points = simplify([...ring, ring[0]], tolerance).slice(0, -1);
  if (points.length < 3) return "";
  const mid = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const text = ([x, y]: Point) => `${Math.round(x)} ${Math.round(y)}`;
  const start = mid(points[points.length - 1], points[0]);
  const curves = points.map((point, i) => `Q${text(point)} ${text(mid(point, points[(i + 1) % points.length]))}`);
  return `M${text(start)}${curves.join("")}Z`;
}
