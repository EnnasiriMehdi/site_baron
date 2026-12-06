import { siteConfig } from "@/config/site";
import { areaList } from "@/content/home";
import { MAX_FILES, MAX_FILE_BYTES } from "@/lib/upload-limits";

/*
 * FAQ publique (CLAUDE.md, section 5.4). Contenu éditorial uniquement, pas de logique.
 * Ce qui n'est pas confirmé par le client est un exemple fictif entre [<…>] (TODO-CONTENU.md) : une réponse
 * qui en contient n'est pas envoyée aux moteurs de recherche (app/page.tsx).
 */
export const faq = [
  {
    question: "Quelles prestations proposez-vous ?",
    answer:
      "L'installation, l'entretien et le dépannage en chauffage, climatisation et plomberie, pour les particuliers comme pour les professionnels.",
  },
  {
    question: "Comment demander un devis ?",
    answer: `Appelez-nous au ${siteConfig.phone.display} ou envoyez le formulaire de contact en décrivant votre besoin. [<Devis gratuit, établi après une visite sur place>]`,
  },
  {
    question: "Faut-il faire entretenir sa chaudière ou sa climatisation ?",
    answer:
      "Un entretien annuel est obligatoire pour certaines chaudières. [<Périodicité conseillée pour une climatisation et contenu de la visite>]",
  },
  {
    question: "Dans quelles villes intervenez-vous ?",
    answer: `Nous intervenons à ${areaList} et dans les communes alentours. En cas de doute sur votre adresse, le plus rapide reste de nous appeler directement.`,
  },
  {
    question: "Puis-je joindre des photos à ma demande ?",
    answer: `Oui, le formulaire de contact accepte jusqu'à ${MAX_FILES} photos (JPG, PNG ou WEBP, ${MAX_FILE_BYTES / 1024 / 1024} Mo maximum chacune) : elles aident à préparer l'intervention.`,
  },
] as const;
