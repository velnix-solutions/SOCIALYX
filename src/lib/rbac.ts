import type { AppRoute, Permission, SystemRole } from '../types';

export const BOOTSTRAP_SUPER_ADMIN_EMAIL = 'velnixsolutions@gmail.com';

export const ROLE_LABELS: Record<SystemRole, string> = {
  super_admin: 'Super Admin',
  org_admin: 'Organization Admin',
  manager: 'Manager',
  member: 'Member',
  viewer: 'Viewer',
};

export const ROLE_DESCRIPTIONS: Record<SystemRole, string> = {
  super_admin: 'Full platform-level administrative access across all organizations and workspaces.',
  org_admin: 'Administrative access across authorized organization resources, workspaces, and billing.',
  manager: 'Manage assigned workspace settings, team memberships, social channels, and publishing.',
  member: 'Create, edit, and organize content workflows within assigned workspaces.',
  viewer: 'Read-only access to explicitly authorized workspace dashboards, analytics, and calendars.',
};

export const ROLE_RANK: Record<SystemRole, number> = {
  super_admin: 5,
  org_admin: 4,
  manager: 3,
  member: 2,
  viewer: 1,
};

export const ROLE_PERMISSIONS: Record<SystemRole, readonly Permission[]> = {
  super_admin: [
    'platform:admin',
    'organization:manage',
    'workspace:read',
    'workspace:create',
    'workspace:manage',
    'workspace:lifecycle',
    'team:read',
    'team:manage',
    'settings:manage',
    'social:manage',
    'content:read',
    'content:write',
    'publishing:manage',
    'analytics:read',
    'audit:read',
  ],
  org_admin: [
    'organization:manage',
    'workspace:read',
    'workspace:create',
    'workspace:manage',
    'workspace:lifecycle',
    'team:read',
    'team:manage',
    'settings:manage',
    'social:manage',
    'content:read',
    'content:write',
    'publishing:manage',
    'analytics:read',
    'audit:read',
  ],
  manager: [
    'workspace:read',
    'workspace:create',
    'workspace:manage',
    'team:read',
    'team:manage',
    'settings:manage',
    'social:manage',
    'content:read',
    'content:write',
    'publishing:manage',
    'analytics:read',
    'audit:read',
  ],
  member: [
    'workspace:read',
    'content:read',
    'content:write',
    'publishing:manage',
    'analytics:read',
  ],
  viewer: [
    'workspace:read',
    'content:read',
    'analytics:read',
  ],
};

export function hasPermission(role: SystemRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function canAssignRole(actorRole: SystemRole | null | undefined, targetRole: SystemRole): boolean {
  if (!actorRole) return false;
  if (actorRole === 'super_admin') return true;
  if (actorRole === 'org_admin') {
    return targetRole !== 'super_admin';
  }
  if (actorRole === 'manager') {
    return targetRole === 'manager' || targetRole === 'member' || targetRole === 'viewer';
  }
  return false;
}

export function canModifyMember(
  actorRole: SystemRole | null | undefined,
  targetCurrentRole: SystemRole
): boolean {
  if (!actorRole) return false;
  if (actorRole === 'super_admin') return true;
  if (actorRole === 'org_admin') return targetCurrentRole !== 'super_admin';
  if (actorRole === 'manager') {
    return targetCurrentRole === 'manager' || targetCurrentRole === 'member' || targetCurrentRole === 'viewer';
  }
  return false;
}

export const PUBLIC_ROUTES: readonly AppRoute[] = [
  '/',
  '/login',
  '/signup',
  '/forgot-password',
  '/pricing',
  '/docs',
  '/help',
  '/terms',
  '/privacy',
  '/cookies',
  '/unauthorized',
];

/** Routes requiring authentication, but NOT requiring an active workspace yet */
export const AUTH_ONLY_ROUTES: readonly AppRoute[] = [
  '/onboarding',
  '/workspace-setup',
  '/invitations',
  '/profile',
];

export const ROUTE_REQUIRED_PERMISSION: Partial<Record<AppRoute, Permission>> = {
  '/dashboard': 'workspace:read',
  '/workspace': 'workspace:read',
  '/brands': 'workspace:read',
  '/trends': 'content:read',
  '/projects': 'content:read',
  '/content-ideas': 'content:read',
  '/content-studio': 'content:write',
  '/content-editor': 'content:write',
  '/media': 'content:read',
  '/calendar': 'content:read',
  '/social-accounts': 'social:manage',
  '/publishing': 'publishing:manage',
  '/analytics': 'analytics:read',
  '/notifications': 'workspace:read',
  '/team': 'team:manage',
  '/settings': 'settings:manage',
  '/settings/workspace': 'settings:manage',
};

export function isPublicRoute(route: AppRoute): boolean {
  return PUBLIC_ROUTES.includes(route);
}

export function isAuthOnlyRoute(route: AppRoute): boolean {
  return AUTH_ONLY_ROUTES.includes(route);
}

export function isWorkspaceProtectedRoute(route: AppRoute): boolean {
  return route in ROUTE_REQUIRED_PERMISSION;
}

export function canAccessRoute(
  route: AppRoute,
  isAuthenticated: boolean,
  role: SystemRole | null | undefined,
  hasActiveWorkspace: boolean
): { allowed: boolean; reason?: 'unauthenticated' | 'no_workspace' | 'forbidden' } {
  if (isPublicRoute(route)) {
    return { allowed: true };
  }
  if (!isAuthenticated) {
    return { allowed: false, reason: 'unauthenticated' };
  }
  if (isAuthOnlyRoute(route)) {
    return { allowed: true };
  }
  if (!hasActiveWorkspace) {
    return { allowed: false, reason: 'no_workspace' };
  }
  const requiredPerm = ROUTE_REQUIRED_PERMISSION[route];
  if (!requiredPerm) {
    return { allowed: false, reason: 'forbidden' };
  }
  if (!hasPermission(role, requiredPerm)) {
    return { allowed: false, reason: 'forbidden' };
  }
  return { allowed: true };
}
