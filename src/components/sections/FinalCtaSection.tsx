import Link from "next/link";

import { ContactForm, type ContactOptions } from "@/features/contact";
import { siteConfig } from "@/config/site";
import { contactSection } from "@/content/home";
import { contactPrivacyNotice } from "@/content/legal";
import { IconPhone } from "@/components/ui/icons";

export function FinalCtaSection({ contactOptions }: { contactOptions: ContactOptions }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-28">
      {/* L'appel reste l'action mise en avant : bande pleine couleur, en premier, visuellement dominante. */}
      <div className="bg-(--color-primary) py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 id="contact-title" className="text-2xl font-extrabold text-(--color-primary-contrast) sm:text-3xl">
            {contactSection.title}
          </h2>
          <a
            href={siteConfig.phone.href}
            className="mt-4 block text-[clamp(2.25rem,8vw,5rem)] font-black italic leading-none text-(--color-primary-contrast)"
          >
            {siteConfig.phone.display}
          </a>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <a
              href={siteConfig.phone.href}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-(--radius-md) bg-(--color-accent) px-8 py-4 text-lg font-semibold text-(--color-accent-contrast)"
            >
              <IconPhone className="h-5 w-5" />
              Appeler maintenant
            </a>
            <a
              href={`mailto:${siteConfig.email}`}
              className="inline-flex min-h-11 items-center justify-center rounded-(--radius-md) border-2 border-(--color-primary-contrast) px-6 py-4 font-medium text-(--color-primary-contrast)"
            >
              {siteConfig.email}
            </a>
          </div>
        </div>
      </div>

      {/* Le formulaire reste accessible, mais en retrait visuel : plus sobre, après l'appel. */}
      <div className="bg-(--color-surface-muted) py-12 sm:py-16">
        <div className="mx-auto max-w-md px-4">
          <h3 className="text-center text-xl font-semibold">{contactSection.formTitle}</h3>
          <div className="mt-4 flex flex-col gap-4">
            <ContactForm
              options={contactOptions}
              intro={
                <p className="text-center text-(--color-text-muted)">{contactSection.formIntro}</p>
              }
              notice={
                <p className="text-sm break-words text-(--color-text-muted)">
                  {contactPrivacyNotice}{" "}
                  <Link href="/politique-de-confidentialite" className="underline">
                    Voir la politique de confidentialité
                  </Link>
                </p>
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
