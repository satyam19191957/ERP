
import { createContext } from "react";

import type {
  AuthUser,
  Permission,
} from "../types/auth.types";

export interface AuthContextValue {
  user: AuthUser | null;

  isAuthenticated: boolean;

  renameCompany: (name:string) => void;
  login: (rememberMe: boolean,email:string,password:string,companyCode:string) => Promise<void>;

  logout: () => void;

  can: (permission: Permission) => boolean;
}

export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  );