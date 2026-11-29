/*
 * Points d'un carrousel : au lieu d'un point par élément (illisible au-delà de quelques cartes), trois repères au
 * plus, début, milieu et fin. Logique pure, sans DOM, pour être testée.
 */
export type CarouselPosition = "start" | "middle" | "end";

// Marge en pixels : le défilement s'arrête rarement sur une valeur exacte.
const EDGE_TOLERANCE = 8;

export function carouselDots(itemCount: number): CarouselPosition[] {
  if (itemCount < 2) return [];
  return itemCount === 2 ? ["start", "end"] : ["start", "middle", "end"];
}

// `maxScroll` : distance de défilement totale (largeur du contenu moins largeur visible).
export function carouselPosition(scrollLeft: number, maxScroll: number, itemCount: number): CarouselPosition {
  if (scrollLeft <= EDGE_TOLERANCE) return "start";
  if (scrollLeft >= maxScroll - EDGE_TOLERANCE) return "end";
  // À deux éléments il n'y a pas de milieu : on bascule à mi-course.
  if (itemCount < 3) return scrollLeft < maxScroll / 2 ? "start" : "end";
  return "middle";
}

// Élément à afficher quand on touche un point.
export function carouselTargetIndex(position: CarouselPosition, itemCount: number): number {
  if (position === "start") return 0;
  if (position === "end") return itemCount - 1;
  return Math.floor((itemCount - 1) / 2);
}
