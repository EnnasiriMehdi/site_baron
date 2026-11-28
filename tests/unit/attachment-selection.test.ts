import { describe, expect, it } from "vitest";

import { mergeAttachments } from "@/features/contact/attachment-selection";
import { MAX_FILES, MAX_FILE_BYTES } from "@/lib/upload-limits";

const file = (name: string, size = 1000, lastModified = 1) => ({ name, size, lastModified });

describe("mergeAttachments", () => {
  it("ajoute la nouvelle sélection à la liste existante", () => {
    const result = mergeAttachments([file("a.jpg")], [file("b.jpg")]);

    expect(result.files.map((kept) => kept.name)).toEqual(["a.jpg", "b.jpg"]);
    expect(result.error).toBeNull();
  });

  it("ignore un doublon sans erreur", () => {
    const result = mergeAttachments([file("a.jpg")], [file("a.jpg"), file("a.jpg")]);

    expect(result.files).toHaveLength(1);
    expect(result.error).toBeNull();
  });

  it("garde deux photos de même nom mais de contenu différent", () => {
    const result = mergeAttachments([file("image.jpg", 1000)], [file("image.jpg", 2000)]);

    expect(result.files).toHaveLength(2);
  });

  it("refuse seulement les fichiers au-delà du nombre maximum", () => {
    const incoming = Array.from({ length: MAX_FILES + 2 }, (_, index) => file(`${index}.jpg`));

    const result = mergeAttachments([], incoming);

    expect(result.files).toHaveLength(MAX_FILES);
    expect(result.error).toContain("2 fichiers non ajoutés");
  });

  it("refuse seulement le fichier trop lourd, en le nommant", () => {
    const result = mergeAttachments([], [file("lourd.jpg", MAX_FILE_BYTES + 1), file("ok.jpg", MAX_FILE_BYTES)]);

    expect(result.files.map((kept) => kept.name)).toEqual(["ok.jpg"]);
    expect(result.error).toContain("lourd.jpg");
  });

  it("ne modifie pas la liste reçue", () => {
    const current = [file("a.jpg")];

    mergeAttachments(current, [file("b.jpg")]);

    expect(current).toHaveLength(1);
  });
});
