"use client";

import { useActionState, useEffect } from "react";

import { Field, Form, Input, SubmitButton } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast/toast";

import { saveEquipmentAction, saveRequestTypeAction, type OptionFormState } from "../options-actions";
import type { OptionKind } from "../options";
import { OPTION_LABEL_MAX } from "../options-schema";

const initialState: OptionFormState = { revision: 0 };

// Cases proposées sous le libellé : équipements d'une demande, ou demandes d'un nouvel équipement.
type Choices = {
  name: "equipmentIds" | "requestTypeIds";
  legend: string;
  items: { id: number; label: string; checked: boolean }[];
};

type OptionFormProps = {
  kind: OptionKind;
  // Absent : formulaire d'ajout.
  item?: { id: number; label: string };
  choices?: Choices;
};

function ChoiceList({ name, legend, items }: Choices) {
  if (items.length === 0) return null;
  return (
    <fieldset>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-1 grid gap-x-4 sm:grid-cols-2">
        {items.map((choice) => (
          <label key={choice.id} className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" name={name} value={choice.id} defaultChecked={choice.checked} className="h-5 w-5" />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function OptionForm({ kind, item, choices }: OptionFormProps) {
  const [state, action] = useActionState(
    kind === "requestType" ? saveRequestTypeAction : saveEquipmentAction,
    initialState,
  );
  const toast = useToast();

  useEffect(() => {
    if (state.revision > 0 && !state.error) toast.success("Liste mise à jour.");
  }, [state, toast]);

  return (
    <Form
      action={action}
      keepValues
      error={state.error}
      actions={
        <SubmitButton pendingLabel="Enregistrement…" className="self-start">
          {item ? "Enregistrer" : "Ajouter"}
        </SubmitButton>
      }
    >
      {item && <input type="hidden" name="id" value={item.id} />}
      {/* La clé change après un ajout réussi : les champs repartent vides. */}
      <div key={item ? item.id : state.revision} className="flex flex-col gap-4">
        <Field name="label" label={item ? "Libellé" : "Nouveau libellé"}>
          <Input type="text" required maxLength={OPTION_LABEL_MAX} defaultValue={item?.label} />
        </Field>
        {choices && <ChoiceList {...choices} />}
      </div>
    </Form>
  );
}
