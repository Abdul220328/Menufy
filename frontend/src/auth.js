const KEY = "menufy.session";

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function saveSession({ token, username, role }) {
  localStorage.setItem(KEY, JSON.stringify({ token, username, role }));
}

export function clearSession() {
  localStorage.removeItem(KEY);
}

export function getToken() {
  return read()?.token ?? null;
}
export function getRole() {
  return read()?.role ?? null;
}

function expiresAt(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).exp * 1000;
  } catch {
    return 0;
  }
}

export function isLoggedIn() {
  const token = getToken();
  return !!token && expiresAt(token) > Date.now();
}

export async function authFetch(url, options = {}) {
  const token = getToken();
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (response.status === 401) {
    clearSession();
    window.location.assign("/staff/login");
  }
  return response;
}