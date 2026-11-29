import { describe, expect, it, vi } from "vitest";

import { composeSubject, equipmentsFor, moveId, type ContactOptions } from "@/features/contact/options";
import type { ContactOptionsRepository } from "@/features/contact/options-repository";
import { equipmentSchema, requestTypeSchema } from "@/features/contact/options-schema";
import { createContactOptionsService } from "@/features/contact/options-service";

const options: ContactOptions = {
  requestTypes: [
    { id: 1, label: "Être dépanné", equipmentIds: [2, 1] },
    { id: 2, label: "Autre", equipmentIds: [] },
  ],
  equipments: [
    { id: 1, label: "Chaudière gaz" },
    { id: 2, label: "Climatisation" },
    { id: 3, label: "VMC" },
  ],
};

function setup(current: ContactOptions = options) {
  const repository = {
    getOptions: vi.fn(async () => current),
    createRequestType: vi.fn(async () => {}),
    updateRequestType: vi.fn(async () => {}),
    createEquipment: vi.fn(async () => {}),
    renameEquipment: vi.fn(async () => {}),
    remove: vi.fn(async () => {}),
    setOrder: vi.fn(async () => {}),
  } satisfies ContactOptionsRepository;
  return { repository, service: createContactOptionsService(repository) };
}

describe("equipmentsFor", () => {
  it("renvoie les équipements liés, dans l'ordre de la liste des équipements", () => {
    expect(equipmentsFor(options, 1).map((item) => item.id)).toEqual([1, 2]);
  });

  it("ne renvoie rien sans lien ou sans demande choisie", () => {
    expect(equipmentsFor(options, 2)).toEqual([]);
    expect(equipmentsFor(options, 0)).toEqual([]);
  });
});

describe("composeSubject", () => {
  it("compose la demande et l'équipement", () => {
    expect(composeSubject(options, 1, 1)).toBe("Être dépanné - Chaudière gaz");
  });

  it("garde la demande seule sans équipement", () => {
    expect(composeSubject(options, 1)).toBe("Être dépanné");
  });

  it("ignore un équipement inconnu ou non proposé pour cette demande", () => {
    expect(composeSubject(options, 1, 3)).toBe("Être dépanné");
    expect(composeSubject(options, 2, 1)).toBe("Autre");
    expect(composeSubject(options, 1, 99)).toBe("Être dépanné");
  });

  it("refuse une demande qui n'existe pas", () => {
    expect(composeSubject(options, 99, 1)).toBeNull();
  });
});

describe("moveId", () => {
  it("monte et descend un élément", () => {
    expect(moveId([1, 2, 3], 2, "up")).toEqual([2, 1, 3]);
    expect(moveId([1, 2, 3], 2, "down")).toEqual([1, 3, 2]);
  });

  it("ne change rien aux extrémités ou pour un élément absent", () => {
    expect(moveId([1, 2, 3], 1, "up")).toEqual([1, 2, 3]);
    expect(moveId([1, 2, 3], 3, "down")).toEqual([1, 2, 3]);
    expect(moveId([1, 2, 3], 9, "up")).toEqual([1, 2, 3]);
  });
});

describe("schémas des listes", () => {
  it("nettoie le libellé et lit les identifiants reçus en texte", () => {
    const parsed = requestTypeSchema.parse({ label: "  Ramonage ", equipmentIds: ["1", "2"] });
    expect(parsed).toEqual({ label: "Ramonage", equipmentIds: [1, 2] });
  });

  it.each(["   ", "x".repeat(61)])("refuse le libellé « %s »", (label) => {
    expect(equipmentSchema.safeParse({ label, requestTypeIds: [] }).success).toBe(false);
  });
});

describe("service des listes", () => {
  it("crée une demande en écartant les équipements disparus et les doublons", async () => {
    const { repository, service } = setup();

    const result = await service.saveRequestType({ label: "Ramonage", equipmentIds: [3, 99, 3] });

    expect(result).toEqual({ ok: true });
    expect(repository.createRequestType).toHaveBeenCalledWith("Ramonage", [3]);
  });

  it("modifie une demande existante, même sans changer son libellé", async () => {
    const { repository, service } = setup();

    expect(await service.saveRequestType({ id: 1, label: "Être dépanné", equipmentIds: [] })).toEqual({ ok: true });
    expect(repository.updateRequestType).toHaveBeenCalledWith(1, "Être dépanné", []);
  });

  it("refuse un libellé déjà pris, sans tenir compte de la casse", async () => {
    const { repository, service } = setup();

    const result = await service.saveEquipment({ label: "vmc", requestTypeIds: [] });

    expect(result.ok).toBe(false);
    expect(repository.createEquipment).not.toHaveBeenCalled();
  });

  it("refuse de modifier un élément qui n'existe plus", async () => {
    const { repository, service } = setup();

    expect((await service.saveEquipment({ id: 99, label: "Poêle", requestTypeIds: [] })).ok).toBe(false);
    expect(repository.renameEquipment).not.toHaveBeenCalled();
  });

  it("crée un équipement lié aux demandes cochées", async () => {
    const { repository, service } = setup();

    await service.saveEquipment({ label: "Poêle", requestTypeIds: [1] });

    expect(repository.createEquipment).toHaveBeenCalledWith("Poêle", [1]);
  });

  it("garde toujours au moins une demande", async () => {
    const { repository, service } = setup({ ...options, requestTypes: options.requestTypes.slice(0, 1) });

    expect((await service.remove("requestType", 1)).ok).toBe(false);
    expect(repository.remove).not.toHaveBeenCalled();
  });

  it("supprime un équipement et réordonne une liste", async () => {
    const { repository, service } = setup();

    await service.remove("equipment", 3);
    await service.move("equipment", 3, "up");

    expect(repository.remove).toHaveBeenCalledWith("equipment", 3);
    expect(repository.setOrder).toHaveBeenCalledWith("equipment", [1, 3, 2]);
  });
});
