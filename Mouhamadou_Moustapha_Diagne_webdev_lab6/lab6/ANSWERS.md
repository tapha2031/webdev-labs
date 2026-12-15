# Lab 6 — Answers

**Student:** Mouhamadou Moustapha Diagne  
**Course:** Web Development — DAUST Fall 2026

---

### Question 1
**`a` and `b` differ, yet `compare` recognises the password in `a`. Where does `compare` find the salt?**

`bcrypt.hash` embeds the algorithm version, cost factor (`12`), and the randomly generated 128-bit salt directly inside the resulting hash string itself (e.g., `$2b$12$<22-char-salt><31-char-hash>`). When `bcrypt.compare(password, hash)` runs, it parses the cost factor and salt out of the stored hash string, hashes the candidate password using that exact same salt and cost, and compares the resulting digest.

---

### Question 2
**Explain the result when `await` is removed in front of `bcrypt.compare`. What is the value you were testing, and why is it "truthy"?**

Removing `await` causes the server to return `200 OK` and log the user in even with a wrong password. Without `await`, `bcrypt.compare(...)` returns a pending JavaScript `Promise` object rather than its resolved boolean (`false`). In JavaScript, all objects—including a `Promise` that will eventually resolve to `false`—are **truthy** when evaluated in an `if (!valid)` check, so `!valid` evaluates to `false` and authentication succeeds.

---

### Question 3
**Why must "unknown email" and "wrong password" give the same answer?**

Returning different status codes or error messages (such as `"Email not found"` vs. `"Wrong password"`) allows an attacker to perform **user enumeration**—probing the login endpoint to discover which email addresses have registered accounts in the system before launching targeted password-guessing or phishing attacks.

---

### Question 4
**List the attributes in the `Set-Cookie` header. For `HttpOnly` and `SameSite=Lax`, say which attack each one blocks.**

The `Set-Cookie` header includes: `connect.sid=<signed-session-id>`, `Max-Age=3600`, `Path=/`, `Expires=<timestamp>`, `HttpOnly`, and `SameSite=Lax`.
- **`HttpOnly`:** Blocks JavaScript access to the cookie via `document.cookie`, mitigating **Cross-Site Scripting (XSS)** session theft.
- **`SameSite=Lax`:** Prevents browsers from sending the session cookie on cross-site state-changing subrequests (such as cross-origin `POST` forms or `fetch` calls), blocking **Cross-Site Request Forgery (CSRF)** attacks.

---

### Question 5
**Log in, then save `server.js` (any small change). Call `/me` again with the jar. What happens, and why? What would fix it in a real application?**

Calling `/me` returns `401 Unauthorized` (`"Please log in."`). By default, `express-session` uses an in-memory `MemoryStore` inside the Node.js process (and our `users` array is also stored in memory). Restarting the server wipes process memory, destroying both the active session record and the newly registered user account. In a real application, this is fixed by persisting users in a database (e.g., PostgreSQL) and configuring `express-session` with a persistent external session store such as Redis (`connect-redis`) or a database-backed store.

---

### Question 6
**Where does `ownerId` come from, and why must it never come from `req.body`? Which line of the route makes Fatou's trick fail?**

`ownerId` comes from `req.user.id`, which `requireAuth` attaches to the request after verifying the server-side session (`req.session.userId`). It must **never** come from `req.body` because a client controls the request body and could spoof another user's ID to impersonate them or plant unauthorized content under their account. Fatou's trick fails at the line `ownerId: req.user.id` inside the `POST /api/events` handler, which explicitly sets `ownerId` from the authenticated session user and ignores `body.ownerId`.

---

### Question 7
**In which order must `requireAuth` and `requireRole("admin")` appear in the route, and what breaks if you swap them?**

`requireAuth` must come **first**, followed by `requireRole("admin")`: `app.get("/api/admin/users", requireAuth, requireRole("admin"), ...)`. If you swap them, `requireRole` runs before `req.user` has been populated by `requireAuth`, so `req.user` is `undefined`—causing either an unhandled `TypeError` (`Cannot read properties of undefined (reading 'role')`, resulting in a `500` server error) or returning `403 Forbidden` instead of `401 Unauthorized` to unauthenticated visitors.

---

### Question 8
**The `DELETE` route checks the role and the ownership. `GET /api/admin/users` checks only the role. Why can't `requireRole` alone protect `DELETE`?**

`requireRole` is a coarse-grained, route-level check that only inspects the user's global role (`req.user.role === "admin"`). Deleting an event requires **resource-level authorization**: a regular `"student"` user *is* allowed to call `DELETE /api/events/:id`, provided the specific event in the database has `event.ownerId === req.user.id`. Because `requireRole("admin")` would block students from deleting their own events, the route must look up the target event first and check `event.ownerId === req.user.id || req.user.role === "admin"`.

---

### Question 9
**Why does the browser refuse `credentials: true` together with `origin: "*"`?**

Allowing both `Access-Control-Allow-Origin: *` and `Access-Control-Allow-Credentials: true` would let **any** malicious website on the internet make authenticated cross-origin requests using a victim's cookies and read the private response data. To prevent universal cross-site data theft, the CORS specification strictly forbids wildcard origins (`*`) when credentials are enabled and requires an explicit origin match.

---

### Question 10
**Without the proxy, you needed three things: `cors` with an exact origin, `credentials: true`, and `credentials: "include"`. Why did the app itself, in Parts A–D, need none of them?**

With the Vite dev proxy, the browser loads the React app from `http://localhost:5173` and sends all `/api/*` requests to `http://localhost:5173/api/*`. Because the scheme (`http`), host (`localhost`), and port (`5173`) match, every API request is **same-origin** from the browser's perspective. Browsers do not enforce CORS restrictions on same-origin requests and automatically include cookies on same-origin `fetch()` calls (`credentials: "same-origin"` is the default).

---

### Question 11
**What statuses do you get? Fatou has no Delete button on `e1` and no admin table. If you had forgotten the ownership check or `requireRole` on the server, would hiding those in React have protected anything? Explain.**

Both Console requests return **`403` (`403 Forbidden`)**. If the server-side ownership check or `requireRole` middleware had been omitted, hiding the Delete button or Admin panel in React would have provided **zero real security**. Frontend UI only controls what an honest user sees in the browser; any user or attacker can bypass the UI and send arbitrary HTTP requests directly to `/api/events/e1` or `/api/admin/users` using DevTools Console, `curl`, or Postman. Authorization must always be enforced on the server.
