import { zoneMapInput, zoneMapTexts } from "@/content/zone-map";
import { buildZoneMap } from "@/lib/zone-map/build";
import type { Point } from "@/lib/zone-map/geometry";
import { MAP_HEIGHT, MAP_WIDTH, type LabelKind, type PlacedLabel } from "@/lib/zone-map/labels";

const position = ([x, y]: Point) => ({ left: `${(x / MAP_WIDTH) * 100}%`, top: `${(y / MAP_HEIGHT) * 100}%` });

// Décalages et tailles repris par le calcul des collisions (lib/zone-map/labels.ts) : les changer ensemble.
function offset({ side, kind }: PlacedLabel): string {
  if (side === "right") return "translate-x-4 -translate-y-[calc(50%+8px)]";
  if (side === "left") return "-translate-x-[calc(100%+16px)] -translate-y-[calc(50%+8px)]";
  if (side === "above") return "-translate-x-1/2 -translate-y-[calc(100%+12px)]";
  if (side === "below") return `-translate-x-1/2 ${kind === "nearby" || kind === "landmark" ? "translate-y-3" : "translate-y-0.5"}`;
  return "-translate-x-1/2 -translate-y-1/2";
}

const PILL = "rounded-full font-extrabold shadow-md";
const KIND_CLASS: Record<LabelKind, string> = {
  base: `${PILL} z-10 -rotate-2 bg-(--color-accent) px-2 py-0.5 text-[0.6875rem] text-(--color-accent-contrast) sm:px-3 sm:py-1 sm:text-sm`,
  main: `${PILL} z-10 rotate-2 bg-(--color-surface-inverse) px-2 py-0.5 text-xs text-(--color-surface-inverse-contrast) sm:px-4 sm:py-1 sm:text-lg`,
  nearby: "hidden rounded-full bg-(--color-surface) px-2.5 py-0.5 text-xs font-bold shadow-md md:block",
  landmark: "hidden text-xs font-semibold text-(--color-text-muted) md:block",
};

function MapPin({ anchor, kind }: { anchor: Point; kind: "base" | "main" }) {
  return (
    <svg
      viewBox="-26 -66 52 70"
      style={position(anchor)}
      className={`absolute -translate-x-1/2 -translate-y-[94%] drop-shadow-md ${
        kind === "base" ? "h-10 fill-(--color-accent) sm:h-16" : "h-9 fill-(--color-surface-inverse) sm:h-14"
      }`}
    >
      <path
        d="M0 0C-8 -13 -22 -23 -22 -40a22 22 0 1 1 44 0C22 -23 8 -13 0 0Z"
        className="stroke-(--color-surface)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {kind === "base" ? (
        <path d="M-11 -40L0 -50L11 -40V-30H3.5V-36.5H-3.5V-30H-11Z" className="fill-(--color-surface)" />
      ) : (
        <circle cx="0" cy="-40" r="8.5" className="fill-(--color-surface)" />
      )}
    </svg>
  );
}

// Les noms sont déjà donnés en texte par la section : le calque décoratif est caché aux lecteurs d'écran.
export function ZoneMap() {
  const map = buildZoneMap(zoneMapInput);
  return (
    <figure className="mx-auto mt-10 max-w-4xl">
      <div className="relative aspect-[3/2] overflow-hidden rounded-(--radius-lg) bg-(--color-surface) shadow-(--shadow-lift)">
        {/* Image vectorielle générée par le site : next/image ne l'optimiserait pas. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/zone-map.svg"
          alt={zoneMapTexts.alt}
          width={MAP_WIDTH}
          height={MAP_HEIGHT}
          loading="lazy"
          className="absolute inset-0 h-full w-full"
        />
        <div aria-hidden="true" className="absolute inset-0 leading-snug whitespace-nowrap">
          {map.seaLabel && (
            <span
              style={position(map.seaLabel)}
              className="absolute -translate-x-1/2 -translate-y-1/2 -rotate-6 text-sm font-extrabold text-(--color-surface) italic sm:text-2xl"
            >
              {zoneMapTexts.seaLabel}
            </span>
          )}
          {map.pins.map((pin) => (
            <MapPin key={pin.anchor.join()} {...pin} />
          ))}
          {map.labels.map((label) => (
            <span key={label.text} style={position(label.anchor)} className={`absolute ${offset(label)} ${KIND_CLASS[label.kind]}`}>
              {label.kind === "base" ? <BaseText text={label.text} /> : label.text}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="mt-3 text-right text-xs text-(--color-text-muted)">
        <a href={zoneMapTexts.creditUrl} rel="noopener noreferrer" className="underline">
          {zoneMapTexts.creditLabel}
        </a>
      </figcaption>
    </figure>
  );
}

// Sur petit écran, seul « Notre base » est affiché : le nom complet déborderait du cadre.
function BaseText({ text }: { text: string }) {
  const [city, suffix] = text.split(", ");
  return (
    <>
      <span className="max-sm:hidden">{city}, </span>
      <span className="inline-block first-letter:uppercase sm:first-letter:normal-case">{suffix}</span>
    </>
  );
}
