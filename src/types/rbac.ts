export type SystemRole = 'super_admin' | 'org_admin' | 'manager' | 'member' | 'viewer';

export type Permission =
  | 'platform:admin'
  | 'organization:manage'
  | 'workspace:read'
  | 'workspace:create'
  | 'workspace:manage'
  | 'workspace:lifecycle'
  | 'team:read'
  | 'team:manage'
  | 'settings:manage'
  | 'social:manage'
  | 'content:read'
  | 'content:write'
  | 'publishing:manage'
  | 'analytics:read'
  | 'audit:read';

export type MembershipStatus = 'active' | 'suspended';

export interface OrganizationItem {
  id: string;
  name: string;
  ownerId: string;
  slug?: string;
  createdAt?: string;
}

export interface WorkspaceMembership {
  id: string; // `${workspaceId}_${userId}`
  workspaceId: string;
  orgId: string;
  userId: string;
  email: string;
  fullName: string;
  initials: string;
  role: SystemRole;
  status: MembershipStatus;
  invitedBy?: string;
  joinedAt?: string;
  lastActive?: string;
}

export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'revoked';

export interface WorkspaceInvitation {
  id: string;
  orgId: string;
  workspaceId: string;
  workspaceName: string;
  email: string;
  role: Exclude<SystemRole, 'super_admin'>;
  status: InvitationStatus;
  invitedByUid: string;
  invitedByName: string;
  expiresAt: string;
  createdAt?: string;
}

export interface AuditLogEntry {
  id: string;
  orgId: string;
  workspaceId: string;
  actorUid: string;
  actorEmail: string;
  actorRole: SystemRole | 'unauthenticated' | 'user';
  action: string;
  targetType: string;
  targetId: string;
  outcome: 'allowed' | 'denied';
  details: string;
  createdAt: string;
}

export type SessionExpiredReason = 'idle' | 'token_expired' | 'revoked' | 'manual' | null;
