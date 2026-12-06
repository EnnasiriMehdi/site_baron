import { adminInputSchema } from "./admin-input";

/** Petites interfaces injectées : la règle se teste sans base ni hachage réel. */
export interface AdminStore {
  hasAnyUser(): boolean;
  createAdmin(email: string, passwordHash: string): void;
}

export type SeedResult =
  | { status: "created"; email: string }
  | { status: "skipped"; reason: "no-input" | "account-exists" }
  | { status: "invalid"; messages: string[] };

type Deps = { store: AdminStore; hash: (password: string) => Promise<string> };

// Une entrée vide veut dire « secret retiré de GitHub » : ce n'est pas une erreur, le déploiement continue.
function parseInput(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/**
 * Crée le premier administrateur, jamais plus : dès qu'un compte existe, rien n'est lu ni modifié.
 * Un mot de passe oublié se récupère par l'e-mail (admin-auth), pas en relançant un déploiement.
 */
export async function seedAdmin(raw: string, { store, hash }: Deps): Promise<SeedResult> {
  if (!raw.trim()) return { status: "skipped", reason: "no-input" };
  if (store.hasAnyUser()) return { status: "skipped", reason: "account-exists" };

  const parsed = adminInputSchema.safeParse(parseInput(raw));
  if (!parsed.success) return { status: "invalid", messages: parsed.error.issues.map((issue) => issue.message) };

  store.createAdmin(parsed.data.email, await hash(parsed.data.password));
  return { status: "created", email: parsed.data.email };
}
