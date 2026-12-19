import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { BOOTSTRAP_SUPER_ADMIN_EMAIL } from '../../lib/rbac';
import type {
  AuditLogEntry,
  MembershipStatus,
  SystemRole,
  WorkspaceInvitation,
  WorkspaceItem,
  WorkspaceMembership,
} from '../../types';
import { db } from './client';
import { handleFirestoreError, isOfflineFirestoreError, OperationType } from './errors';
import { mapAuditLogDoc, mapInvitationDoc, mapMembershipDoc } from './mappers';

function makeRandomId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export async function resolveAndEnsureSuperAdmin(fbUser: User): Promise<boolean> {
  const email = (fbUser.email || '').toLowerCase();
  const isBootstrap = email === BOOTSTRAP_SUPER_ADMIN_EMAIL && fbUser.emailVerified;
  const adminRef = doc(db, 'admins', fbUser.uid);

  try {
    const snap = await getDoc(adminRef);
    if (snap.exists() && snap.data().role === 'super_admin') {
      return true;
    }
    if (isBootstrap) {
      await setDoc(adminRef, {
        uid: fbUser.uid,
        email,
        role: 'super_admin',
        grantedBy: 'bootstrap',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return true;
    }
    return false;
  } catch (err) {
    if (isOfflineFirestoreError(err)) return isBootstrap;
    // Non-admins get permission denied if rules deny non-owner; only bootstrap or existing admins should return true
    return isBootstrap;
  }
}

export async function ensureOrganizationExists(orgId: string, ownerId: string, name: string): Promise<void> {
  const orgRef = doc(db, 'organizations', orgId);
  const snap = await getDoc(orgRef);
  if (!snap.exists()) {
    await setDoc(orgRef, {
      id: orgId,
      name: name.slice(0, 120) || 'SOCIALYX Organization',
      ownerId,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 80) || 'org',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}

export async function ensureMembershipRecord(params: {
  workspaceId: string;
  orgId: string;
  userId: string;
  email: string;
  fullName: string;
  initials: string;
  role: SystemRole;
  invitedBy?: string;
}): Promise<WorkspaceMembership> {
  const membershipId = `${params.workspaceId}_${params.userId}`;
  const ref = doc(db, 'memberships', membershipId);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    return mapMembershipDoc(existing.data());
  }

  await setDoc(ref, {
    id: membershipId,
    workspaceId: params.workspaceId,
    orgId: params.orgId,
    userId: params.userId,
    email: params.email.toLowerCase().slice(0, 254),
    fullName: params.fullName.slice(0, 120),
    initials: params.initials.slice(0, 4),
    role: params.role,
    status: 'active',
    invitedBy: (params.invitedBy || 'Workspace Founder').slice(0, 120),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    id: membershipId,
    workspaceId: params.workspaceId,
    orgId: params.orgId,
    userId: params.userId,
    email: params.email.toLowerCase(),
    fullName: params.fullName,
    initials: params.initials,
    role: params.role,
    status: 'active',
    invitedBy: params.invitedBy || 'Workspace Founder',
    joinedAt: 'Just now',
    lastActive: 'Just now',
  };
}

export async function fetchUserMemberships(uid: string): Promise<WorkspaceMembership[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'memberships'), where('userId', '==', uid), limit(30))
    );
    return snap.docs.map((d) => mapMembershipDoc(d.data()));
  } catch (err) {
    if (!isOfflineFirestoreError(err)) {
      handleFirestoreError(err, OperationType.LIST, 'memberships');
    }
    return [];
  }
}

export async function fetchWorkspaceMemberships(workspaceId: string): Promise<WorkspaceMembership[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'memberships'), where('workspaceId', '==', workspaceId), limit(100))
    );
    return snap.docs.map((d) => mapMembershipDoc(d.data()));
  } catch (err) {
    if (!isOfflineFirestoreError(err)) {
      handleFirestoreError(err, OperationType.LIST, `memberships?workspaceId=${workspaceId}`);
    }
    return [];
  }
}

export async function fetchPendingInvitationsForEmail(email: string): Promise<WorkspaceInvitation[]> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return [];
  try {
    const snap = await getDocs(
      query(
        collection(db, 'invitations'),
        where('email', '==', cleanEmail),
        where('status', '==', 'pending'),
        limit(25)
      )
    );
    return snap.docs.map((d) => mapInvitationDoc(d.data()));
  } catch (err) {
    if (!isOfflineFirestoreError(err)) {
      handleFirestoreError(err, OperationType.LIST, 'invitations');
    }
    return [];
  }
}

export async function fetchWorkspaceInvitations(workspaceId: string): Promise<WorkspaceInvitation[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'invitations'), where('workspaceId', '==', workspaceId), limit(50))
    );
    return snap.docs
      .map((d) => mapInvitationDoc(d.data()))
      .filter((inv) => inv.status === 'pending');
  } catch (err) {
    if (!isOfflineFirestoreError(err)) {
      handleFirestoreError(err, OperationType.LIST, `invitations?workspaceId=${workspaceId}`);
    }
    return [];
  }
}

