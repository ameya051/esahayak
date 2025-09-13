import { integer, pgEnum, pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";

const cityEnum = pgEnum("city", [
  "chandigarh",
  "mohali",
  "zirakpur",
  "panchkula",
  "other",
]);
const propertyTypeEnum = pgEnum("property_type", [
  "apartment",
  "villa",
  "plot",
  "office",
  "retail",
]);
const bhkEnum = pgEnum("bhk", ["1bhk", "2bhk", "3bhk", "4bhk", "studio"]);
const purposeEnum = pgEnum("purpose", ["buy", "rent"]);

// Newly added enums
export const timelineEnum = pgEnum("timeline", [
  "0-3m",
  "3-6m",
  ">6m",
  "Exploring",
]);
export const sourceEnum = pgEnum("source", [
  "Website",
  "Referral",
  "Walk-in",
  "Call",
  "Other",
]);
export const statusEnum = pgEnum("buyer_status", [
  "New",
  "Qualified",
  "Contacted",
  "Visited",
  "Negotiation",
  "Converted",
  "Dropped",
]);

export const buyersTable = pgTable("buyers", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  fullName: text().notNull(),
  email: text().unique(),
  phone: text().notNull(),
  city: cityEnum().notNull(),
  propertyType: propertyTypeEnum().notNull(),
  bhk: bhkEnum(),
  purpose: purposeEnum().notNull(),
  budgetMin: integer().notNull(),
  budgetMax: integer().notNull(),
  timeline: timelineEnum().notNull(),
  source: sourceEnum(),
  status: statusEnum().notNull().default("New"),
  notes: varchar({ length: 1000 }),
  tags: text().array(),
  ownerId: integer("owner_id").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const buyerHistoryTable = pgTable("buyer_history", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  buyerId: integer("buyer_id").notNull(),
  changedBy: integer("changed_by").notNull(),
  changedAt: timestamp("changed_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  diff: jsonb("diff").notNull(), // { fieldName: { old: any, new: any }, ... }
});
