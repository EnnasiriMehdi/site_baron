import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { zoneMapInput } from "@/content/zone-map";
import { renderBackground } from "@/lib/zone-map/background-svg";
import { buildZoneMap } from "@/lib/zone-map/build";

// Générée au build : toute modification des zones ou des tokens demande de reconstruire le site.
export const dynamic = "force-static";

export async function GET() {
  const tokens = await fs.readFile(path.join(process.cwd(), "src/styles/tokens.css"), "utf8");
  return new Response(renderBackground(buildZoneMap(zoneMapInput), tokens), {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8" },
  });
}
