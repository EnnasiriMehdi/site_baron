"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/features/admin-auth";

import { drizzleContactOptionsRepository } from "./options-repository";
import { equipmentSchema, moveOptionSchema, optionTargetSchema, requestTypeSchema } from "./options-schema";
import { createContactOptionsService, type OptionResult } from "./options-service";

/*
 * `revision` augmente à chaque réussite : le formulaire d'ajout s'en sert pour se vider, sans perdre la saisie
 * après une erreur.
 */
export type OptionFormState = { revision: number; error?: string };

const service = createContactOptionsService(drizzleContactOptionsRepository);

// L'accueil est statique : sans ceci, le formulaire public garderait les anciennes listes.
function revalidateOptionPaths() {
  revalidatePath("/");
  revalidatePath("/admin/form");
}

function toState(previous: OptionFormState, result: OptionResult): OptionFormState {
  if (!result.ok) return { revision: previous.revision, error: result.error };
  revalidateOptionPaths();
  return { revision: previous.revision + 1 };
}

export async function saveRequestTypeAction(previous: OptionFormState, formData: FormData): Promise<OptionFormState> {
  // Revérification de session (CLAUDE.md, 8.1) : une Server Action s'appelle sans passer par la page.
  await requireAdmin();
  const parsed = requestTypeSchema.safeParse({
    id: formData.get("id") ?? undefined,
    label: formData.get("label"),
    equipmentIds: formData.getAll("equipmentIds"),
  });
  if (!parsed.success) {
    return { revision: previous.revision, error: parsed.error.issues[0]?.message ?? "Formulaire invalide." };
  }
  return toState(previous, await service.saveRequestType(parsed.data));
}

export async function saveEquipmentAction(previous: OptionFormState, formData: FormData): Promise<OptionFormState> {
  await requireAdmin();
  const parsed = equipmentSchema.safeParse({
    id: formData.get("id") ?? undefined,
    label: formData.get("label"),
    requestTypeIds: formData.getAll("requestTypeIds"),
  });
  if (!parsed.success) {
    return { revision: previous.revision, error: parsed.error.issues[0]?.message ?? "Formulaire invalide." };
  }
  return toState(previous, await service.saveEquipment(parsed.data));
}

export async function deleteOptionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = optionTargetSchema.safeParse({ kind: formData.get("kind"), id: formData.get("id") });
  if (!parsed.success) return;
  // Un refus (dernière demande) n'a pas de message : la page ne propose alors pas la suppression.
  const result = await service.remove(parsed.data.kind, parsed.data.id);
  if (result.ok) revalidateOptionPaths();
}

export async function moveOptionAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = moveOptionSchema.safeParse({
    kind: formData.get("kind"),
    id: formData.get("id"),
    direction: formData.get("direction"),
  });
  if (!parsed.success) return;
  await service.move(parsed.data.kind, parsed.data.id, parsed.data.direction);
  revalidateOptionPaths();
}
