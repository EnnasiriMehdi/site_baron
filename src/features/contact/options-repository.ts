import "server-only";

import { asc, eq, max } from "drizzle-orm";

import { getDb } from "@/lib/db";
import { equipments, requestTypeEquipments, requestTypes } from "@/lib/db/schema";

import type { ContactOptions, OptionKind } from "./options";

export interface ContactOptionsRepository {
  getOptions(): Promise<ContactOptions>;
  createRequestType(label: string, equipmentIds: number[]): Promise<void>;
  updateRequestType(id: number, label: string, equipmentIds: number[]): Promise<void>;
  createEquipment(label: string, requestTypeIds: number[]): Promise<void>;
  renameEquipment(id: number, label: string): Promise<void>;
  remove(kind: OptionKind, id: number): Promise<void>;
  setOrder(kind: OptionKind, orderedIds: number[]): Promise<void>;
}

const tables = { requestType: requestTypes, equipment: equipments } as const;

function nextPosition(kind: OptionKind): number {
  const table = tables[kind];
  const row = getDb().select({ value: max(table.position) }).from(table).get();
  return (row?.value ?? 0) + 1;
}

export const drizzleContactOptionsRepository: ContactOptionsRepository = {
  async getOptions() {
    const db = getDb();
    const types = db.select().from(requestTypes).orderBy(asc(requestTypes.position), asc(requestTypes.id)).all();
    const links = db.select().from(requestTypeEquipments).all();
    return {
      requestTypes: types.map(({ id, label }) => ({
        id,
        label,
        equipmentIds: links.filter((link) => link.requestTypeId === id).map((link) => link.equipmentId),
      })),
      equipments: db
        .select({ id: equipments.id, label: equipments.label })
        .from(equipments)
        .orderBy(asc(equipments.position), asc(equipments.id))
        .all(),
    };
  },

  async createRequestType(label, equipmentIds) {
    const position = nextPosition("requestType");
    getDb().transaction((tx) => {
      const result = tx.insert(requestTypes).values({ label, position }).run();
      const requestTypeId = Number(result.lastInsertRowid);
      for (const equipmentId of equipmentIds) {
        tx.insert(requestTypeEquipments).values({ requestTypeId, equipmentId }).run();
      }
    });
  },

  async updateRequestType(id, label, equipmentIds) {
    getDb().transaction((tx) => {
      tx.update(requestTypes).set({ label }).where(eq(requestTypes.id, id)).run();
      tx.delete(requestTypeEquipments).where(eq(requestTypeEquipments.requestTypeId, id)).run();
      for (const equipmentId of equipmentIds) {
        tx.insert(requestTypeEquipments).values({ requestTypeId: id, equipmentId }).run();
      }
    });
  },

  async createEquipment(label, requestTypeIds) {
    const position = nextPosition("equipment");
    getDb().transaction((tx) => {
      const result = tx.insert(equipments).values({ label, position }).run();
      const equipmentId = Number(result.lastInsertRowid);
      for (const requestTypeId of requestTypeIds) {
        tx.insert(requestTypeEquipments).values({ requestTypeId, equipmentId }).run();
      }
    });
  },

  async renameEquipment(id, label) {
    getDb().update(equipments).set({ label }).where(eq(equipments.id, id)).run();
  },

  // Les liens disparaissent avec l'élément (clés étrangères en cascade).
  async remove(kind, id) {
    const table = tables[kind];
    getDb().delete(table).where(eq(table.id, id)).run();
  },

  async setOrder(kind, orderedIds) {
    const table = tables[kind];
    getDb().transaction((tx) => {
      orderedIds.forEach((id, index) => {
        tx.update(table).set({ position: index + 1 }).where(eq(table.id, id)).run();
      });
    });
  },
};
