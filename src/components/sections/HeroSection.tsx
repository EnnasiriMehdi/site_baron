import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { siteConfig } from "@/config/site";
import { contactSection, hero } from "@/content/home";
import { contactPrivacyShortNotice } from "@/content/legal";
import { IconPhone } from "@/components/ui/icons";

// Mention affichée sous le formulaire de l'en-tête, sur fond sombre.
export function HeroPrivacyNotice() {
  return (
    <p className="mt-2 text-sm break-words text-(--color-primary-contrast)">
      {contactPrivacyShortNotice}{" "}
      <Link
        href="/politique-de-confidentialite"
        className="underline focus-visible:outline-(--color-primary-contrast)"
      >
        Politique de confidentialité
      </Link>
    </p>
  );
}

// `aside` : le formulaire, fourni par la page ; affiché à droite sur ordinateur seulement (à partir de 1024 px).
export function HeroSection({ aside }: { aside: ReactNode }) {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <Image
        src="/images/technicien-reglage-chaudiere.png"
        alt={`Technicien ${siteConfig.name} réglant une chaudière murale`}
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      {/* Voile en dégradé : lisibilité du texte clair quel que soit le contenu de la photo (assez opaque
          partout pour rester ≥ 4,5:1 même sur une zone blanche de l'image). */}
      <div className="absolute inset-0 -z-10 bg-(image:--gradient-hero)" aria-hidden="true" />
      {/* Marge basse = marge des sections + 32 px : les chiffres clés viennent chevaucher le bas de l'en-tête. */}
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-20 sm:pt-16 sm:pb-24 lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-center lg:gap-10">
        <div className="max-w-2xl">
          <p className="inline-flex rounded-full bg-(--color-primary-soft) px-3 py-1 text-sm font-semibold text-(--color-primary)">
            {hero.badge}
          </p>
          <h1
            id="hero-title"
            className="mt-4 text-3xl font-extrabold leading-[1.1] tracking-tight text-(--color-primary-contrast) sm:text-5xl"
          >
            {hero.title}
            <span className="mt-3 block text-2xl text-(--color-primary-soft) sm:text-3xl">{hero.titleAccent}</span>
          </h1>
          <p className="mt-6 text-lg break-words text-(--color-primary-contrast)">{hero.intro}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={siteConfig.phone.href}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-(--color-accent) px-7 py-3 text-lg font-bold text-(--color-accent-contrast) focus-visible:outline-(--color-primary-contrast)"
            >
              <IconPhone className="h-5 w-5" />
              Appeler maintenant
            </a>
            <a
              href="#contact"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-(--color-surface) px-7 py-3 font-semibold text-(--color-text) focus-visible:outline-(--color-primary-contrast)"
            >
              {hero.quoteLabel}
            </a>
          </div>
          <p className="mt-3 text-sm break-words text-(--color-primary-contrast)">{hero.quoteNote}</p>
        </div>
        <div className="hidden min-w-0 lg:block">
          <h2 className="mb-3 text-xl font-extrabold text-(--color-primary-contrast)">{contactSection.formTitle}</h2>
          {aside}
        </div>
      </div>
    </section>
  );
}
