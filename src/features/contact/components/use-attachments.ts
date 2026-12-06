"use client";

import { useRef, useState, type ChangeEvent } from "react";

import { compressImage } from "@/lib/image-compression";

import { mergeAttachments } from "../attachment-selection";

async function compressAll(files: File[]): Promise<File[]> {
  const compressed: File[] = [];
  // Une par une : décoder plusieurs grandes photos à la fois sature la mémoire d'un téléphone.
  for (const file of files) {
    compressed.push(await compressImage(file));
  }
  return compressed;
}

// C'est le champ fichier qui est envoyé : il doit toujours contenir exactement la liste affichée.
function replaceInputFiles(input: HTMLInputElement, files: File[]): void {
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
}

/*
 * Liste des pièces jointes du formulaire : chaque sélection s'ajoute à la précédente, les photos sont
 * allégées avant d'entrer dans la liste.
 */
export function useAttachments() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  // Référence en plus de l'état : deux sélections rapprochées finissent à des moments différents et la
  // seconde doit partir de la liste à jour.
  const filesRef = useRef<File[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pendingSelections, setPendingSelections] = useState(0);

  function commit(next: File[]) {
    filesRef.current = next;
    setFiles(next);
    if (inputRef.current) replaceInputFiles(inputRef.current, next);
  }

  async function add(event: ChangeEvent<HTMLInputElement>) {
    inputRef.current = event.currentTarget; // à lire avant tout await
    const incoming = Array.from(event.currentTarget.files ?? []);
    setError(null);
    setPendingSelections((count) => count + 1);

    const compressed = await compressAll(incoming);
    const merged = mergeAttachments(filesRef.current, compressed);
    commit(merged.files);
    setError(merged.error);
    setPendingSelections((count) => count - 1);
  }

  function remove(index: number) {
    commit(filesRef.current.filter((_, position) => position !== index));
    setError(null);
    // La croix cliquée disparaît : sans ceci le focus retomberait en haut de page.
    inputRef.current?.focus();
  }

  return { files, error, compressing: pendingSelections > 0, add, remove };
}
