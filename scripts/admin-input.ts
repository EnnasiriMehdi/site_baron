import { z } from "zod";

// Règles communes à la création manuelle (create-admin.ts) et au compte initial du déploiement (seed-admin.ts).
export const MIN_PASSWORD_LENGTH = 12;

export const adminInputSchema = z.object({
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide").max(254),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères`)
    .max(512),
});

export type AdminInput = z.infer<typeof adminInputSchema>;
