import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { zoneMapInput } from "@/content/zone-map";
import { placeholderText } from "@/lib/content-guard";
import { renderBackground, rootTokens } from "@/lib/zone-map/background-svg";
import { buildZoneMap, UnknownCommuneError, type ZonePlaces } from "@/lib/zone-map/build";
import { boxesOverlap, isInsideRing, mainCentroid, simplify, type Point } from "@/lib/zone-map/geometry";
import { COMPACT_SCREEN, labelBox, MAP_HEIGHT, MAP_WIDTH, placeLabels, WIDE_SCREEN } from "@/lib/zone-map/labels";

const tokens = fs.readFileSync(path.resolve(__dirname, "../../src/styles/tokens.css"), "utf8");

const square: Point[] = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10],
];

const withPlaces = (places: Partial<ZonePlaces>) => ({
  ...zoneMapInput,
  places: { ...zoneMapInput.places, ...places },
});

const hasOverlap = (boxes: ReturnType<typeof labelBox>[]) =>
  boxes.some((box, i) => boxes.slice(i + 1).some((other) => boxesOverlap(box, other)));

describe("géométrie de la carte", () => {
  it("retire les points alignés", () => {
    const line: Point[] = [[0, 0], [5, 0.01], [10, 0]];
    expect(simplify(line, 1)).toEqual([[0, 0], [10, 0]]);
  });

  it("place le repère au centre du plus grand contour, sans tenir compte d'une île", () => {
    const island: Point[] = [[50, 50], [51, 50], [51, 51]];
    expect(mainCentroid([island, square])).toEqual([5, 5]);
  });

  it("distingue l'intérieur de l'extérieur d'un contour", () => {
    expect(isInsideRing([5, 5], square)).toBe(true);
    expect(isInsideRing([15, 5], square)).toBe(false);
  });
});

describe("placement des étiquettes", () => {
  it("écarte deux villes proches et abandonne une commune voisine sans place", () => {
    const placed = placeLabels([
      { text: "Cannes", kind: "main", anchor: [600, 400] },
      { text: "Antibes", kind: "main", anchor: [680, 380] },
      { text: "Une commune au nom très long", kind: "nearby", anchor: [10, 10] },
    ]);

    expect(placed.map((label) => label.text)).toEqual(["Cannes", "Antibes"]);
    expect(placed[0].side).not.toBe(placed[1].side);
  });
});

describe("carte de la zone d'intervention", () => {
  const map = buildZoneMap(zoneMapInput);
  const textsOf = (kind: string) => map.labels.filter((l) => l.kind === kind).map((l) => l.text);

  it("affiche la base et toutes les villes principales", () => {
    expect(textsOf("base")).toEqual(["Montauroux, notre base"]);
    expect(textsOf("main").sort()).toEqual([...zoneMapInput.places.main].sort());
    expect(map.routes).toHaveLength(zoneMapInput.places.main.length);
  });

  it("garde le repère [<…>] des communes non confirmées", () => {
    const nearby = textsOf("nearby");
    expect(nearby.length).toBeGreaterThan(0);
    expect(nearby.every((text) => zoneMapInput.places.nearby.includes(text))).toBe(true);
  });

  it.each([
    ["petit écran", COMPACT_SCREEN, ["base", "main"]],
    ["grand écran", WIDE_SCREEN, ["base", "main", "nearby", "landmark"]],
  ])("ne superpose pas les étiquettes sur %s", (_, screen, kinds) => {
    const boxes = map.labels.filter((l) => kinds.includes(l.kind)).map((l) => labelBox(l, screen));
    expect(hasOverlap(boxes)).toBe(false);
  });

  it("garde repères et étiquettes dans le cadre", () => {
    for (const { anchor } of [...map.pins, ...map.labels]) {
      if (anchor[0] < 0 || anchor[0] > MAP_WIDTH) expect.unreachable(`hors cadre : ${anchor}`);
      expect(anchor[1]).toBeGreaterThanOrEqual(0);
      expect(anchor[1]).toBeLessThanOrEqual(MAP_HEIGHT);
    }
  });

  it("trouve la mer", () => {
    expect(map.seaLabel).not.toBeNull();
    expect(map.waves.length).toBeGreaterThan(0);
  });

  it("se recadre quand les zones changent", () => {
    const wider = buildZoneMap(withPlaces({ main: ["Cannes", "Menton"] }));

    expect(wider.labels.map((l) => l.text)).toContain("Menton");
    expect(wider.paths.main).not.toBe(map.paths.main);
  });

  it("signale une commune mal orthographiée", () => {
    expect(() => buildZoneMap(withPlaces({ main: ["Canne"] }))).toThrow(UnknownCommuneError);
  });

  it("ignore un exemple qui ne désigne aucune commune", () => {
    const placeholder = "[<autre commune>]";
    expect(placeholderText(placeholder)).toBe("autre commune");
    expect(() => buildZoneMap(withPlaces({ nearby: [placeholder] }))).not.toThrow();
  });
});

describe("fond de carte", () => {
  const svg = renderBackground(buildZoneMap(zoneMapInput), tokens);

  it("reprend les couleurs des tokens, sans couleur en dur", () => {
    expect(svg).toContain("--color-primary: #0e7490");
    expect(svg.replace(rootTokens(tokens), "")).not.toMatch(/#[0-9a-f]{6}/i);
  });

  it("reste léger", () => {
    expect(Buffer.byteLength(svg)).toBeLessThan(100 * 1024);
  });

  it("échoue clairement sans bloc de tokens", () => {
    expect(() => rootTokens("body {}")).toThrow();
  });
});
