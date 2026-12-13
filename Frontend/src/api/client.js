const BASE_URL = import.meta.env.VITE_API_URL ?? ""; // empty in dev: Vite proxies /api
const SESSION_KEY = "box-office.session";

export class ApiError extends Error {
  constructor(status, message, details = []) {
    super(message);
    this.name = "ApiError";
    this.status = status; // 0 means the server was unreachable
    this.details = details;
  }
}

let onUnauthorized = () => {};
/** AuthProvider registers a logout function here so an expired token signs the user out. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}
export const saveSession = (session) => localStorage.setItem(SESSION_KEY, JSON.stringify(session));
export const clearSession = () => localStorage.removeItem(SESSION_KEY);

export async function request(path, { method = "GET", body, params, auth = true } = {}) {
  const url = new URL(`${BASE_URL}/api${path}`, window.location.origin);
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, value);
  });

  const token = auth ? loadSession()?.token : null;
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url.toString(), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized();
    throw new ApiError(
      response.status,
      data?.message ?? (response.statusText || "Something went wrong"),
      data?.details ?? []
    );
  }
  return data;
}