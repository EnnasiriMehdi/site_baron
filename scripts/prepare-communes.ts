/*
 * Allège les contours des communes pour la carte (à relancer seulement pour ajouter un département).
 *   npx tsx scripts/prepare-communes.ts <communes-06.geojson> <communes-83.geojson> …
 * Source : https://geo.api.gouv.fr/departements/<code>/communes?format=geojson&geometry=contour (licence ODbL).
 */
import fs from "node:fs";
import path from "node:path";
import { simplify, type Point } from "../src/lib/zone-map/geometry";

// Environ 110 m : invisible à l'échelle de la carte.
const TOLERANCE_DEGREES = 0.001;

type Feature = {
  properties: { nom: string };
  geometry: { type: "Polygon"; coordinates: Point[][] } | { type: "MultiPolygon"; coordinates: Point[][][] };
};

const round = (value: number) => Math.round(value * 10_000) / 10_000;

// Contour extérieur seulement : les enclaves sont recouvertes par la commune qui les occupe.
function outerRings({ geometry }: Feature): number[][][] {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons
    .map((polygon) => simplify(polygon[0], TOLERANCE_DEGREES).slice(0, -1))
    .filter((ring) => ring.length >= 3)
    .map((ring) => ring.map(([lon, lat]) => [round(lon), round(lat)]));
}

const files = process.argv.slice(2);
if (!files.length) throw new Error("Indiquer au moins un fichier GeoJSON de communes.");

const communes: Record<string, number[][][]> = {};
for (const file of files) {
  const { features } = JSON.parse(fs.readFileSync(file, "utf8")) as { features: Feature[] };
  for (const feature of features) {
    const name = feature.properties.nom;
    if (communes[name]) throw new Error(`Nom de commune en double : ${name}`);
    communes[name] = outerRings(feature);
  }
}

const target = path.join(__dirname, "../src/content/geo/communes.json");
fs.mkdirSync(path.dirname(target), { recursive: true });
const data = {
  source: "https://www.data.gouv.fr/datasets/contours-administratifs (d'après IGN Admin Express), contours simplifiés",
  license: "ODbL 1.0 — http://opendatacommons.org/licenses/odbl/summary/",
  communes,
};
fs.writeFileSync(target, `${JSON.stringify(data)}\n`);
console.log(`${Object.keys(communes).length} communes, ${Math.round(fs.statSync(target).size / 1024)} Ko`);
