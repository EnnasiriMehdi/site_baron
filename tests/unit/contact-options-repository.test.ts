import path from "node:path";

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as schema from "@/lib/db/schema";

// Base en mémoire, construite par les vraies migrations : la base du projet n'est jamais ouverte.
const mocks = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock("@/lib/db", () => ({ getDb: () => mocks.db }));

import { drizzleContactOptionsRepository as repository } from "@/features/contact/options-repository";

beforeEach(() => {
  const sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: path.resolve(process.cwd(), "src/lib/db/migrations") });
  mocks.db = db;
});

describe("listes du formulaire en base", () => {
  it("préconfigure les demandes, avec tous les équipements pour installation, entretien et dépannage", async () => {
    const { requestTypes, equipments } = await repository.getOptions();

    expect(requestTypes.map((type) => [type.label, type.equipmentIds.length])).toEqual([
      ["Installer ou changer d'appareil", 10],
      ["Demander une prestation d'entretien", 10],
      ["Être dépanné", 10],
      ["Demander des informations / conseils", 0],
      ["Autre", 0],
    ]);
    expect(equipments).toHaveLength(10);
    expect(equipments[0]?.label).toBe("Chaudière gaz");
    expect(equipments.at(-1)?.label).toBe("Autre");
  });

  it("crée une demande et un équipement en fin de liste, avec leurs liens", async () => {
    await repository.createRequestType("Ramonage", [1]);
    await repository.createEquipment("Adoucisseur", [3]);

    const { requestTypes, equipments } = await repository.getOptions();

    expect(requestTypes.at(-1)).toMatchObject({ label: "Ramonage", equipmentIds: [1] });
    expect(equipments.at(-1)?.label).toBe("Adoucisseur");
    expect(requestTypes[2]?.equipmentIds).toHaveLength(11);
  });

  it("remplace les liens d'une demande et renomme un équipement", async () => {
    await repository.updateRequestType(3, "Dépannage", [2, 4]);
    await repository.renameEquipment(2, "Fioul");

    const { requestTypes, equipments } = await repository.getOptions();

    expect(requestTypes[2]).toEqual({ id: 3, label: "Dépannage", equipmentIds: [2, 4] });
    expect(equipments[1]?.label).toBe("Fioul");
  });

  it("retire les liens avec l'élément supprimé", async () => {
    await repository.remove("equipment", 1);

    const { requestTypes } = await repository.getOptions();

    expect(requestTypes[0]?.equipmentIds).toHaveLength(9);
  });

  it("enregistre un nouvel ordre", async () => {
    await repository.setOrder("requestType", [3, 1, 2, 4, 5]);

    const { requestTypes } = await repository.getOptions();

    expect(requestTypes.map((type) => type.id)).toEqual([3, 1, 2, 4, 5]);
  });
});
