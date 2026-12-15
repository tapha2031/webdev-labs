import { db } from "./index.js";
import { events } from "./schema.js";

await db.delete(events);
await db.insert(events).values([
  { title: "Hackathon Kick-off", date: "2026-12-04", place: "Main Hall", capacity: 120 },
  { title: "Football: CS vs EE", date: "2026-12-06", place: "Sports Field", capacity: 200 },
  { title: "Career Talk: Working Remotely", date: "2026-12-10", place: "Room B12", capacity: 45 },
]);
console.log("Seeded 3 events.");
