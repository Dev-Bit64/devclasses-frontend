/**
 * Helpers for reading the session the app persists in localStorage.
 *
 * SECURITY NOTE: the stored user object is unsigned and editable by anyone with devtools,
 * so `isAdmin()` is a UX gate only — it decides what to show, never what is allowed.
 * Admin endpoints must enforce authorisation server-side; the axios interceptor already
 * signs the user out on a 401 if they do.
 */

export interface StoredUser {
  id?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  board?: string;
  standard?: string;
}

/** Reads and parses the stored user, returning null if it is missing or malformed. */
export const getStoredUser = (): StoredUser | null => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

/** True when the stored session claims the ADMIN role. Presentation gate only — see note above. */
export const isAdmin = (): boolean => getStoredUser()?.role === "ADMIN";

/** True when an access token is present. Does not validate the token. */
export const hasAccessToken = (): boolean => Boolean(localStorage.getItem("accessToken"));

/**
 * True when the stored access token is present and its `exp` claim is still in the future.
 * Reads the JWT payload only — the signature is not checked, so the server stays the authority.
 */
export const isAccessTokenValid = (): boolean => {
  const token = localStorage.getItem("accessToken");
  if (!token) return false;
  try {
    // JWT payload is the second segment, base64url-encoded.
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    // `exp` is in seconds since the epoch; a token without it is treated as invalid.
    return typeof payload?.exp === "number" && payload.exp * 1000 > Date.now();
  } catch {
    // Malformed token (wrong segment count, bad base64 or bad JSON).
    return false;
  }
};
