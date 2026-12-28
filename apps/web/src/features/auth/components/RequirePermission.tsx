
import type { ReactNode } from "react";
import { Navigate } from "react-router";

import { useAuth } from "../hooks/useAuth";
import type { Permission } from "../types/auth.types";

import AccessDenied from "../../../shared/pages/AccessDenied";

type RequirePermissionProps = {
  permission: Permission;
  children: ReactNode;
};

function RequirePermission({
  permission,
  children,
}: RequirePermissionProps) {

  const { isAuthenticated, can } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!can(permission)) {
    return <AccessDenied />;
  }

  return <>{children}</>;
}

export default RequirePermission;