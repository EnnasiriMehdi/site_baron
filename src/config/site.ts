/*
 * Source unique des informations d'entreprise (NAP : nom, adresse, téléphone).
 * Les valeurs marquées TODO(contenu) doivent être fournies par le client, jamais inventées.
 */
export const siteConfig = {
  name: "Nova Chauffage",
  // Raison sociale (peut différer du nom commercial ci-dessus) et numéro SIRET : exigés en mentions
  // légales et utiles aux données structurées (CLAUDE.md, 7bis.2 et 5.2). Toutes les valeurs manquantes
  // ([<…>] ou TODO(contenu)) sont listées et expliquées dans TODO-CONTENU.md, à la racine du projet.
  legalName: "Nova Chauffage et climatisation",
  siret: "9833899820015",
  tagline:
    "Chauffage, climatisation et plomberie pour particuliers et professionnels.",
  description:
    "Installation, entretien et dépannage en chauffage, climatisation et plomberie à Cannes, Antibes et Nice, pour particuliers et professionnels.",
  url: "https://novachauffage.fr/",
  locale: "fr_FR",
  phone: {
    display: "07 68 66 34 33",
    href: "tel:+33768663433",
  },
  // Confirmés le 2026-10-08 sur la fiche Google Business de l'établissement (nom officiel
  // "Nova chauffage et climatisation", Chauffagiste, Montauroux) : ce n'est plus une supposition.
  email: "novachauffage@gmail.com",
  contactName: "Baron Behnam",
  // Adresse postale : la ville vient de la fiche Google (confirmée), le reste est à fournir.
  address: {
    street: "133 IMPASSE DES BAS ADRECHS",
    postalCode: "83440",
    city: "Montauroux",
    country: "FR",
  },
  // Informations des pages légales (content/legal.ts). Les [<…>] sont à fournir par le client.
  legal: {
    form: "EURL",
    capital: "2000€",
    rne: "983389982",
    rcs: "983389982 R.C.S. Draguignan",
    vatNumber: "FR27983389982",
    publicationDirector: "Baron Benham",
    insurance:
      "QBE France, Tour CBX, 1 Passerelle des Reflets, 92400 Courbevoie. Contrat : 008527519183, ",
    host: {
      name: "HOSTINGER INTERNATIONAL LTD",
      address: "61 Lordou Vironos Street, 6023 Larnaca, Chypre",
      mail: "legal@hostinger.com",
      country: "Allemagne",
    },
    mediator: {
      name: "CM2C",
      address: "49 Rue de Ponthieu, 75008 Paris",
      website: "https://www.cm2c.net/",
    },
    maintenanceProvider:
      "[<prestataire de maintenance du site, le cas échéant>]",
    // Fournisseur de la boîte e-mail de l'entreprise (adresse `email` ci-dessus).
    emailProvider: "Google (Gmail)",
    emailTransfer:
      "[<transferts hors Union européenne liés à la messagerie et garanties appliquées>]",
    leadRetention: "3ans",
    backupRetention: "3 ans",
    serverLogs:
      "[<journaux du serveur : données enregistrées et durée de conservation>]",
    updatedAt: "06 déc. 2026 ",
  },
  // Lien stable vers la fiche Google (vérifié en le rouvrant) : utilisé pour "voir tous les avis".
  googleReviewsUrl:
    "https://www.google.com/maps/place/Nova+chauffage+et+climatisation/@30.6959409,-49.8171262,13765254m/data=!3m2!1e3!4b1!4m6!3m5!1s0x6f398ce3a1c4d267:0xa12cf8cea1bf18c3!8m2!3d30.6959409!4d-49.8171262!16s%2Fg%2F11lyz0y0pc",
  areas: ["Cannes", "Antibes", "Nice"],
  // Les textes de chaque métier sont dans content/home.ts (serviceOffers).
  services: [
    { slug: "chauffage", title: "Chauffage" },
    { slug: "climatisation", title: "Climatisation" },
    { slug: "plomberie", title: "Plomberie" },
  ],
} as const;
