"use client";

import { useRef, useState, type ReactNode } from "react";

import { carouselDots, carouselPosition, carouselTargetIndex, type CarouselPosition } from "./carousel-position";

const DOT_LABELS: Record<CarouselPosition, string> = { start: "début", middle: "milieu", end: "fin" };

type CarouselProps = {
  // Préfixe annoncé par chaque point (« Avis : début »).
  label: string;
  itemCount: number;
  // Les éléments <li>.
  children: ReactNode;
};

/*
 * Sous 640 px : cartes à faire glisser (défilement et calage en CSS), la suivante dépasse du bord, et des points
 * indiquent la position. À partir de 640 px : grille classique. Pas de défilement automatique.
 */
export function Carousel({ label, itemCount, children }: CarouselProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const [position, setPosition] = useState<CarouselPosition>("start");
  const dots = carouselDots(itemCount);

  function handleScroll() {
    const list = listRef.current;
    if (!list) return;
    setPosition(carouselPosition(list.scrollLeft, list.scrollWidth - list.clientWidth, itemCount));
  }

  function goTo(target: CarouselPosition) {
    const list = listRef.current;
    const item = list?.children[carouselTargetIndex(target, itemCount)];
    if (!list || !(item instanceof HTMLElement)) return;
    // Sans `behavior` : l'animation suit la classe CSS, donc le réglage « réduire les animations ».
    list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2 });
  }

  return (
    <>
      <ul
        ref={listRef}
        onScroll={handleScroll}
        // Une carte seule prend toute la largeur ; sinon 85 % pour laisser dépasser la suivante.
        className={`relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 py-2 *:min-w-0 max-sm:*:shrink-0 max-sm:*:snap-center sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:p-0 lg:grid-cols-3 ${
          itemCount > 1 ? "max-sm:*:w-[85%]" : "max-sm:*:w-full"
        }`}
      >
        {children}
      </ul>
      {dots.length > 0 && (
        <div className="mt-1 flex justify-center sm:hidden">
          {dots.map((dot) => (
            <button
              key={dot}
              type="button"
              onClick={() => goTo(dot)}
              aria-label={`${label} : ${DOT_LABELS[dot]}`}
              aria-current={position === dot ? "true" : undefined}
              className="flex h-11 w-11 items-center justify-center rounded-full"
            >
              <span
                aria-hidden="true"
                className={`h-2.5 rounded-full transition-all ${
                  position === dot ? "w-7 bg-(--color-accent)" : "w-2.5 bg-(--color-text-muted)"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
