// Construit la carte à partir des seuls noms de communes : cadrage, tracés, repères et étiquettes.
import { isPlaceholder, placeholderText } from "@/lib/content-guard";
import { boundingBox, boxesOverlap, mainCentroid, roundedPath, type Point, type Ring } from "./geometry";
import { MAP_HEIGHT, MAP_WIDTH, placeLabels, type LabelKind, type LabelRequest, type PlacedLabel } from "./labels";
import { seaDecoration } from "./sea";

/** Contours en [longitude, latitude], par nom officiel de commune. */
export type CommuneShapes = Readonly<Record<string, readonly (readonly (readonly number[])[])[]>>;
export type ZonePlaces = {
  base: string;
  main: readonly string[];
  nearby: readonly string[];
  landmarks: readonly string[];
};
export type ZoneMapInput = { communes: CommuneShapes; places: ZonePlaces; baseSuffix: string };

export type ZoneMap = {
  paths: { land: string; main: string; nearby: string; base: string };
  routes: string[];
  waves: Point[];
  seaLabel: Point | null;
  pins: { kind: "base" | "main"; anchor: Point }[];
  labels: PlacedLabel[];
};

export class UnknownCommuneError extends Error {
  constructor(name: string) {
    super(`Commune introuvable pour la carte : « ${name} » (nom officiel attendu, départements couverts seulement).`);
    this.name = "UnknownCommuneError";
  }
}

type Place = { name: string; text: string; kind: LabelKind };

const PADDING = 0.09;
const PATH_TOLERANCE = 2.2;
const KM_PER_LATITUDE = 111.1;

// Un exemple [<…>] reste affiché tel quel ; s'il ne désigne aucune commune, il est seulement ignoré.
function resolve(communes: CommuneShapes, value: string, kind: LabelKind): Place[] {
  const name = placeholderText(value);
  if (communes[name]) return [{ name, text: value, kind }];
  if (isPlaceholder(value)) return [];
  throw new UnknownCommuneError(value);
}

// Chaque commune n'apparaît qu'une fois, dans la famille la plus importante.
function listPlaces({ communes, places, baseSuffix }: ZoneMapInput): Place[] {
  const all = [
    ...resolve(communes, places.base, "base").map((p) => ({ ...p, text: `${p.text}, ${baseSuffix}` })),
    ...places.main.flatMap((value) => resolve(communes, value, "main")),
    ...places.nearby.flatMap((value) => resolve(communes, value, "nearby")),
    ...places.landmarks.flatMap((value) => resolve(communes, value, "landmark")),
  ];
  return all.filter((place, index) => all.findIndex((other) => other.name === place.name) === index);
}

// Projection plane centrée sur les communes servies, avec marge, au format 3:2.
function projection(points: Ring): (point: readonly number[]) => Point {
  const geo = boundingBox(points);
  const shrink = Math.cos((((geo.minY + geo.maxY) / 2) * Math.PI) / 180);
  const widthKm = (geo.maxX - geo.minX) * shrink * KM_PER_LATITUDE;
  const heightKm = (geo.maxY - geo.minY) * KM_PER_LATITUDE;
  const unitsPerKm = Math.min(MAP_WIDTH / widthKm, MAP_HEIGHT / heightKm) / (1 + 2 * PADDING);
  const [centerX, centerY] = [(geo.minX + geo.maxX) / 2, (geo.minY + geo.maxY) / 2];
  return ([lon, lat]) => [
    MAP_WIDTH / 2 + (lon - centerX) * shrink * KM_PER_LATITUDE * unitsPerKm,
    MAP_HEIGHT / 2 - (lat - centerY) * KM_PER_LATITUDE * unitsPerKm,
  ];
}

function projectShapes(input: ZoneMapInput, served: readonly Place[]) {
  const points = served.flatMap((p) => input.communes[p.name].flat()).map(([lon, lat]) => [lon, lat] as const);
  const project = projection(points);
  const frame = { minX: 0, minY: 0, maxX: MAP_WIDTH, maxY: MAP_HEIGHT };
  const shapes = new Map<string, Ring[]>();
  for (const [name, rings] of Object.entries(input.communes)) {
    const projected = rings.map((ring) => ring.map(project));
    if (projected.some((ring) => boxesOverlap(boundingBox(ring), frame))) shapes.set(name, projected);
  }
  return shapes;
}

// Trajet en pointillés, bombé vers le haut, de la base à une ville.
function route([ax, ay]: Point, [bx, by]: Point): string {
  const side = bx >= ax ? 1 : -1;
  const control = [(ax + bx) / 2 + (by - ay) * 0.22 * side, (ay + by) / 2 - Math.abs(bx - ax) * 0.22];
  return `M${Math.round(ax)} ${Math.round(ay)}Q${control.map(Math.round).join(" ")} ${Math.round(bx)} ${Math.round(by)}`;
}

export function buildZoneMap(input: ZoneMapInput): ZoneMap {
  const places = listPlaces(input);
  const shapes = projectShapes(input, places.filter((p) => p.kind !== "landmark"));
  const visible = places.filter((p) => shapes.has(p.name));
  const pathOf = (names: string[]) =>
    names.flatMap((name) => shapes.get(name) ?? []).map((ring) => roundedPath(ring, PATH_TOLERANCE)).join("");
  const namesOf = (kind: LabelKind) => visible.filter((p) => p.kind === kind).map((p) => p.name);
  const requests: LabelRequest[] = visible.map((p) => ({
    text: p.text,
    kind: p.kind,
    anchor: mainCentroid(shapes.get(p.name) ?? []),
  }));
  const pins = requests.flatMap(({ kind, anchor }) => (kind === "base" || kind === "main" ? [{ kind, anchor }] : []));
  const base = pins.find((pin) => pin.kind === "base");
  const sea = seaDecoration([...shapes.values()].flat());
  return {
    paths: { land: pathOf([...shapes.keys()]), main: pathOf(namesOf("main")), nearby: pathOf(namesOf("nearby")), base: pathOf(namesOf("base")) },
    routes: base ? pins.filter((pin) => pin !== base).map((pin) => route(base.anchor, pin.anchor)) : [],
    waves: sea.waves,
    seaLabel: sea.label,
    pins,
    labels: placeLabels(requests),
  };
}
