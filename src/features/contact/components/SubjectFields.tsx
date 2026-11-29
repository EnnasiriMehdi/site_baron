"use client";

import { useState } from "react";

import { Field, Select } from "@/components/ui/form";

import { equipmentsFor, type ContactOptions } from "../options";

// « Vous souhaitez », puis « Équipement concerné » quand la demande choisie en propose.
export function SubjectFields({ options }: { options: ContactOptions }) {
  const [requestTypeId, setRequestTypeId] = useState(0);
  const equipments = equipmentsFor(options, requestTypeId);
  // Demande supprimée par l'admin pendant la saisie : retour au choix vide, sinon le navigateur en sélectionnerait
  // une autre à la place du visiteur.
  const available = options.requestTypes.some((type) => type.id === requestTypeId);

  return (
    <>
      <Field name="requestTypeId" label="Vous souhaitez">
        <Select
          required
          value={available ? requestTypeId : ""}
          onChange={(event) => setRequestTypeId(Number(event.target.value))}
        >
          <option value="" disabled>
            Sélectionnez votre demande
          </option>
          {options.requestTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label}
            </option>
          ))}
        </Select>
      </Field>

      {equipments.length > 0 && (
        <Field name="equipmentId" label="Équipement concerné (facultatif)">
          <Select defaultValue="">
            <option value="">Sélectionnez un équipement</option>
            {equipments.map((equipment) => (
              <option key={equipment.id} value={equipment.id}>
                {equipment.label}
              </option>
            ))}
          </Select>
        </Field>
      )}
    </>
  );
}
