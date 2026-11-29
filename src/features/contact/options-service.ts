import "server-only";

import { moveId, type ContactOptions, type OptionKind } from "./options";
import type { ContactOptionsRepository } from "./options-repository";
import type { EquipmentInput, RequestTypeInput } from "./options-schema";

export type OptionResult = { ok: true } | { ok: false; error: string };

const NOT_FOUND: OptionResult = { ok: false, error: "Cet élément n'existe plus. Rechargez la page." };
const DUPLICATE: OptionResult = { ok: false, error: "Ce libellé existe déjà dans cette liste." };

function itemsOf(options: ContactOptions, kind: OptionKind): { id: number; label: string }[] {
  return kind === "requestType" ? options.requestTypes : options.equipments;
}

// Comparaison sans tenir compte de la casse : « VMC » et « vmc » seraient indiscernables pour le visiteur.
function checkLabel(options: ContactOptions, kind: OptionKind, label: string, id?: number): OptionResult {
  const items = itemsOf(options, kind);
  if (id !== undefined && !items.some((item) => item.id === id)) return NOT_FOUND;
  const wanted = label.toLocaleLowerCase("fr");
  const taken = items.some((item) => item.id !== id && item.label.toLocaleLowerCase("fr") === wanted);
  return taken ? DUPLICATE : { ok: true };
}

// Écarte les identifiants disparus depuis l'affichage de la page, et les doublons.
function existingIds(items: { id: number }[], ids: number[]): number[] {
  return items.map((item) => item.id).filter((id) => ids.includes(id));
}

// Règles métier des listes ; dépend de l'interface du dépôt, remplaçable par un double dans les tests.
export function createContactOptionsService(repository: ContactOptionsRepository) {
  return {
    async saveRequestType({ id, label, equipmentIds }: RequestTypeInput): Promise<OptionResult> {
      const options = await repository.getOptions();
      const check = checkLabel(options, "requestType", label, id);
      if (!check.ok) return check;
      const links = existingIds(options.equipments, equipmentIds);
      if (id === undefined) await repository.createRequestType(label, links);
      else await repository.updateRequestType(id, label, links);
      return { ok: true };
    },

    async saveEquipment({ id, label, requestTypeIds }: EquipmentInput): Promise<OptionResult> {
      const options = await repository.getOptions();
      const check = checkLabel(options, "equipment", label, id);
      if (!check.ok) return check;
      if (id === undefined) {
        await repository.createEquipment(label, existingIds(options.requestTypes, requestTypeIds));
      } else {
        await repository.renameEquipment(id, label);
      }
      return { ok: true };
    },

    async remove(kind: OptionKind, id: number): Promise<OptionResult> {
      const options = await repository.getOptions();
      // La liste « Vous souhaitez » est obligatoire : vide, plus aucune demande ne pourrait être envoyée.
      if (kind === "requestType" && options.requestTypes.length <= 1) {
        return { ok: false, error: "Gardez au moins une demande." };
      }
      await repository.remove(kind, id);
      return { ok: true };
    },

    async move(kind: OptionKind, id: number, direction: "up" | "down"): Promise<void> {
      const ids = itemsOf(await repository.getOptions(), kind).map((item) => item.id);
      await repository.setOrder(kind, moveId(ids, id, direction));
    },
  };
}
