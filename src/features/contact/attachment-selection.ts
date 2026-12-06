import { MAX_FILES, MAX_FILE_BYTES } from "@/lib/upload-limits";

/*
 * Règles d'ajout à la liste des pièces jointes, côté navigateur : confort immédiat seulement, le serveur
 * revérifie tout (lib/uploads.ts). Module pur, sans DOM, pour être testé.
 */
type SelectableFile = Pick<File, "name" | "size" | "lastModified">;

const MAX_FILE_MB = MAX_FILE_BYTES / 1024 / 1024;

function isSameFile(a: SelectableFile, b: SelectableFile): boolean {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
}

function describeRejections(tooLarge: string[], overflow: number): string | null {
  const messages = tooLarge.map((name) => `"${name}" dépasse ${MAX_FILE_MB} Mo, même après allègement.`);
  if (overflow > 0) {
    const ignored = overflow > 1 ? `${overflow} fichiers non ajoutés` : "1 fichier non ajouté";
    messages.push(`${MAX_FILES} pièces jointes maximum : ${ignored}.`);
  }
  return messages.length > 0 ? messages.join(" ") : null;
}

// Ajoute à la liste : les doublons sont ignorés, seuls les fichiers en trop ou trop lourds sont refusés.
export function mergeAttachments<T extends SelectableFile>(
  current: T[],
  incoming: T[],
): { files: T[]; error: string | null } {
  const files = [...current];
  const tooLarge: string[] = [];
  let overflow = 0;

  for (const file of incoming) {
    if (files.some((kept) => isSameFile(kept, file))) continue;
    if (file.size > MAX_FILE_BYTES) tooLarge.push(file.name);
    else if (files.length >= MAX_FILES) overflow += 1;
    else files.push(file);
  }

  return { files, error: describeRejections(tooLarge, overflow) };
}
