import { siteConfig } from "@/config/site";
import { prestationKinds, serviceOffers, servicesSection } from "@/content/home";
import { IconDroplet, IconFlame, IconSnowflake } from "@/components/ui/icons";

// Une icône et un dégradé (tokens.css) par métier, dans l'ordre de siteConfig.services.
const styles = [
  { Icon: IconFlame, background: "var(--gradient-heating)" },
  { Icon: IconSnowflake, background: "var(--gradient-cooling)" },
  { Icon: IconDroplet, background: "var(--gradient-plumbing)" },
] as const;

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-28 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 id="services-title" className="section-title text-2xl font-extrabold sm:text-3xl">
          {servicesSection.title}
        </h2>
        <p className="mt-4 max-w-2xl text-base text-(--color-text-muted)">{servicesSection.intro}</p>
        <ul className="mt-8 flex flex-col gap-6">
          {siteConfig.services.map((service, index) => {
            const { Icon, background } = styles[index];
            return (
              <li
                key={service.slug}
                style={{ backgroundImage: background }}
                className="card-lift min-w-0 rounded-3xl p-5 text-(--color-primary-contrast) sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-(--color-surface)">
                      <Icon className="h-7 w-7 text-(--color-text)" />
                    </span>
                    <h3 className="text-2xl font-extrabold">{service.title}</h3>
                  </div>
                  <a
                    href="#contact"
                    className="inline-flex min-h-11 items-center justify-center rounded-full bg-(--color-surface) px-6 py-3 font-semibold text-(--color-text) focus-visible:outline-(--color-primary-contrast)"
                  >
                    Devis {service.title.toLowerCase()}
                  </a>
                </div>
                <dl className="mt-6 grid gap-4 md:grid-cols-3">
                  {prestationKinds.map((kind) => (
                    <div
                      key={kind.key}
                      className="min-w-0 rounded-(--radius-lg) bg-(--color-surface) p-4 text-(--color-text)"
                    >
                      <dt className="font-bold text-(--color-primary)">{kind.label}</dt>
                      <dd className="mt-1 break-words text-(--color-text-muted)">
                        {serviceOffers[service.slug][kind.key]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
