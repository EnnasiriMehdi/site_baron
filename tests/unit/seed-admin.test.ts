import { describe, expect, it, vi } from "vitest";

import { seedAdmin, type AdminStore } from "../../scripts/seed-admin-service";

function fakeStore(existing = false) {
  const store: AdminStore & { created: Array<[string, string]> } = {
    created: [],
    hasAnyUser: () => existing,
    createAdmin(email, hash) {
      this.created.push([email, hash]);
    },
  };
  return store;
}

const hash = vi.fn(async (password: string) => `hash(${password})`);
const input = JSON.stringify({ email: " Admin@Example.fr ", password: "un mot de passe assez long" });

describe("administrateur initial", () => {
  it("crée le compte sur une base vide, e-mail normalisé et mot de passe haché", async () => {
    const store = fakeStore();

    const result = await seedAdmin(input, { store, hash });

    expect(result).toEqual({ status: "created", email: "admin@example.fr" });
    expect(store.created).toEqual([["admin@example.fr", "hash(un mot de passe assez long)"]]);
  });

  it("ne touche à rien quand un compte existe déjà", async () => {
    const store = fakeStore(true);

    const result = await seedAdmin(input, { store, hash });

    expect(result).toEqual({ status: "skipped", reason: "account-exists" });
    expect(store.created).toEqual([]);
  });

  it("ignore une entrée vide (secret retiré après le premier déploiement)", async () => {
    const store = fakeStore();

    expect(await seedAdmin("  \n", { store, hash })).toEqual({ status: "skipped", reason: "no-input" });
    expect(store.created).toEqual([]);
  });

  it.each([
    ["mot de passe trop court", JSON.stringify({ email: "a@b.fr", password: "court" })],
    ["e-mail invalide", JSON.stringify({ email: "pas-un-mail", password: "un mot de passe assez long" })],
    ["JSON illisible", "{pas du json"],
  ])("refuse la saisie invalide : %s", async (_, raw) => {
    const store = fakeStore();

    const result = await seedAdmin(raw, { store, hash });

    expect(result.status).toBe("invalid");
    expect(store.created).toEqual([]);
  });

  it("ne recopie jamais le mot de passe dans les messages d'erreur", async () => {
    const result = await seedAdmin(JSON.stringify({ email: "a@b.fr", password: "secret-court" }), {
      store: fakeStore(),
      hash,
    });

    expect(JSON.stringify(result)).not.toContain("secret-court");
  });
});
