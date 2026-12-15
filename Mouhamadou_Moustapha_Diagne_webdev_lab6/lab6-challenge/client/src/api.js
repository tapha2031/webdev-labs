// Access token lives strictly in memory (never localStorage)
let accessToken = null;

export function setAccessToken(token) {
  accessToken = token;
}

export async function refreshSession() {
  const res = await fetch("/api/auth/refresh", { method: "POST" });
  if (!res.ok) {
    accessToken = null;
    return null;
  }
  const data = await res.json();
  accessToken = data.token;
  return data.user;
}

export async function api(path, { method = "GET", body, retry = true } = {}) {
  const headers = {};
  if (body) {
    headers["Content-Type"] = "application/json";
  }
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  const res = await fetch(path, {
    method,
    headers: Object.keys(headers).length > 0 ? headers : undefined,
    body: body ? JSON.stringify(body) : undefined
  });

  // On 401, attempt a single refresh and retry the original request
  if (res.status === 401 && retry && !path.startsWith("/api/auth/")) {
    const refreshedUser = await refreshSession();
    if (refreshedUser) {
      return api(path, { method, body, retry: false });
    }
  }

  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.error?.message ?? "Request failed.");
    error.status = res.status;
    error.details = data.error?.details;
    throw error;
  }
  return data;
}
