import { User, UserRole } from '@/types';
import { Permission, ROLE_PERMISSIONS } from '@/types/permissions';

/**
 * Check if a user has a specific permission
 */
export function hasPermission(user: User | null, permission: Permission): boolean {
  if (!user) return false;
  
  // Super admin has all permissions
  if (user.role === 'SUPER_ADMIN') return true;
  
  // Check if permission is in the user's custom permissions
  if (user.permissions && Array.isArray(user.permissions)) {
    if (user.permissions.includes('*')) return true;
    if (user.permissions.includes(permission)) return true;
  }
  
  // Check if permission is in role-based permissions
  const rolePermissions = ROLE_PERMISSIONS[user.role] || [];
  return rolePermissions.includes(permission);
}

/**
 * Check if a user has ANY of the specified permissions
 */
export function hasAnyPermission(user: User | null, permissions: Permission[]): boolean {
  return permissions.some((permission) => hasPermission(user, permission));
}

/**
 * Check if a user has ALL of the specified permissions
 */
export function hasAllPermissions(user: User | null, permissions: Permission[]): boolean {
  return permissions.every((permission) => hasPermission(user, permission));
}

/**
 * Check if a user has a specific role
 */
export function hasRole(user: User | null, role: UserRole): boolean {
  return user?.role === role;
}

/**
 * Check if a user has ANY of the specified roles
 */
export function hasAnyRole(user: User | null, roles: UserRole[]): boolean {
  return user ? roles.includes(user.role) : false;
}

/**
 * Get all permissions for a user
 */
export function getUserPermissions(user: User | null): Permission[] {
  if (!user) return [];
  
  if (user.permissions && Array.isArray(user.permissions)) {
    if (user.permissions.includes('*')) {
      return Object.values(Permission);
    }
    
    const rolePermissions = ROLE_PERMISSIONS[user.role] || [];
    const customPermissions = user.permissions as Permission[];
    
    return [...new Set([...rolePermissions, ...customPermissions])];
  }
  
  // If no custom permissions, return role-based permissions only
  return ROLE_PERMISSIONS[user.role] || [];
}

/**
 * Check if user is admin level (SUPER_ADMIN, ADMIN, or CONSULTANCY_ADMIN)
 */
export function isAdmin(user: User | null): boolean {
  return hasAnyRole(user, ['SUPER_ADMIN', 'CONSULTANCY_ADMIN']);
}

/**
 * Check if user is consultancy user
 */
export function isConsultancyUser(user: User | null): boolean {
  return hasAnyRole(user, ['SUPER_ADMIN', 'CONSULTANCY_ADMIN', 'CONSULTANCY_RECRUITER', 'CONSULTANCY_VIEWER']);
}

/**
 * Check if user is client
 */
export function isClient(user: User | null): boolean {
  return hasAnyRole(user, ['CLIENT_ADMIN', 'CLIENT_INTERVIEWER']);
}

/**
 * Check if user can access a specific route
 */
export function canAccessRoute(user: User | null, routePath: string): boolean {
  if (!user) return false;
  
  // Route to permission mapping
  const routePermissions: Record<string, Permission[]> = {
    '/candidates': [Permission.CANDIDATE_VIEW],
    '/jobs': [Permission.JOB_VIEW],
    '/campaigns': [Permission.CAMPAIGN_VIEW],
    '/interviews': [Permission.INTERVIEW_VIEW],
    '/communications': [Permission.COMMUNICATION_VIEW],
    '/calls': [Permission.CALL_VIEW],
    '/credits': [Permission.CREDIT_VIEW],
    '/client-portal': [Permission.CLIENT_VIEW_SHORTLIST],
    '/settings': [Permission.SETTINGS_VIEW],
  };
  
  const requiredPermissions = routePermissions[routePath];
  if (!requiredPermissions) return true; // No specific permission required
  
  return hasAnyPermission(user, requiredPermissions);
}

