import { siteConfig } from "@/config/site";

/*
 * Contenus éditoriaux de la page d'accueil. Données uniquement, pas de logique (CLAUDE.md, section 3.1).
 * Tout ce qui n'est pas confirmé par le client est un exemple FICTIF entre [<…>], à remplacer ou retirer
 * avant la mise en ligne (liste : TODO-CONTENU.md).
 */

export const areaList = new Intl.ListFormat("fr", {
  type: "conjunction",
}).format(siteConfig.areas);

export const hero = {
  badge: "Particuliers & professionnels",
  title: "Chauffage, climatisation et plomberie",
  titleAccent: "Installation, entretien et dépannage.",
  intro: `Nous intervenons à ${areaList} et dans les communes alentours. `,
  quoteLabel: "Demander un devis",
  quoteNote: "Devis gratuit et sans engagement",
} as const;

// Chiffres clés à cheval sur l'en-tête.
export const keyFigures = [
  { value: "10", label: "ans d'expérience" },
  { value: "+ 1000", label: "interventions par an" },
  { value: "+ 150", label: "clients accompagnés" },
] as const;

// Chaque entrée est un cadre neutre : le logo réel le remplacera (jamais un logo non détenu).
export const certifications = {
  title: "Nos certifications",
  items: [
    "[<Logo RGE QualiPAC>]",
    "[<Logo Qualibat>]",
    "[<Logo Professionnel du gaz>]",
    "[<Logo attestation fluides>]",
  ],
} as const;

// Liste fournie par le client (claude_perso/installed_brand.png). Noms en texte : aucun logo de marque n'est
// utilisé sans autorisation du fabricant (marques déposées).
export const brands = {
  title: "Marques installées et dépannées",
  groups: [
    {
      title: "Climatisation et pompes à chaleur",
      items: [
        "Daikin",
        "Mitsubishi Electric",
        "Fujitsu Atlantic",
        "Panasonic",
        "Toshiba",
        "Samsung",
        "Hitachi",
        "Heiwa",
        "Giatsu",
      ],
    },
    {
      title: "Chauffage",
      items: [
        "Viessmann",
        "Frisquet",
        "Vaillant",
        "Chappée",
        "De Dietrich",
        "Chaffoteaux",
        "Saunier Duval",
        "elm.leblanc",
        "Bosch",
      ],
    },
  ],
  note: "Installation, entretien et dépannage multimarque.",
} as const;

export const maintenanceSection = {
  title: "Contrat d'entretien",
  intro:
    "[<Un entretien planifié chaque année, pour prévenir les pannes et rester en règle>]",
  ctaLabel: "Demander ce contrat",
  plans: [
    {
      name: "[<Formule Essentielle>]",
      featured: false,
      features: [
        "[<Visite annuelle planifiée>]",
        "[<Attestation d'entretien remise>]",
        "[<Rappel à la bonne période>]",
      ],
    },
    {
      name: "[<Formule Sérénité>]",
      featured: true,
      features: [
        "[<Tout le contenu de la formule Essentielle>]",
        "[<Priorité en cas de panne>]",
        "[<Déplacement inclus pour les dépannages>]",
      ],
    },
  ],
} as const;

export const servicesSection = {
  title: "Nos prestations",
  intro:
    "Chauffage, climatisation, plomberie : nous installons, entretenons et dépannons vos équipements.",
} as const;

// L'ordre d'affichage des prestations est celui de cette liste.
export const prestationKinds = [
  { key: "installation", label: "Installation" },
  { key: "maintenance", label: "Entretien" },
  { key: "repair", label: "Dépannage" },
] as const;

type ServiceSlug = (typeof siteConfig.services)[number]["slug"];
type ServiceOffer = Record<(typeof prestationKinds)[number]["key"], string>;

export const serviceOffers: Record<ServiceSlug, ServiceOffer> = {
  chauffage: {
    installation:
      "Chaudières gaz, pompes à chaleur air/eau, radiateurs, planchers chauffants, régulation et réseaux de chauffage.",
    maintenance:
      "Entretien de chaudières et pompes à chaleur, désembouage, traitement des circuits de chauffage et contrats de maintenance.",
    repair:
      "Diagnostic de panne, fuite de chauffage, perte de pression, remplacement de circulateur, vase d'expansion et autres composants.",
  },
  climatisation: {
    installation:
      "Climatisation réversible, mono-split, multi-split, gainable, consoles, VRV/DRV et régulation multizone.",
    maintenance:
      "Nettoyage et désinfection, contrôle des performances, évacuation des condensats, contrôle d'étanchéité et contrats de maintenance.",
    repair:
      "Diagnostic électrique et frigorifique, recherche et réparation de fuite, remplacement de composants et remise en service.",
  },
  plomberie: {
    installation:
      "Salles de bains, sanitaires, chauffe-eau, réseaux de plomberie et traitement de l'eau.",
    maintenance:
      "Entretien des systèmes de traitement d'eau, remplacement de filtres et cartouches, détartrage et maintenance des équipements sanitaires.",
    repair:
      "Recherche de fuite, réparation de WC et robinetterie, débouchage, fuite de canalisation, problème de pression et panne de chauffe-eau.",
  },
};

