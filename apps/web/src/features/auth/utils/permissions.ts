
import type {
  AuthUser,
  Permission,
} from "../types/auth.types";

export function hasPermission(
  user: AuthUser | null,
  permission: Permission
): boolean {
  if (!user) {
    return false;
  }

  return user.grants.includes(permission);
}