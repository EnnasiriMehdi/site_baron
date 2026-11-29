import type { Metadata } from "next";

import { requireAdmin } from "@/features/admin-auth";
import { ContactOptionsAdmin, drizzleContactOptionsRepository } from "@/features/contact";

export const metadata: Metadata = {
  title: "Formulaire",
  robots: { index: false, follow: false },
};

export default async function AdminContactFormPage() {
  await requireAdmin();
  const options = await drizzleContactOptionsRepository.getOptions();

  return (
    <section aria-labelledby="contact-options-title">
      <h1 id="contact-options-title" className="text-2xl font-bold">
        Formulaire de contact
      </h1>
      <p className="mt-2 text-(--color-text-muted)">
        Listes proposées aux visiteurs. Les demandes déjà reçues gardent leur texte d&apos;origine.
      </p>
      <ContactOptionsAdmin options={options} />
    </section>
  );
}