// Plus affiché depuis la refonte : à retirer avec components/sections/SituationsSection.tsx.
export const situations = [
  {
    title: "C'est urgent",
    description:
      "Panne de chauffage en plein froid, fuite qui inonde, climatisation qui ne répond plus : on vous rappelle en priorité.",
    anchor: "#contact",
    ctaLabel: "Appeler maintenant",
  },
  {
    title: "Ça recommence",
    description:
      "Une panne qui revient souvent cache en général un problème plus profond. On cherche la cause, pas seulement le symptôme.",
    anchor: "#services",
    ctaLabel: "Voir les interventions",
  },
  {
    title: "Il faut remplacer",
    description:
      "Chaudière, chauffe-eau ou climatisation vieillissante : on vous propose une solution adaptée.",
    anchor: "#services",
    ctaLabel: "Voir les interventions",
  },
  {
    title: "Autant prévenir",
    description:
      "Un entretien régulier coûte toujours moins cher qu'une panne un dimanche soir.",
    anchor: "#contact",
    ctaLabel: "Demander un rendez-vous",
  },
] as const;

// Réduction de l'incertitude (CLAUDE.md, 7bis.3) : dire ce qui se passe après le premier contact.
export const stepsTitle = "Comment nous travaillons";

export const steps = [
  {
    title: "Vous nous contactez",
    description:
      "Par téléphone ou avec le formulaire, vous décrivez votre projet, votre besoin d'entretien ou la panne.",
  },
  {
    title: "Nous évaluons le besoin",
    description: "Échange par téléphone, puis visite sur place si nécessaire",
  },
  {
    title: "Nous intervenons",
    description:
      "Intervention à la date convenue, avec contrôle du fonctionnement avant de partir",
  },
] as const;

/*
 * Avis clients : jamais de contenu inventé (CLAUDE.md, 7bis.4 — interdiction absolue des faux avis).
 * Ceux-ci sont réels, copiés tels quels depuis la fiche Google de l'établissement ("Nova chauffage
 * et climatisation", Montauroux) le 2026-10-08. Pas de ville de l'avis affichée : Google ne la fournit
 * pas sur ces avis, donc on n'en invente pas.
 */
export const googleReviews = {
  rating: "5,0",
  reviewCount: "3",
  reviews: [
    {
      quote: "Travail de qualité, passionné pas son métier je recommande !",
      author: "Elowen",
      visited: "Visité en avril 2025",
    },
    {
      quote:
        "Nova chauffage est intervenu chez nous pour refaire notre salle de bain ainsi que la pose d'une clim réversible. Le travail est professionnel, rapide et efficace ! Je recommande les yeux fermés cet artisan 🙏",
      author: "Thomas Debret",
      visited: "Visité en décembre 2024",
    },
    {
      quote:
        "Professionnel, sympathique et orienté client, c'est avec plaisir que je recommande Nova pour l'installation de climatisation",
      author: "La Maison du Nettoyage",
      visited: "Visité en juillet",
    },
  ],
} as const;

export const company = {
  title: "L'entreprise",
  intro: `${siteConfig.name} installe, entretient et dépanne les équipements de chauffage, de climatisation et de plomberie des particuliers et des professionnels. [<Histoire de l'entreprise, en deux phrases>]`,
  photoLabel: "[<Photo de l'artisan avec son véhicule>]",
} as const;

// Faits vérifiables (CLAUDE.md, 7bis.2), dans l'ordre des icônes de WhyUsSection.
export const companyFacts = [
  {
    title: "Votre interlocuteur",
    description: `${siteConfig.contactName}. [<Fonction et parcours>]`,
  },
  {
    title: "10 ans d'expérience",
    description: "Dans le chauffage et la climatisation depuis 2015",
  },
  {
    title: "[<Qualifications>]",
    description:
      "[<RGE QualiPAC et attestation de capacité pour les fluides frigorigènes>]",
  },
  {
    title: "[<Assurances>]",
    description:
      "[<Responsabilité civile professionnelle et garantie décennale>]",
  },
] as const;

export const zonesSection = {
  title: "Nos zones d'intervention",
  intro: `Nous intervenons à ${areaList} et dans les communes alentours. En cas de doute sur votre adresse, appelez-nous : c'est plus rapide qu'un formulaire.`,
  townsTitle: "Communes desservies",
  towns: [
    "[<Montauroux>]",
    "[<Fayence>]",
    "[<Callian>]",
    "[<Tourrettes>]",
    "[<Grasse>]",
    "[<Mandelieu-la-Napoule>]",
    "[<Le Cannet>]",
    "[<Mougins>]",
  ],
} as const;

export const contactSection = {
  title: "Un projet, un entretien ou une panne ?",
  formTitle: "Nous écrire",
  formIntro:
    "Décrivez votre besoin, on vous recontacte. Pour une urgence, l'appel reste plus rapide.",
} as const;