export async function createWorkspaceInvitation(params: {
  workspace: WorkspaceItem;
  actorUid: string;
  actorName: string;
  email: string;
  role: WorkspaceInvitation['role'];
}): Promise<WorkspaceInvitation> {
  const id = makeRandomId('inv');
  const orgId = params.workspace.orgId || `org-${params.workspace.ownerId.slice(0, 10)}`;
  const cleanEmail = params.email.trim().toLowerCase();
  const expiresDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  await setDoc(doc(db, 'invitations', id), {
    id,
    orgId,
    workspaceId: params.workspace.id,
    workspaceName: params.workspace.name.slice(0, 120),
    email: cleanEmail,
    role: params.role,
    status: 'pending',
    invitedByUid: params.actorUid,
    invitedByName: params.actorName.slice(0, 120),
    expiresAt: expiresDate,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    id,
    orgId,
    workspaceId: params.workspace.id,
    workspaceName: params.workspace.name,
    email: cleanEmail,
    role: params.role,
    status: 'pending',
    invitedByUid: params.actorUid,
    invitedByName: params.actorName,
    expiresAt: expiresDate,
    createdAt: 'Just now',
  };
}

export async function acceptWorkspaceInvitation(params: {
  invitation: WorkspaceInvitation;
  fbUser: User;
  fullName: string;
  initials: string;
}): Promise<WorkspaceMembership> {
  const { invitation, fbUser, fullName, initials } = params;
  const membershipId = `${invitation.workspaceId}_${fbUser.uid}`;
  const cleanEmail = (fbUser.email || invitation.email).toLowerCase();

  // Create membership referencing pending invitationId (enforced by firestore.rules)
  await setDoc(doc(db, 'memberships', membershipId), {
    id: membershipId,
    workspaceId: invitation.workspaceId,
    orgId: invitation.orgId,
    userId: fbUser.uid,
    email: cleanEmail,
    fullName: fullName.slice(0, 120),
    initials: initials.slice(0, 4),
    role: invitation.role,
    status: 'active',
    invitedBy: invitation.invitedByName.slice(0, 120),
    invitationId: invitation.id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Mark invitation as accepted so it cannot be replayed
  await updateDoc(doc(db, 'invitations', invitation.id), {
    status: 'accepted',
    updatedAt: serverTimestamp(),
  });

  return {
    id: membershipId,
    workspaceId: invitation.workspaceId,
    orgId: invitation.orgId,
    userId: fbUser.uid,
    email: cleanEmail,
    fullName,
    initials,
    role: invitation.role,
    status: 'active',
    invitedBy: invitation.invitedByName,
    joinedAt: 'Just now',
    lastActive: 'Just now',
  };
}

export async function declineWorkspaceInvitation(invitationId: string): Promise<void> {
  await updateDoc(doc(db, 'invitations', invitationId), {
    status: 'declined',
    updatedAt: serverTimestamp(),
  });
}

export async function revokeWorkspaceInvitation(invitationId: string): Promise<void> {
  await updateDoc(doc(db, 'invitations', invitationId), {
    status: 'revoked',
    updatedAt: serverTimestamp(),
  });
}

export async function updateWorkspaceMemberRole(
  membershipId: string,
  newRole: SystemRole
): Promise<void> {
  await updateDoc(doc(db, 'memberships', membershipId), {
    role: newRole,
    updatedAt: serverTimestamp(),
  });
}

export async function updateWorkspaceMemberStatus(
  membershipId: string,
  status: MembershipStatus
): Promise<void> {
  await updateDoc(doc(db, 'memberships', membershipId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteWorkspaceMembership(membershipId: string): Promise<void> {
  await deleteDoc(doc(db, 'memberships', membershipId));
}

export async function recordAuditEvent(params: {
  orgId?: string;
  workspaceId?: string;
  actorUid: string;
  actorEmail: string;
  actorRole: AuditLogEntry['actorRole'];
  action: string;
  targetType: string;
  targetId?: string;
  outcome: 'allowed' | 'denied';
  details: string;
}): Promise<AuditLogEntry | null> {
  if (!params.actorUid) return null;
  const id = makeRandomId('aud');
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      id,
      orgId: (params.orgId || '').slice(0, 128),
      workspaceId: (params.workspaceId || '').slice(0, 128),
      actorUid: params.actorUid,
      actorEmail: params.actorEmail.slice(0, 254),
      actorRole: params.actorRole,
      action: params.action.slice(0, 80),
      targetType: params.targetType.slice(0, 60),
      targetId: (params.targetId || '').slice(0, 128),
      outcome: params.outcome,
      details: params.details.slice(0, 500),
      createdAt: serverTimestamp(),
    });
    return {
      id,
      orgId: params.orgId || '',
      workspaceId: params.workspaceId || '',
      actorUid: params.actorUid,
      actorEmail: params.actorEmail,
      actorRole: params.actorRole,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId || '',
      outcome: params.outcome,
      details: params.details,
      createdAt: 'Just now',
    };
  } catch {
    return null;
  }
}

export async function fetchWorkspaceAuditLogs(
  workspaceId: string,
  isSuperAdmin: boolean
): Promise<AuditLogEntry[]> {
  try {
    const q = isSuperAdmin
      ? query(collection(db, 'auditLogs'), limit(50))
      : query(collection(db, 'auditLogs'), where('workspaceId', '==', workspaceId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapAuditLogDoc(d.data()));
  } catch {
    return [];
  }
}
