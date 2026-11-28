import "server-only";

import type { Mailer, SendEmailInput } from "./mailer";

/*
 * Utilisé pendant les tests automatiques seulement (CLAUDE.md, section 9) : aucun e-mail réel n'est envoyé.
 * En développement comme en production, c'est le mailer SMTP qui est utilisé (lib/mailer/index.ts).
 * Seul le sujet est journalisé : jamais le destinataire (donnée personnelle, section 8.4).
 */
export function createConsoleMailer(): Mailer {
  return {
    async send(input: SendEmailInput): Promise<void> {
      console.log(`[mailer:dev] E-mail "${input.subject}" — non envoyé (capture locale uniquement).`);
    },
  };
}
