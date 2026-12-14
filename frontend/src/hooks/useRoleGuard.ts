import { useAuth } from '../contexts/AuthContext';

export function useRoleGuard() {
  const { user, hasRole } = useAuth();

  return {
    userRole: user?.role,
    isInspector: user?.role === 'Inspector',
    isAdmin: user?.role === 'Admin',
    hasRole,
  };
}
