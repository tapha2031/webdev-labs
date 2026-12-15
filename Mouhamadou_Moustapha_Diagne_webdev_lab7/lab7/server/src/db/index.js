import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

const sqlite = new Database("events.db");

// logger: true prints every SQL query that Drizzle sends.
export const db = drizzle(sqlite, { logger: true });
