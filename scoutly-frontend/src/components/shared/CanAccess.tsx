import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Permission } from '@/types/permissions';
import { UserRole } from '@/types';

interface CanAccessProps {
  children: React.ReactNode;
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean; // If true, requires ALL permissions. If false, requires ANY permission
  role?: UserRole;
  roles?: UserRole[];
  fallback?: React.ReactNode;
}

/**
 * Component that conditionally renders children based on user permissions
 * 
 * @example
 * <CanAccess permission={Permission.CANDIDATE_CREATE}>
 *   <Button>Add Candidate</Button>
 * </CanAccess>
 * 
 * @example
 * <CanAccess permissions={[Permission.CANDIDATE_EDIT, Permission.CANDIDATE_DELETE]}>
 *   <ActionMenu />
 * </CanAccess>
 * 
 * @example
 * <CanAccess role="ADMIN">
 *   <AdminPanel />
 * </CanAccess>
 */
export const CanAccess: React.FC<CanAccessProps> = ({
  children,
  permission,
  permissions,
  requireAll = false,
  role,
  roles,
  fallback = null,
}) => {
  const { can, canAny, canAll, is, isAnyRole } = useAuth();

  let hasAccess = true;

  // Check single permission
  if (permission) {
    hasAccess = can(permission);
  }

  // Check multiple permissions
  if (permissions && permissions.length > 0) {
    hasAccess = requireAll ? canAll(permissions) : canAny(permissions);
  }

  // Check single role
  if (role) {
    hasAccess = hasAccess && is(role);
  }

  // Check multiple roles
  if (roles && roles.length > 0) {
    hasAccess = hasAccess && isAnyRole(roles);
  }

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

