import "server-only";

import { getEnv, type Env } from "@/lib/env";
import { createConsoleMailer } from "./console-mailer";
import { createSmtpMailer } from "./smtp-mailer";
import type { Mailer } from "./mailer";

let cached: Mailer | undefined;

// Les tests automatiques n'envoient jamais rien.
export function shouldSendForReal(nodeEnv: Env["NODE_ENV"]): boolean {
  return nodeEnv !== "test";
}

// Composition root : SMTP Gmail réel en production et en développement, capture locale pendant les tests (section 9).
export function getMailer(): Mailer {
  if (!cached) {
    const env = getEnv();
    if (shouldSendForReal(env.NODE_ENV)) {
      if (!env.SMTP_USER || !env.SMTP_PASSWORD) {
        throw new Error("Configuration invalide : SMTP_USER, SMTP_PASSWORD");
      }
      cached = createSmtpMailer({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        user: env.SMTP_USER,
        password: env.SMTP_PASSWORD,
      });
    } else {
      cached = createConsoleMailer();
    }
  }
  return cached;
}

export type { Mailer, SendEmailInput } from "./mailer";
