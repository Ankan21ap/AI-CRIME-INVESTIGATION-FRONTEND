const AUTH_TOKEN_KEY = "sentinel_token";
const AUTH_USER_KEY = "sentinel_user";

export const setAuthSession = (token, user) => {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
};

export const getAuthToken = () => localStorage.getItem(AUTH_TOKEN_KEY);

export const getAuthUser = () => {
  const rawUser = localStorage.getItem(AUTH_USER_KEY);
  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser);
  } catch {
    return null;
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
};

// Returns true if a JWT token exists in storage
export const isAuthenticated = () => Boolean(getAuthToken());

// Returns the logged-in user's role string ("user" | "authorizer") or null
export const getUserRole = () => {
  const user = getAuthUser();
  return user?.role ?? null;
};

