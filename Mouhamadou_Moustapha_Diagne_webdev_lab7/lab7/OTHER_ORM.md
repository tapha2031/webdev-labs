# Stretch #3 — Comparing Drizzle With Prisma

**Student:** Mouhamadou Moustapha Diagne  
**Course:** Web Development — DAUST Fall 2026

Redo of Exercise 2 using **Prisma** (`prisma` + `@prisma/client`) on SQLite (`file:./events.db`), comparing the four core ORM responsibilities:

### 1. Where is the schema?
In **Prisma**, the schema lives in `prisma/schema.prisma` written in Prisma's own declarative Schema Definition Language (PSL) rather than a JavaScript file:

```prisma
datasource db {
  provider = "sqlite"
  url      = "file:./events.db"
}

generator client {
  provider = "prisma-client-js"
}

model Event {
  id    Int     @id @default(autoincrement())
  title String
  date  String
  place String
  going Boolean @default(false)
}
```
Unlike Drizzle (where `src/db/schema.js` is plain JavaScript imported directly by routes), Prisma requires running `npx prisma generate` whenever `schema.prisma` changes to regenerate the typed client inside `node_modules/.prisma/client`.

### 2. How do you query?
In **Prisma**, queries are methods on `prisma.<modelName>` using nested filter/data objects (`where`, `data`, `orderBy`), whereas Drizzle uses SQL-shaped chainable builders (`db.select().from(events)`):

- **List (`GET /api/events`):**
  ```js
  const allEvents = await prisma.event.findMany({ orderBy: { id: "asc" } });
  ```
- **Create (`POST /api/events`):**
  ```js
  const created = await prisma.event.create({
    data: { title: body.title.trim(), date: body.date, place: body.place.trim() },
  });
  ```
- **Delete (`DELETE /api/events/:id`):**
  ```js
  await prisma.event.delete({ where: { id: Number(req.params.id) } });
  ```
  *(Note: `prisma.event.delete` throws a `PrismaClientKnownRequestError` with `err.code === "P2025"` when no record matches, rather than returning an empty array like Drizzle's `.delete().returning()`.)*

### 3. What comes back?
Just like Drizzle, Prisma maps SQLite rows into plain JavaScript objects with proper JS types (`id` as `number`, `going` automatically converted from SQLite `0`/`1` integers into JS `boolean`). Single-record operations (`create`, `update`, `delete`) return the single object directly rather than a 1-element array.

### 4. How are migrations made?
In **Prisma**, migrations are generated and applied via Prisma Migrate:

```bash
npx prisma migrate dev --name create_events
```
This compares `prisma/schema.prisma` against the migration history, writes a timestamped SQL file inside `prisma/migrations/<timestamp>_create_events/migration.sql`, applies it to `events.db`, and regenerates the Prisma Client automatically (combining Drizzle's `db:generate` and `db:migrate` into one step).
