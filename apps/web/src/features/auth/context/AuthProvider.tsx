import { useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "./AuthContext";
import { hasPermission } from "../utils/permissions";
import type { AuthUser } from "../types/auth.types";
import {
  authenticate,
  base,
  currentUser,
  request,
  token,
  tokenKey,
} from "../../records/api";

function clearToken() {
  localStorage.removeItem(tokenKey);
  sessionStorage.removeItem(tokenKey);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(() => Boolean(token()));
  useEffect(() => {
    if (!token()) return;
    let active = true;
    currentUser()
      .then((value) => {
        if (active) setUser(value);
      })
      .catch(() => {
        if (active) clearToken();
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function expired() {
      clearToken();
      setUser(null);
    }
    window.addEventListener("peldrow:session-expired", expired);
    return () => window.removeEventListener("peldrow:session-expired", expired);
  }, []);

  async function login(
    remember: boolean,
    email: string,
    password: string,
    companyCode: string,
  ) {
    const access = await authenticate(email, password, companyCode);
    if (!access) throw new Error("Missing access token.");
    clearToken();
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(tokenKey, access);
    try {
      setUser(await currentUser());
    } catch (error) {
      clearToken();
      throw error;
    }
  }

  async function logout() {
    setLoading(true);
    clearToken();
    setUser(null);
    try {
      if (base) await request("auth/logout", "POST");
    } catch {
      console.warn(
        "Signed out locally. Server sign-out could not be confirmed.",
      );
    } finally {
      setLoading(false);
    }
  }
  function renameCompany(name: string) {
    if (user) setUser({ ...user, company: { ...user.company, name } });
  }

  if (loading) return <p role="status">Loading workspace...</p>;
  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        logout,
        renameCompany,
        can: (permission) => hasPermission(user, permission),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
