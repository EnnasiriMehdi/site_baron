/*
 * Listes du formulaire de contact (« Vous souhaitez », puis « Équipement concerné ») : types et règles pures,
 * partagés par le navigateur et le serveur. Un seul niveau sous la demande : la liste des équipements.
 */
export type Equipment = { id: number; label: string };

// `equipmentIds` vide : la seconde liste n'apparaît pas pour cette demande.
export type RequestType = { id: number; label: string; equipmentIds: number[] };

// Les deux listes sont dans l'ordre d'affichage.
export type ContactOptions = { requestTypes: RequestType[]; equipments: Equipment[] };

export type OptionKind = "requestType" | "equipment";

export function equipmentsFor(options: ContactOptions, requestTypeId: number): Equipment[] {
  const requestType = options.requestTypes.find((type) => type.id === requestTypeId);
  if (!requestType) return [];
  return options.equipments.filter((equipment) => requestType.equipmentIds.includes(equipment.id));
}

/*
 * Objet enregistré avec la demande, composé uniquement de libellés de l'admin : le navigateur n'envoie que des
 * identifiants. `null` : la demande choisie n'existe plus. Un équipement inconnu ou non proposé est ignoré, pour ne
 * pas perdre la demande.
 */
export function composeSubject(options: ContactOptions, requestTypeId: number, equipmentId?: number): string | null {
  const requestType = options.requestTypes.find((type) => type.id === requestTypeId);
  if (!requestType) return null;
  const equipment = equipmentsFor(options, requestTypeId).find((item) => item.id === equipmentId);
  return equipment ? `${requestType.label} - ${equipment.label}` : requestType.label;
}

// Nouvel ordre après avoir monté ou descendu un élément ; inchangé aux extrémités.
export function moveId(ids: number[], id: number, direction: "up" | "down"): number[] {
  const from = ids.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  const next = [...ids];
  next.splice(from, 1);
  next.splice(to, 0, id);
  return next;
}
