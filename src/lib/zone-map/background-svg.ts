// Fond de carte (mer, communes, trajets) servi comme image : il n'alourdit pas le HTML de la page.
import type { ZoneMap } from "./build";
import { MAP_HEIGHT, MAP_WIDTH } from "./labels";

// Couleurs dérivées des seuls tokens du site : changer la charte change la carte.
const tint = (token: string, share: number) => `color-mix(in srgb, var(${token}) ${share}%, var(--color-surface))`;

const STYLE = `
.sea-from { stop-color: ${tint("--color-primary", 45)}; }
.sea-to { stop-color: ${tint("--color-primary", 78)}; }
.relief { fill: ${tint("--color-primary", 85)}; stroke: ${tint("--color-primary", 85)}; stroke-width: 8; }
.coast { fill: var(--color-surface); stroke: var(--color-surface); stroke-width: 7; }
.borders { fill: var(--color-surface); stroke: var(--color-border); stroke-width: 1.8; }
.nearby { fill: ${tint("--color-primary", 22)}; }
.main { fill: var(--color-primary); }
.base { fill: var(--color-accent-soft); }
.nearby, .main, .base { stroke: var(--color-surface); stroke-width: 4; }
.waves, .routes { fill: none; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.waves { stroke: var(--color-surface); stroke-width: 2.5px; opacity: 0.8; }
.routes { stroke: var(--color-accent); stroke-width: 3px; stroke-dasharray: 1 9; }
path { stroke-linejoin: round; }`;

/** Bloc `:root` du thème clair de tokens.css, recopié dans l'image (elle ne voit pas le CSS de la page). */
export function rootTokens(tokensCss: string): string {
  const block = tokensCss.replace(/\/\*[\s\S]*?\*\//g, "").match(/:root\s*\{[^}]*\}/);
  if (!block) throw new Error("Bloc :root introuvable dans les tokens.");
  return block[0];
}

export function renderBackground(map: ZoneMap, tokensCss: string): string {
  const { land, nearby, main, base } = map.paths;
  const waves = map.waves
    .map(([x, y]) => `<path class="waves" d="M${x - 24} ${y}q8 -10 16 0t16 0t16 0"/>`)
    .join("");
  const routes = map.routes.map((d) => `<path class="routes" d="${d}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}">
<style>${rootTokens(tokensCss)}${STYLE}</style>
<defs><linearGradient id="sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="sea-from"/><stop offset="1" class="sea-to"/></linearGradient><path id="land" d="${land}"/></defs>
<rect width="${MAP_WIDTH}" height="${MAP_HEIGHT}" fill="url(#sea)"/>
${waves}
<use href="#land" class="relief" transform="translate(3 11)"/>
<use href="#land" class="coast"/>
<use href="#land" class="borders"/>
<path class="nearby" d="${nearby}"/>
<path class="main" d="${main}"/>
<path class="base" d="${base}"/>
${routes}
</svg>`;
}
