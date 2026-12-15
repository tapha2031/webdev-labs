# Lab 5 — Full Stack: Campus Events

**Student:** Mouhamadou Moustapha Diagne  
**Course:** Web Development — DAUST Fall 2026

## Project Structure

```text
lab5/
├── server/
│   ├── .gitignore
│   ├── package.json
│   └── src/
│       └── server.js
└── client/
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        └── components/
            └── EventForm.jsx
```

## Implemented Features

- **Exercise 0–5 (Core Full-Stack App):**
  - `GET /api/events`: Lists all events.
  - `POST /api/events`: Validates inputs (`title`, `date`, `place`) and creates a new event (`201 Created` or `422 Validation Error`).
  - `DELETE /api/events/:id`: Removes an event by ID (`204 No Content` or `404 Not Found`).
  - Vite development proxy (`/api` -> `http://localhost:3000`).
  - React frontend with controlled form validation error display, event list rendering, and event deletion.
- **Stretch Goals (Both Included):**
  1. **"Going" Toggle:** `PATCH /api/events/:id` with boolean validation (`422` / `404` / `200`) and interactive `"✓ Going"` / `"Going?"` button in React.
  2. **Server-Side Search:** `GET /api/events?q=...` case-insensitive title filtering and controlled React search input with stale-request cleanup (`ignore` flag).

## How to Run

1. **Start the Express API (Terminal 1):**
   ```bash
   cd lab5/server
   npm install
   npm run dev
   ```
2. **Start the React Client (Terminal 2):**
   ```bash
   cd lab5/client
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.
