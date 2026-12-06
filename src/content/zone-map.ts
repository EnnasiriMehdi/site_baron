import { siteConfig } from "@/config/site";
import type { ZoneMapInput } from "@/lib/zone-map/build";
import communesData from "./geo/communes.json";
import { areaList, zonesSection } from "./home";

/*
 * Carte de la zone d'intervention. Pour la modifier, changer les listes, jamais le dessin :
 *  - villes principales : `areas` dans config/site.ts ;
 *  - communes voisines : `zonesSection.towns` dans content/home.ts ;
 *  - base : `address.city` dans config/site.ts.
 * Noms officiels des communes (Alpes-Maritimes et Var, voir scripts/prepare-communes.ts).
 */
export const zoneMapInput: ZoneMapInput = {
  communes: communesData.communes,
  places: {
    base: siteConfig.address.city,
    main: siteConfig.areas,
    nearby: zonesSection.towns,
    // Repères géographiques seulement (aucune promesse d'intervention).
    landmarks: ["Fréjus", "Saint-Raphaël", "Saint-Vallier-de-Thiey", "Valbonne", "Cagnes-sur-Mer", "Vence"],
  },
  baseSuffix: "notre base",
};

export const zoneMapTexts = {
  alt: `Carte de notre zone d'intervention : ${areaList}, depuis notre base à ${siteConfig.address.city}.`,
  seaLabel: "Méditerranée",
  creditLabel: "Contours des communes : data.gouv.fr, d'après IGN Admin Express (licence ODbL)",
  creditUrl: "https://www.data.gouv.fr/datasets/contours-administratifs",
} as const;
