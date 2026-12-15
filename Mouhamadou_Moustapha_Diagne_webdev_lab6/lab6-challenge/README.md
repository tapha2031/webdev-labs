# Lab 6 Final Challenge — JWT Access Token + Refresh Token Rotation

**Student:** Mouhamadou Moustapha Diagne  
**Course:** Web Development — DAUST Fall 2026

## Design Overview

- **Stateless Short-Lived Access Token (JWT):** On login (`POST /api/auth/login`), the server signs a 15-minute JWT containing `{ sub: user.id, role: user.role }` with `JWT_SECRET` and returns `{ token, user }`. React stores this access token strictly **in memory** inside `api.js` (never in `localStorage`) and attaches `Authorization: Bearer <token>` on every request.
- **HttpOnly Rotating Refresh Token Cookie:** Alongside the JWT, login generates a cryptographically random 32-byte refresh token stored in a server-side `Map` (`refreshTokens`) mapped to `{ userId, expiresAt }` (7-day TTL), and sends it as an `HttpOnly`, `SameSite=Lax` cookie scoped to `path: "/api/auth"`.
- **Single-Use Rotation & Automatic Retry:** `POST /api/auth/refresh` validates the cookie against the `Map`, immediately deletes the old token (preventing replay), issues a fresh 15-minute access JWT plus a new rotated refresh cookie, and returns `{ token, user }`. On initial page load, `App` calls `/api/auth/refresh` to hydrate the session, and `api()` automatically intercepts `401` responses, refreshes once, and retries the original request seamlessly.
- **Logout Revocation:** `POST /api/auth/logout` deletes the refresh token from the server-side `Map` and clears the `refreshToken` cookie.

## How Token Expiry and Logout Were Tested

1. **Short-Lived Access Token Expiry:** Temporarily changed `ACCESS_TOKEN_TTL` in `server.js` from `"15m"` to `"20s"`, logged in as Fatou in the React UI, waited 30 seconds for the JWT to expire, and submitted the "Add an event" form. In DevTools Network, `POST /api/events` returned `401`, `api()` transparently triggered `POST /api/auth/refresh` (`200` with a new JWT and rotated `Set-Cookie`), and retried `POST /api/events` (`201 Created`) without requiring a manual re-login.
2. **Logout & Refresh Revocation:** Clicked **Log out**, verified in DevTools Application → Cookies that `refreshToken` was cleared, reloaded the page (confirming `/api/auth/refresh` returned `401` and showed the login form), and verified with `curl` that replaying the old `refreshToken` cookie was rejected with `401`.
