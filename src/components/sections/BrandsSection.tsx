import { brands } from "@/content/home";

// Marques installées : une case par marque, toutes de même gabarit (la grille étire les cases d'une même rangée).
export function BrandsSection() {
  return (
    <section id="marques" aria-labelledby="marques-title" className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 id="marques-title" className="section-title text-center text-xl font-extrabold sm:text-2xl">
          {brands.title}
        </h2>
        <div className="mx-auto mt-8 max-w-4xl space-y-8">
          {brands.groups.map((group) => (
            <div key={group.title}>
              <h3 className="font-bold">{group.title}</h3>
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {group.items.map((name) => (
                  <li
                    key={name}
                    className="flex min-h-14 items-center justify-center rounded-(--radius-lg) border border-(--color-border) bg-(--color-surface) px-3 py-2 text-center font-bold break-words"
                  >
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-(--color-text-muted)">{brands.note}</p>
      </div>
    </section>
  );
}
