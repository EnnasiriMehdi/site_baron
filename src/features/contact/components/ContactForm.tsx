"use client";

import { useActionState, useEffect, useId, useMemo, useState, type ReactNode } from "react";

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
import type { ContactOptions } from "../options";
import { ContactSuccess } from "./ContactSuccess";
import { SubjectFields } from "./SubjectFields";
import { useAttachments } from "./use-attachments";

const initialState: ContactFormState = null;
const ACCEPT_ATTR = ALLOWED_IMAGE_MIME_TYPES.join(",");

type ContactFormProps = {
  // Listes « Vous souhaitez » et « Équipement concerné », réglées dans l'administration.
  options: ContactOptions;
  // Textes qui accompagnent la saisie : sans objet une fois la demande envoyée, donc masqués au succès.
  intro?: ReactNode;
  notice?: ReactNode;
};

export function ContactForm({ options, intro, notice }: ContactFormProps) {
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
  // Le formulaire figure deux fois sur l'accueil : chaque champ piège a son propre identifiant.
  const honeypotId = useId();

  return (
    <>
      {!sent && intro}
      <Form
        action={formAction}
        keepValues
        error={state && !state.ok ? state.error : undefined}
        fieldErrors={fieldErrors}
        success={sent ? <ContactSuccess /> : undefined}
        // Version compacte : espacements resserrés, contrôles ramenés à 44 px (cible tactile minimale), et zone
        // d'erreur globale sans hauteur tant qu'elle est vide (elle reste présente pour les lecteurs d'écran).
        className="gap-3! rounded-(--radius-lg) border border-(--color-border) bg-(--color-surface) p-4 text-left [&_:is(input:not([type=file]),select,textarea)]:py-2 [&>[role=alert]]:min-h-0 [&>[role=alert]:empty]:-mt-3"
        actions={
          <SubmitButton
            variant="primaryOutline"
            pendingLabel="Envoi en cours…"
            disabled={compressing}
            className="self-start py-2!"
          >
            {compressing ? "Optimisation des photos…" : "Envoyer ma demande"}
          </SubmitButton>
        }
      >
        {/* Honeypot : invisible et ignoré par un visiteur, souvent rempli par un robot (CLAUDE.md, 8.2). */}
        <input type="hidden" name="formToken" value={formToken} />
        <div className="hidden" aria-hidden="true">
          <label htmlFor={honeypotId}>Laissez ce champ vide</label>
          <input id={honeypotId} name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <Field name="name" label="Nom et prénom">
          <Input type="text" autoComplete="name" required />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field name="phone" label="Téléphone">
            <Input type="tel" inputMode="tel" autoComplete="tel" required />
          </Field>
          <Field name="email" label="E-mail">
            <Input type="email" inputMode="email" autoComplete="email" required />
          </Field>
        </div>

        <SubjectFields options={options} />

        <Field name="message" label="Votre message">
          <Textarea rows={2} required />
        </Field>

        <Field name="attachments" label={`Photos (facultatif, ${MAX_FILES} maximum)`}>
          <FileInput
            multiple
            accept={ACCEPT_ATTR}
            onChange={attachments.add}
            className="rounded-(--radius-md) border border-(--color-border) bg-(--color-surface) min-h-11 px-3 py-1 text-base text-(--color-text) file:mr-3 file:rounded-(--radius-md) file:border-0 file:bg-(--color-primary-soft) file:px-3 file:py-1 file:text-(--color-primary)"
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
