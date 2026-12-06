/*
 * Crée l'administrateur initial au déploiement : `npm run admin:seed`.
 * Lit `{ "email": "…", "password": "…" }` sur l'entrée standard (jamais dans une variable d'environnement ni dans
 * les arguments, qui apparaissent dans les journaux). Ne fait rien si un compte existe déjà.
 * Le mot de passe n'est jamais affiché. La 2FA reste obligatoire à la première connexion.
 */
import fs from "node:fs";

import { count } from "drizzle-orm";

import { hashPassword } from "@/features/admin-auth/password";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";

import { seedAdmin, type AdminStore } from "./seed-admin-service";

const store: AdminStore = {
  hasAnyUser: () => (getDb().select({ total: count() }).from(users).get()?.total ?? 0) > 0,
  createAdmin: (email, passwordHash) => {
    getDb().insert(users).values({ email, passwordHash, role: "admin" }).run();
  },
};

async function main(): Promise<void> {
  // Aucune entrée (terminal sans redirection) : on évite de rester bloqué à attendre une saisie.
  const raw = process.stdin.isTTY ? "" : fs.readFileSync(0, "utf8");
  const result = await seedAdmin(raw, { store, hash: hashPassword });

  if (result.status === "created") console.log(`Administrateur initial créé : ${result.email}`);
  else if (result.status === "skipped") console.log(`Administrateur initial ignoré (${result.reason}).`);
  else {
    console.error(`Administrateur initial invalide :\n- ${result.messages.join("\n- ")}`);
    process.exit(1);
  }
}

main().catch((error: unknown) => {
  console.error("Échec de la création de l'administrateur initial.");
  if (error instanceof Error) console.error(error.message);
  process.exit(1);
});
