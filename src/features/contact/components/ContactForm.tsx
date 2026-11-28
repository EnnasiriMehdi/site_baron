"use client";

import { useActionState, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  Field,
  FileChips,
  FileInput,
  Form,
  Input,
  SubmitButton,
  Textarea,
  type FieldErrors,
} from "@/components/ui/form";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_FILES } from "@/lib/upload-limits";

import { issueFormTokenAction, submitContactAction, type ContactFormState } from "../actions";
import { ContactSuccess } from "./ContactSuccess";
import { useAttachments } from "./use-attachments";

const initialState: ContactFormState = null;
const ACCEPT_ATTR = ALLOWED_IMAGE_MIME_TYPES.join(",");

type ContactFormProps = {
  // Textes qui accompagnent la saisie : sans objet une fois la demande envoyée, donc masqués au succès.
  intro?: ReactNode;
  notice?: ReactNode;
};

export function ContactForm({ intro, notice }: ContactFormProps) {
  const [state, formAction] = useActionState(submitContactAction, initialState);
  const serverFieldErrors = state && !state.ok ? state.fieldErrors : undefined;
  // Confort immédiat seulement : les limites sont revérifiées côté serveur (lib/uploads.ts),
  // avec les mêmes constantes partagées (CLAUDE.md, 7quater.2).
  const attachments = useAttachments();
  const { error: fileError, compressing } = attachments;

  // Erreurs du serveur + erreur de sélection de fichiers (côté navigateur) affichées par le même <Field>.
  // Mémorisé : un objet neuf à chaque rendu relancerait le focus sur le premier champ invalide.
  const fieldErrors = useMemo<FieldErrors | undefined>(
    () => (fileError ? { ...serverFieldErrors, attachments: [fileError] } : serverFieldErrors),
    [serverFieldErrors, fileError],
  );

  // Jeton anti-robot (form-token.ts) demandé à l'affichage : la page de contact est statique, un jeton
  // ne peut donc pas être intégré au rendu. Sans lui (script qui poste sans charger la page), l'envoi
  // est refusé par le serveur. Redemandé après un refus (page restée ouverte plus d'une heure).
  const [formToken, setFormToken] = useState("");
  useEffect(() => {
    if (state && (state.ok || !state.tokenRejected)) return;
    issueFormTokenAction()
      .then(setFormToken)
      .catch(() => undefined); // échec : le serveur refusera l'envoi, qui redemandera un jeton
  }, [state]);

  const sent = state?.ok === true;

  return (
    <>
      {!sent && intro}
      <Form
        action={formAction}
        keepValues
        error={state && !state.ok ? state.error : undefined}
        fieldErrors={fieldErrors}
        success={sent ? <ContactSuccess /> : undefined}
        className="rounded-(--radius-lg) border border-(--color-border) bg-(--color-surface) p-6 text-left"
        actions={
          <SubmitButton
            variant="primaryOutline"
            pendingLabel="Envoi en cours…"
            disabled={compressing}
            className="self-start"
          >
            {compressing ? "Optimisation des photos…" : "Envoyer ma demande"}
          </SubmitButton>
        }
      >
        {/* Honeypot : invisible et ignoré par un visiteur, souvent rempli par un robot (CLAUDE.md, 8.2). */}
        <input type="hidden" name="formToken" value={formToken} />
        <div className="hidden" aria-hidden="true">
          <label htmlFor="company">Laissez ce champ vide</label>
          <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <Field name="name" label="Nom et prénom">
          <Input type="text" autoComplete="name" required />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="phone" label="Téléphone">
            <Input type="tel" inputMode="tel" autoComplete="tel" required />
          </Field>
          <Field name="email" label="E-mail">
            <Input type="email" inputMode="email" autoComplete="email" required />
          </Field>
        </div>

        <Field name="subject" label="Objet">
          <Input type="text" required placeholder="Ex. : panne de chaudière, devis climatisation…" />
        </Field>

        <Field name="message" label="Votre message">
          <Textarea rows={5} required />
        </Field>

        <Field
          name="attachments"
          label="Pièces jointes (facultatif)"
          hint={`Photos ou captures d'écran (JPG, PNG, WEBP), ${MAX_FILES} fichiers maximum (ex. : photo de la panne, capture d'un devis).`}
        >
          <FileInput
            multiple
            accept={ACCEPT_ATTR}
            onChange={attachments.add}
            className="rounded-(--radius-md) border border-(--color-border) bg-(--color-surface) px-3 py-2.5 text-base text-(--color-text) file:mr-3 file:rounded-(--radius-md) file:border-0 file:bg-(--color-primary-soft) file:px-3 file:py-2 file:text-(--color-primary)"
          />
          <FileChips files={attachments.files} onRemove={attachments.remove} />
          {/* Le message visible est dans le <Field> ; cette zone le fait annoncer par les lecteurs d'écran. */}
          <p role="alert" className="sr-only">
            {fileError}
          </p>
          {compressing && (
            <p role="status" className="mt-1 text-sm text-(--color-text-muted)">
              Optimisation des photos en cours…
            </p>
          )}
        </Field>
      </Form>
      {!sent && notice}
    </>
  );
}
