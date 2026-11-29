import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Nom requis").max(160, "Nom trop long"),
  phone: z
    .string()
    .trim()
    .min(6, "Numéro de téléphone invalide")
    .max(20, "Numéro de téléphone invalide")
    .regex(/^[\d+().\s-]+$/, "Numéro de téléphone invalide"),
  email: z.string().trim().toLowerCase().min(1, "E-mail requis").max(254).email("E-mail invalide"),
  // Identifiants des listes (options.ts) ; l'existence est vérifiée en base par l'action.
  requestTypeId: z.coerce.number("Choisissez votre demande").int().positive("Choisissez votre demande"),
  // Facultatif : une valeur vide ou illisible n'empêche jamais l'envoi.
  equipmentId: z.coerce.number().int().positive().optional().catch(undefined),
  message: z.string().trim().min(1, "Message requis").max(4000, "Message trop long (4000 caractères max)"),
});

// Demande telle qu'enregistrée : `subject` est composé par le serveur à partir des listes.
export type ContactInput = Pick<z.infer<typeof contactSchema>, "name" | "phone" | "email" | "message"> & {
  subject: string;
};
