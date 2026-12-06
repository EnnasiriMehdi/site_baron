import { company, companyFacts } from "@/content/home";
import { IconBadge } from "@/components/ui/IconBadge";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { IconCheck, IconClock, IconShieldCheck, IconWrench } from "@/components/ui/icons";

// Une icône par fait, dans l'ordre de content/home.ts (interlocuteur, expérience, qualifications, assurances).
const icons = [IconWrench, IconClock, IconCheck, IconShieldCheck] as const;

export function WhyUsSection() {
  return (
    <section id="entreprise" aria-labelledby="entreprise-title" className="scroll-mt-28 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="min-w-0">
            <h2 id="entreprise-title" className="section-title text-2xl font-extrabold sm:text-3xl">
              {company.title}
            </h2>
            <p className="mt-4 text-base break-words text-(--color-text-muted)">{company.intro}</p>
          </div>
          {/* Coins asymétriques : le cadre de la future photo (next/image). */}
          <ImagePlaceholder label={company.photoLabel} className="aspect-[4/3] rounded-3xl rounded-tl-[6rem] p-4 text-center" />
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {companyFacts.map((fact, index) => {
            const Icon = icons[index];
            return (
              <li
                key={fact.title}
                className="card-lift flex min-w-0 flex-col gap-3 rounded-(--radius-lg) border border-(--color-border) bg-(--color-surface) p-6"
              >
                <IconBadge tone={index === 0 ? "accent" : "primary"}>
                  <Icon className="h-full w-full" />
                </IconBadge>
                <h3 className="font-bold break-words">{fact.title}</h3>
                <p className="text-base break-words text-(--color-text-muted)">{fact.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
