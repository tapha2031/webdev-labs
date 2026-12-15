import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

export const events = sqliteTable("events", {
  id: integer().primaryKey({ autoIncrement: true }),
  title: text().notNull(),
  date: text().notNull(),
  place: text().notNull(),
  going: integer({ mode: "boolean" }).notNull().default(false),
  capacity: integer(),
});
