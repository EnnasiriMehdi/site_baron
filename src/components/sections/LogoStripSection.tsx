type LogoStripSectionProps = {
  // Sert d'ancre et à relier le titre à la section.
  id: string;
  title: string;
  items: readonly string[];
};

// Bande de logos (certifications, marques). Cadres neutres tant que les vrais logos ne sont pas fournis.
export function LogoStripSection({ id, title, items }: LogoStripSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 id={`${id}-title`} className="section-title text-center text-xl font-extrabold sm:text-2xl">
          {title}
        </h2>
        <ul className="mt-8 flex flex-wrap justify-center gap-4">
          {items.map((item) => (
            <li
              key={item}
              className="flex min-h-20 w-40 max-w-full items-center justify-center rounded-(--radius-lg) border border-dashed border-(--color-border) bg-(--color-surface-muted) px-3 py-2 text-center text-sm font-semibold break-words text-(--color-text-muted)"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
