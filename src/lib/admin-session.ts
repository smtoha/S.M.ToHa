/**
 * Admin session token handed out by POST /api/admin/verify after a correct passcode.
 * It is kept for the browser tab only (sessionStorage) and sent with every admin request.
 */
const ADMIN_SESSION_TOKEN_KEY = 'sm-toha-admin-session-token-v1';

export function getAdminSessionToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminSessionToken(token: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (token) window.sessionStorage.setItem(ADMIN_SESSION_TOKEN_KEY, token);
    else window.sessionStorage.removeItem(ADMIN_SESSION_TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function clearAdminSessionToken(): void {
  setAdminSessionToken('');
}

/** fetch() for the private admin API routes: adds the session token. */
export function adminFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  const token = getAdminSessionToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers });
}
