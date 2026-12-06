// Repère les étendues sans commune (la mer) pour y poser le nom de la mer et les vaguelettes.
import { isInsideRing, type Point, type Ring } from "./geometry";
import { MAP_HEIGHT, MAP_WIDTH } from "./labels";

const STEP = 40;
const WAVE_SPACING = 170;
const MAX_WAVES = 9;
// Demi-dimensions réservées au nom de la mer, en unités de la carte.
const LABEL_HALF_WIDTH = 140;
const LABEL_HALF_HEIGHT = 50;

type SeaPoint = { point: Point; clearance: number };

function seaPoints(rings: readonly Ring[]): SeaPoint[] {
  const vertices = rings.flat();
  const found: SeaPoint[] = [];
  for (let x = STEP; x < MAP_WIDTH; x += STEP) {
    for (let y = STEP; y < MAP_HEIGHT; y += STEP) {
      if (rings.some((ring) => isInsideRing([x, y], ring))) continue;
      const clearance = vertices.reduce((min, [vx, vy]) => Math.min(min, Math.hypot(vx - x, vy - y)), Infinity);
      found.push({ point: [x, y], clearance });
    }
  }
  return found;
}

// Le meilleur emplacement est le plus éloigné à la fois de la côte et des bords du cadre.
function labelScore({ point: [x, y], clearance }: SeaPoint): number {
  const edgeX = Math.min(x, MAP_WIDTH - x) - LABEL_HALF_WIDTH;
  const edgeY = Math.min(y, MAP_HEIGHT - y) - LABEL_HALF_HEIGHT;
  return Math.min(clearance, edgeX, edgeY * 2);
}

export function seaDecoration(rings: readonly Ring[]): { label: Point | null; waves: Point[] } {
  const points = seaPoints(rings).filter((sea) => sea.clearance > STEP);
  const best = [...points].sort((a, b) => labelScore(b) - labelScore(a))[0];
  const label = best && labelScore(best) > 0 ? best.point : null;
  const waves: Point[] = [];
  for (const { point } of points) {
    const [x, y] = point;
    const isFree = (other: Point) => Math.hypot(other[0] - x, other[1] - y) >= WAVE_SPACING;
    const insideEdges = x < MAP_WIDTH - 80 && y < MAP_HEIGHT - STEP;
    const clearOfLabel = !label || Math.abs(label[0] - x) > 180 || Math.abs(label[1] - y) > 80;
    if (waves.length < MAX_WAVES && insideEdges && clearOfLabel && waves.every(isFree)) waves.push(point);
  }
  return { label, waves };
}
