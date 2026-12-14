import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { RoleGuardProps } from '../../types/user';

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children, fallback = null }) => {
  const { hasRole } = useAuth();

  if (!hasRole(allowedRoles)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
