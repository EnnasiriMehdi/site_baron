import { z } from "zod";

export const OPTION_LABEL_MAX = 60;

const id = z.coerce.number().int().positive();
const label = z
  .string()
  .trim()
  .min(1, "Libellé requis")
  .max(OPTION_LABEL_MAX, `Libellé trop long (${OPTION_LABEL_MAX} caractères max)`);

// `id` absent : création.
export const requestTypeSchema = z.object({
  id: id.optional(),
  label,
  equipmentIds: z.array(id).max(200),
});

// `requestTypeIds` ne sert qu'à la création (les liens se modifient ensuite sur la demande).
export const equipmentSchema = z.object({
  id: id.optional(),
  label,
  requestTypeIds: z.array(id).max(200),
});

export const optionTargetSchema = z.object({
  kind: z.enum(["requestType", "equipment"]),
  id,
});

export const moveOptionSchema = optionTargetSchema.extend({ direction: z.enum(["up", "down"]) });

export type RequestTypeInput = z.infer<typeof requestTypeSchema>;
export type EquipmentInput = z.infer<typeof equipmentSchema>;
