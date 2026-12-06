// Placement automatique des étiquettes : la carte doit rester lisible quand la liste des communes change.
import { boxesOverlap, type Box, type Point } from "./geometry";

export const MAP_WIDTH = 1200;
export const MAP_HEIGHT = 800;

export type LabelKind = "base" | "main" | "nearby" | "landmark";
export type LabelSide = "center" | "above" | "below" | "right" | "left";
export type LabelRequest = { text: string; kind: LabelKind; anchor: Point };
export type PlacedLabel = LabelRequest & { side: LabelSide };

/*
 * Les étiquettes sont du texte HTML : leur taille en pixels ne suit pas celle de la carte. On vérifie les
 * collisions à la plus petite largeur où chaque famille est affichée (voir les classes de ZoneMap.tsx).
 */
type Screen = { width: number; fonts: Record<LabelKind, number>; pinHeight: number };

export const COMPACT_SCREEN: Screen = { width: 330, fonts: { base: 11, main: 12, nearby: 12, landmark: 12 }, pinHeight: 34 };
export const WIDE_SCREEN: Screen = { width: 730, fonts: { base: 14, main: 18, nearby: 12, landmark: 12 }, pinHeight: 52 };

const PIN_SIDES: LabelSide[] = ["below", "right", "left"];
const AREA_SIDES: LabelSide[] = ["center", "below", "above"];

const isPinned = (kind: LabelKind) => kind === "base" || kind === "main";

// Décalages en pixels d'écran, identiques à ceux des classes CSS de ZoneMap.tsx.
function topLeft(side: LabelSide, size: { w: number; h: number }, pinned: boolean): Point {
  const { w, h } = size;
  if (side === "below") return [-w / 2, pinned ? 2 : 12];
  if (side === "above") return [-w / 2, -h - 12];
  if (side === "right") return [16, -h / 2 - 8];
  if (side === "left") return [-w - 16, -h / 2 - 8];
  return [-w / 2, -h / 2];
}

export function labelBox(label: PlacedLabel, screen: Screen): Box {
  const scale = MAP_WIDTH / screen.width;
  const font = screen.fonts[label.kind];
  const size = { w: label.text.length * font * 0.58 + font * 1.4, h: font * 1.7 };
  const [dx, dy] = topLeft(label.side, size, isPinned(label.kind));
  const minX = label.anchor[0] + dx * scale;
  const minY = label.anchor[1] + dy * scale;
  return { minX, minY, maxX: minX + size.w * scale, maxY: minY + size.h * scale };
}

export function pinBox([x, y]: Point, screen: Screen): Box {
  const height = (screen.pinHeight * MAP_WIDTH) / screen.width;
  return { minX: x - height * 0.36, minY: y - height, maxX: x + height * 0.36, maxY: y };
}

const isInFrame = (box: Box) => box.minX >= 0 && box.minY >= 0 && box.maxX <= MAP_WIDTH && box.maxY <= MAP_HEIGHT;

const fits = (box: Box, taken: readonly Box[]) => isInFrame(box) && !taken.some((other) => boxesOverlap(box, other));

function findSide(request: LabelRequest, taken: readonly Box[], screen: Screen): PlacedLabel | null {
  const sides = isPinned(request.kind) ? PIN_SIDES : AREA_SIDES;
  const candidates = sides.map((side) => ({ ...request, side }));
  return candidates.find((label) => fits(labelBox(label, screen), taken)) ?? null;
}

/**
 * Base et villes principales : toujours affichées. Communes voisines puis repères : seulement s'ils
 * trouvent une place (les communes voisines restent de toute façon listées en texte sous la carte).
 */
export function placeLabels(requests: readonly LabelRequest[]): PlacedLabel[] {
  const pinned = requests.filter((request) => isPinned(request.kind));
  const pins = pinned.map((request) => request.anchor);
  const compactTaken = pins.map((pin) => pinBox(pin, COMPACT_SCREEN));
  const placed: PlacedLabel[] = pinned.map((request) => {
    const label = findSide(request, compactTaken, COMPACT_SCREEN) ?? { ...request, side: "below" as const };
    compactTaken.push(labelBox(label, COMPACT_SCREEN));
    return label;
  });
  const wideTaken = [...pins.map((pin) => pinBox(pin, WIDE_SCREEN)), ...placed.map((l) => labelBox(l, WIDE_SCREEN))];
  for (const request of requests.filter((r) => !isPinned(r.kind))) {
    const label = findSide(request, wideTaken, WIDE_SCREEN);
    if (!label) continue;
    placed.push(label);
    wideTaken.push(labelBox(label, WIDE_SCREEN));
  }
  return placed;
}
