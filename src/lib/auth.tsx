import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { setDemo } from "@/lib/demo-store";

export type AuthUser = { id: string; email: string; emailVerified: boolean; phoneVerified: boolean; profileComplete: boolean; firstName: string; lastName: string; username: string; phone: string; avatarUrl: string };
type AuthContextValue = { user: AuthUser | null; loading: boolean; setUser: (user: AuthUser | null) => void; refresh: () => Promise<AuthUser | null>; logout: () => Promise<void> };
const AuthContext = createContext<AuthContextValue | null>(null);
const API_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "")
  : "";

export class ApiError extends Error {
  code: string;
  constructor(message: string, code = "REQUEST_FAILED") { super(message); this.name = "ApiError"; this.code = code; }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, { ...init, credentials: "include", headers: { ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }), ...init.headers } });
  } catch { throw new ApiError("Can't reach the server. Check your connection and try again.", "NETWORK_ERROR"); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(data?.error?.message || "Something went wrong. Please try again.", data?.error?.code);
  return data as T;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const updateUser = (next: AuthUser | null) => {
    setUser(next);
    if (next) setDemo({ profile: { first: next.firstName, last: next.lastName, username: next.username, photo: next.avatarUrl || null } });
  };
  const refresh = async () => {
    try { const result = await apiRequest<{ user: AuthUser }>("/auth/me"); updateUser(result.user); return result.user; }
    catch { updateUser(null); return null; }
  };
  useEffect(() => { void refresh().finally(() => setLoading(false)); }, []);
  const logout = async () => { await apiRequest("/auth/logout", { method: "POST" }); updateUser(null); };
  return <AuthContext.Provider value={{ user, loading, setUser: updateUser, refresh, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
