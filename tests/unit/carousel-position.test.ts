import { describe, expect, it } from "vitest";

import { carouselDots, carouselPosition, carouselTargetIndex } from "@/components/ui/carousel-position";

describe("carouselDots", () => {
  it("n'affiche aucun point avec un seul élément ou aucun", () => {
    expect(carouselDots(0)).toEqual([]);
    expect(carouselDots(1)).toEqual([]);
  });

  it("affiche deux points pour deux éléments", () => {
    expect(carouselDots(2)).toEqual(["start", "end"]);
  });

  it("reste à trois points quel que soit le nombre d'éléments", () => {
    expect(carouselDots(3)).toEqual(["start", "middle", "end"]);
    expect(carouselDots(40)).toEqual(["start", "middle", "end"]);
  });
});

describe("carouselPosition", () => {
  it("indique le début et la fin, à quelques pixels près", () => {
    expect(carouselPosition(0, 1000, 6)).toBe("start");
    expect(carouselPosition(5, 1000, 6)).toBe("start");
    expect(carouselPosition(996, 1000, 6)).toBe("end");
    expect(carouselPosition(1000, 1000, 6)).toBe("end");
  });

  it("indique le milieu pour toute carte intermédiaire", () => {
    expect(carouselPosition(200, 1000, 6)).toBe("middle");
    expect(carouselPosition(800, 1000, 6)).toBe("middle");
  });

  it("bascule à mi-course quand il n'y a que deux éléments", () => {
    expect(carouselPosition(100, 300, 2)).toBe("start");
    expect(carouselPosition(200, 300, 2)).toBe("end");
  });
});

describe("carouselTargetIndex", () => {
  it("mène à la première, à la centrale et à la dernière carte", () => {
    expect(carouselTargetIndex("start", 5)).toBe(0);
    expect(carouselTargetIndex("middle", 5)).toBe(2);
    expect(carouselTargetIndex("end", 5)).toBe(4);
  });
});
