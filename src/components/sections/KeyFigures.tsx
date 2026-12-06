import { keyFigures } from "@/content/home";

// Une couleur par carte, dans l'ordre de content/home.ts.
const tones = [
  "bg-(--color-accent) text-(--color-accent-contrast)",
  "bg-(--color-primary) text-(--color-primary-contrast)",
  "bg-(--color-surface-inverse) text-(--color-surface-inverse-contrast)",
] as const;

// Cartes remontées sur le bas de l'en-tête.
export function KeyFigures() {
  return (
    <ul
      aria-label="En chiffres"
      className="relative z-10 mx-auto -mt-8 grid max-w-6xl gap-3 px-4 sm:grid-cols-3 sm:gap-5"
    >
      {keyFigures.map((figure, index) => (
        <li key={figure.label} className={`card-lift min-w-0 rounded-(--radius-lg) p-5 shadow-md ${tones[index]}`}>
          <p className="text-3xl font-extrabold break-words sm:text-4xl">{figure.value}</p>
          <p className="mt-1 font-medium">{figure.label}</p>
        </li>
      ))}
    </ul>
  );
}
