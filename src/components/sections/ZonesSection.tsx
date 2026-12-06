import { ZoneMap } from "@/components/sections/ZoneMap";
import { IconMapPin } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";
import { zonesSection } from "@/content/home";

export function ZonesSection() {
  return (
    <section id="zones" aria-labelledby="zones-title" className="scroll-mt-28 bg-(--color-primary-soft) py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 id="zones-title" className="section-title text-2xl font-extrabold sm:text-3xl">
          {zonesSection.title}
        </h2>
        <p className="mt-4 max-w-2xl text-base">{zonesSection.intro}</p>
        <ul className="mt-6 flex flex-wrap gap-3">
          {siteConfig.areas.map((area) => (
            <li
              key={area}
              className="inline-flex items-center gap-2 rounded-full bg-(--color-primary) px-5 py-2.5 font-bold text-(--color-primary-contrast)"
            >
              <IconMapPin className="h-4 w-4" />
              {area}
            </li>
          ))}
        </ul>
        {/* TODO <h3 className="mt-8 font-bold">{zonesSection.townsTitle}</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {zonesSection.towns.map((town) => (
            <li key={town} className="max-w-full rounded-full bg-(--color-surface) px-4 py-2 text-sm break-words">
              {town}
            </li>
          ))}
        </ul> */}
        <ZoneMap />
      </div>
    </section>
  );
}
