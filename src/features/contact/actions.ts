"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { siteConfig } from "@/config/site";
import { clientIp } from "@/lib/client-ip";
import { RateLimiter } from "@/lib/rate-limit";
import { GLOBAL_ATTACHMENT_SUBMISSIONS, GLOBAL_ATTACHMENT_WINDOW_MS } from "@/lib/upload-limits";
import { selectFilesWithinQuota, validateAttachments } from "@/lib/uploads";

import { contactService } from "./contact-instance";
import { createFormToken, verifyFormToken } from "./form-token";
import { composeSubject } from "./options";
import { drizzleContactOptionsRepository } from "./options-repository";
import { contactSchema } from "./schema";

export type ContactFormState =
  | { ok: true }
  // tokenRejected : le formulaire doit demander un nouveau jeton pour que le visiteur puisse réessayer.
  | { ok: false; error?: string; fieldErrors?: Record<string, string[] | undefined>; tokenRejected?: boolean }
  | null;

// 5 envois par IP sur 15 minutes : assez pour un visiteur réel, pas pour un script.
const contactRateLimiter = new RateLimiter(5, 15 * 60 * 1000);

// Plafond pour TOUT le site, quelle que soit l'IP : le limiteur ci-dessus se contourne en changeant
// d'adresse, pas celui-ci. Ne compte que les envois avec pièces jointes (les seuls qui coûtent du disque).
const globalAttachmentLimiter = new RateLimiter(GLOBAL_ATTACHMENT_SUBMISSIONS, GLOBAL_ATTACHMENT_WINDOW_MS);

function isFile(value: FormDataEntryValue): value is File {
  return typeof value !== "string" && value.size > 0;
}

// Appelée par le formulaire à l'affichage (ContactForm) pour obtenir son jeton anti-robot.
export async function issueFormTokenAction(): Promise<string> {
  return createFormToken();
}

/*
 * Fichiers à enregistrer, selon le plafond global puis le quota de stockage. Les fichiers écartés ne bloquent pas
 * la demande : elle est enregistrée avec leur nombre, que l'admin voit. Le journal ne contient aucune donnée du visiteur.
 */
async function selectStorableFiles(files: File[]): Promise<File[]> {
  if (files.length === 0) return [];
  if (!globalAttachmentLimiter.hit("global").allowed) {
    console.error("Pièces jointes non enregistrées : plafond d'envois avec fichiers atteint pour tout le site.");
    return [];
  }
  const kept = await selectFilesWithinQuota(files);
  if (kept.length < files.length) {
    console.error("Pièces jointes non enregistrées : quota de stockage atteint.");
  }
  return kept;
}

export async function submitContactAction(_previous: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const limit = contactRateLimiter.hit(await clientIp());
  if (!limit.allowed) {
    return { ok: false, error: "Trop de demandes envoyées. Réessayez dans quelques minutes, ou appelez-nous directement." };
  }

  // Honeypot : champ invisible pour un humain. Un bot qui le remplit reçoit un faux succès,
  // sans qu'aucune donnée ne soit enregistrée (CLAUDE.md, section 8.2).
  const honeypot = formData.get("company");
  if (typeof honeypot === "string" && honeypot.length > 0) {
    return { ok: true };
  }

  if (!(await verifyFormToken(formData.get("formToken")))) {
    return {
      ok: false,
      error: `Le formulaire a expiré ou n'est pas valide. Réessayez, ou appelez-nous au ${siteConfig.phone.display}.`,
      tokenRejected: true,
    };
  }

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    requestTypeId: formData.get("requestTypeId"),
    equipmentId: formData.get("equipmentId"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const files = formData.getAll("attachments").filter(isFile);
  const attachmentCheck = await validateAttachments(files);
  if (!attachmentCheck.ok) {
    return { ok: false, error: attachmentCheck.error };
  }

  try {
    const { requestTypeId, equipmentId, ...visitor } = parsed.data;
    const options = await drizzleContactOptionsRepository.getOptions();
    const subject = composeSubject(options, requestTypeId, equipmentId);
    if (subject === null) {
      // Liste modifiée par l'admin depuis l'affichage : on la rafraîchit, la saisie du visiteur reste en place.
      refresh();
      return { ok: false, fieldErrors: { requestTypeId: ["Ce choix n'est plus disponible. Choisissez à nouveau."] } };
    }

    const storable = await selectStorableFiles(attachmentCheck.files);
    await contactService.submit({ ...visitor, subject }, storable, attachmentCheck.files.length - storable.length);
  } catch (error) {
    // Sans ceci, une panne (base verrouillée, disque plein) affiche la page d'erreur par défaut de Next
    // et le visiteur ne sait pas si sa demande est partie. Nom de l'erreur seulement : aucune donnée
    // personnelle dans les logs (CLAUDE.md, section 8.4).
    console.error(
      `Échec de l'enregistrement d'une demande de contact (${error instanceof Error ? error.name : "erreur inconnue"}).`,
    );
    return {
      ok: false,
      error: `Votre demande n'a pas pu être enregistrée. Appelez-nous directement au ${siteConfig.phone.display}.`,
    };
  }

  return { ok: true };
}
