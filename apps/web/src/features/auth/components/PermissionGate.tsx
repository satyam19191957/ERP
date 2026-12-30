
import type { ReactNode } from "react";

import { useAuth } from "../hooks/useAuth";
import type { Permission } from "../types/auth.types";

type PermissionGateProps = {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
};

function PermissionGate({
  permission,
  children,
  fallback = null,
}: PermissionGateProps) {
  const { can } = useAuth();

  if (!can(permission)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

export default PermissionGate;