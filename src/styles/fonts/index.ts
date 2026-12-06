import { Plus_Jakarta_Sans } from "next/font/google";

/*
 * SEUL endroit où les polices du site sont déclarées. Trois rôles, pas davantage :
 *   --font-body     texte des pages visiteur
 *   --font-heading  titres des pages visiteur
 *   --font-admin    toute l'administration
 * L'application de ces rôles est faite dans app/globals.css : titres et administration reprennent la police du
 * texte tant qu'aucune police propre n'est déclarée pour eux.
 *
 * Police actuelle : Plus Jakarta Sans (licence OFL), en version variable (un seul fichier pour toutes les graisses).
 * `next/font/google` la télécharge à la CONSTRUCTION du site puis la sert depuis le serveur : aucun appel à Google
 * par les visiteurs, mais la construction a besoin d'internet. Pour des fichiers déposés ici à la place :
 * `next/font/local`, avec la même option `variable`.
 */
const siteFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

// Classes CSS qui définissent les variables de police, posées sur <html> (app/layout.tsx).
export const fontVariables = siteFont.variable;
