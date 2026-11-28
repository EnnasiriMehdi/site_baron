"use client";

import { IconClose } from "@/components/ui/icons";

type FileChipsProps = {
  files: File[];
  onRemove: (index: number) => void;
};

// Une puce par fichier choisi, avec son bouton de retrait. La liste est tenue par l'appelant.
export function FileChips({ files, onRemove }: FileChipsProps) {
  if (files.length === 0) return null;

  return (
    <ul aria-label="Fichiers sélectionnés" className="mt-2 flex flex-wrap gap-2">
      {files.map((file, index) => (
        <li
          key={`${file.name}-${file.size}-${file.lastModified}`}
          className="flex max-w-full items-center rounded-(--radius-md) border border-(--color-border) bg-(--color-primary-soft) pl-3 text-sm text-(--color-primary)"
        >
          <span className="min-w-0 truncate">{file.name}</span>
          <button
            type="button"
            onClick={() => onRemove(index)}
            aria-label={`Retirer ${file.name}`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-(--radius-md) focus-visible:outline-3 focus-visible:outline-(--color-primary)"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}
