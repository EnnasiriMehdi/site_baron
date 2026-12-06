import type { ReactNode } from "react";

import { deleteOptionAction, moveOptionAction } from "../options-actions";
import type { ContactOptions, OptionKind } from "../options";
import { OptionForm } from "./OptionForm";

const SQUARE_BUTTON =
  "inline-flex h-11 w-11 items-center justify-center rounded-(--radius-md) border border-(--color-border) bg-(--color-surface) disabled:opacity-40";

type RowProps = {
  kind: OptionKind;
  item: { id: number; label: string };
  isFirst: boolean;
  isLast: boolean;
  canDelete: boolean;
  // Précision affichée à côté du libellé (« 10 équipements »).
  detail?: string;
  children: ReactNode;
};

// Boutons « monter » et « descendre » : formulaires serveur, sans JavaScript.
function MoveButtons({ kind, item, isFirst, isLast }: Omit<RowProps, "children" | "canDelete" | "detail">) {
  return (
    <form action={moveOptionAction} className="flex gap-1">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={item.id} />
      <button name="direction" value="up" disabled={isFirst} aria-label={`Monter ${item.label}`} className={SQUARE_BUTTON}>
        <span aria-hidden="true">↑</span>
      </button>
      <button
        name="direction"
        value="down"
        disabled={isLast}
        aria-label={`Descendre ${item.label}`}
        className={SQUARE_BUTTON}
      >
        <span aria-hidden="true">↓</span>
      </button>
    </form>
  );
}

// Suppression en deux temps (sans boîte de dialogue du navigateur).
function DeleteControl({ kind, item }: Pick<RowProps, "kind" | "item">) {
  return (
    <details className="border-t border-(--color-border) pt-2">
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-(--color-danger)">Supprimer</summary>
      <form action={deleteOptionAction}>
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={item.id} />
        <button
          type="submit"
          className="min-h-11 rounded-(--radius-md) border border-(--color-danger) px-4 font-semibold text-(--color-danger)"
        >
          Confirmer la suppression de « {item.label} »
        </button>
      </form>
    </details>
  );
}

function OptionRow({ children, canDelete, detail, ...row }: RowProps) {
  return (
    <li className="flex flex-wrap items-start gap-2">
      <details className="min-w-0 flex-1 basis-64 rounded-(--radius-md) border border-(--color-border) bg-(--color-surface) px-4">
        <summary className="min-h-11 cursor-pointer py-3 break-words">
          <span className="font-semibold">{row.item.label}</span>
          {detail && <span className="ml-2 text-sm text-(--color-text-muted)">{detail}</span>}
        </summary>
        <div className="flex flex-col gap-3 pb-3">
          {children}
          {canDelete && <DeleteControl kind={row.kind} item={row.item} />}
        </div>
      </details>
      <MoveButtons {...row} />
    </li>
  );
}

function AddPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="mt-3 rounded-(--radius-md) border border-dashed border-(--color-primary) px-4">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold text-(--color-primary)">{title}</summary>
      <div className="pb-3">{children}</div>
    </details>
  );
}

function equipmentCount(count: number): string {
  if (count === 0) return "aucun équipement";
  return `${count} équipement${count > 1 ? "s" : ""}`;
}

function RequestTypeList({ options }: { options: ContactOptions }) {
  const choices = (checkedIds: number[]) => ({
    name: "equipmentIds" as const,
    legend: "Équipements proposés (aucun : la seconde liste n'apparaît pas)",
    items: options.equipments.map((equipment) => ({ ...equipment, checked: checkedIds.includes(equipment.id) })),
  });

  return (
    <section aria-labelledby="request-types-title">
      <h2 id="request-types-title" className="text-lg font-bold">
        Demandes (« Vous souhaitez »)
      </h2>
      <ul className="mt-3 flex flex-col gap-2">
        {options.requestTypes.map((type, index) => (
          <OptionRow
            key={type.id}
            kind="requestType"
            item={type}
            isFirst={index === 0}
            isLast={index === options.requestTypes.length - 1}
            canDelete={options.requestTypes.length > 1}
            detail={equipmentCount(type.equipmentIds.length)}
          >
            <OptionForm kind="requestType" item={type} choices={choices(type.equipmentIds)} />
          </OptionRow>
        ))}
      </ul>
      <AddPanel title="Ajouter une demande">
        <OptionForm kind="requestType" choices={choices([])} />
      </AddPanel>
    </section>
  );
}

function EquipmentList({ options }: { options: ContactOptions }) {
  // Pré-cochées : les demandes qui proposent déjà des équipements.
  const newEquipmentChoices = {
    name: "requestTypeIds" as const,
    legend: "Proposé pour",
    items: options.requestTypes.map((type) => ({ ...type, checked: type.equipmentIds.length > 0 })),
  };

  return (
    <section aria-labelledby="equipments-title">
      <h2 id="equipments-title" className="text-lg font-bold">
        Équipements
      </h2>
      <ul className="mt-3 flex flex-col gap-2">
        {options.equipments.map((equipment, index) => (
          <OptionRow
            key={equipment.id}
            kind="equipment"
            item={equipment}
            isFirst={index === 0}
            isLast={index === options.equipments.length - 1}
            canDelete
          >
            <OptionForm kind="equipment" item={equipment} />
          </OptionRow>
        ))}
      </ul>
      <AddPanel title="Ajouter un équipement">
        <OptionForm kind="equipment" choices={newEquipmentChoices} />
      </AddPanel>
    </section>
  );
}

export function ContactOptionsAdmin({ options }: { options: ContactOptions }) {
  return (
    <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
      <RequestTypeList options={options} />
      <EquipmentList options={options} />
    </div>
  );
}
