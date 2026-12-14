import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { RoleGuardProps } from '../types/user';

export function useRoleGuard() {
  const { user, hasRole } = useAuth();

  return {
    userRole: user?.role,
    isInspector: user?.role === 'Inspector',
    isAdmin: user?.role === 'Admin',
    hasRole,
  };
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children, fallback = null }) => {
  const { hasRole } = useAuth();

  if (!hasRole(allowedRoles)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
