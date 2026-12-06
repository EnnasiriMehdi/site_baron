import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { faq } from "@/content/faq";
import { brands, certifications } from "@/content/home";
import { isPlaceholder } from "@/lib/content-guard";
import { serializeJsonLd } from "@/lib/json-ld";
import { ContactForm, drizzleContactOptionsRepository } from "@/features/contact";
import { drizzleRealisationRepository } from "@/features/realisations";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { HeroPrivacyNotice, HeroSection } from "@/components/sections/HeroSection";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { KeyFigures } from "@/components/sections/KeyFigures";
import { LogoStripSection } from "@/components/sections/LogoStripSection";
import { MobileCallBar } from "@/components/sections/MobileCallBar";
import { RealisationsSection } from "@/components/sections/RealisationsSection";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { SiteHeader } from "@/components/sections/SiteHeader";
import { WhyUsSection } from "@/components/sections/WhyUsSection";
import { ZonesSection } from "@/components/sections/ZonesSection";

const MAX_HOMEPAGE_REALISATIONS = 6;

export const metadata: Metadata = {
  // `absolute` : le gabarit « … | nom » du layout racine ne s'applique pas à la page du même niveau.
  title: { absolute: `${siteConfig.name} : installation, entretien, dépannage` },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

// Tant que le nom ou le téléphone restent des TODO(contenu), on n'envoie pas de fausses données
// structurées aux moteurs de recherche (CLAUDE.md, section 12 : ne jamais inventer).
const businessInfoReady = !isPlaceholder(siteConfig.name) && !isPlaceholder(siteConfig.phone.display);

function LocalBusinessJsonLd() {
  if (!businessInfoReady) return null;

  const addressReady =
    !isPlaceholder(siteConfig.address.street) &&
    !isPlaceholder(siteConfig.address.postalCode) &&
    !isPlaceholder(siteConfig.address.city);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["HVACBusiness", "Plumber"],
    name: siteConfig.name,
    telephone: siteConfig.phone.display,
    // url omise tant que le nom de domaine réel n'est pas connu : jamais le domaine TODO(contenu).
    ...(isPlaceholder(siteConfig.url) ? {} : { url: siteConfig.url }),
    email: siteConfig.email,
    areaServed: siteConfig.areas.filter((area) => !isPlaceholder(area)),
    ...(isPlaceholder(siteConfig.legalName) ? {} : { legalName: siteConfig.legalName }),
    ...(isPlaceholder(siteConfig.siret) ? {} : { taxID: siteConfig.siret }),
    ...(addressReady
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: siteConfig.address.street,
            postalCode: siteConfig.address.postalCode,
            addressLocality: siteConfig.address.city,
            addressCountry: siteConfig.address.country,
          },
        }
      : {}),
  };

  // Données de confiance (config/site.ts), mais "<" est quand même échappé par serializeJsonLd.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />;
}

function FaqJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    // Une réponse encore fictive ([<…>]) ne part jamais vers les moteurs de recherche.
    mainEntity: faq
      .filter((item) => !isPlaceholder(item.answer))
      .map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
  };

  // Même raisonnement que LocalBusinessJsonLd (content/faq.ts).
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />;
}

export default async function HomePage() {
  const [realisations, realisationsCount, contactOptions] = await Promise.all([
    drizzleRealisationRepository.listWithPhotos(MAX_HOMEPAGE_REALISATIONS),
    drizzleRealisationRepository.countAll(),
    drizzleContactOptionsRepository.getOptions(),
  ]);

  return (
    <>
      <LocalBusinessJsonLd />
      <FaqJsonLd />
      <SiteHeader />
      <main id="contenu" className="flex-1">
        <HeroSection aside={<ContactForm options={contactOptions} notice={<HeroPrivacyNotice />} />} />
        <KeyFigures />
        <LogoStripSection id="certifications" {...certifications} />
        <ServicesSection />
        <RealisationsSection realisations={realisations} totalCount={realisationsCount} />
        <ReviewsSection />
        <WhyUsSection />
        <LogoStripSection id="marques" {...brands} />
        <HowItWorksSection />
        <ZonesSection />
        <FaqSection />
        <FinalCtaSection contactOptions={contactOptions} />
      </main>
      <SiteFooter />
      <MobileCallBar />
    </>
  );
}
