import type { NextFunction, Request, Response } from 'express';
import { getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { BOOTSTRAP_SUPER_ADMIN_EMAIL, hasPermission } from '../lib/rbac';
import type { Permission, SystemRole } from '../types';

function requireFirebaseEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const firebaseProjectId = requireFirebaseEnv('VITE_FIREBASE_PROJECT_ID');
const firestoreDatabaseId =
  process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID?.trim() || '(default)';

if (getApps().length === 0) {
  initializeApp({ projectId: firebaseProjectId });
}

export const MAX_SESSION_AGE_SECONDS = 12 * 60 * 60; // 12 hours

export interface AuthenticatedUser {
  uid: string;
  email: string;
  name: string;
  authTime: number;
  idToken: string;
  isSuperAdmin: boolean;
}

export interface AuthenticatedRequest extends Request {
  authUser?: AuthenticatedUser;
  workspaceRole?: SystemRole;
  verifiedWorkspaceId?: string;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') return null;
  const token = parts[1].trim();
  return token.length > 20 ? token : null;
}

function firestoreDocUrl(docPath: string): string {
  const clean = docPath.replace(/^\/+/, '');
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseProjectId
  )}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents/${clean}`;
}

async function fetchFirestoreDocAsCaller(
  docPath: string,
  idToken: string
): Promise<Record<string, unknown> | null> {
  try {
    const resp = await fetch(firestoreDocUrl(docPath), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    if (!resp.ok) return null;
    const json = (await resp.json()) as { fields?: Record<string, { stringValue?: string }> };
    if (!json.fields) return null;
    const flat: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(json.fields)) {
      if (val && typeof val === 'object' && 'stringValue' in val) {
        flat[key] = val.stringValue;
      }
    }
    return flat;
  } catch {
    return null;
  }
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const idToken = extractBearerToken(req);
  if (!idToken) {
    res.status(401).json({
      code: 'UNAUTHENTICATED',
      error: 'Authentication required. Please sign in to continue.',
    });
    return;
  }

  try {
    // 1-arg verifyIdToken uses local JWT signature & Google public keys without IAM
    const decoded = await getAuth().verifyIdToken(idToken);
    const email = (decoded.email || '').toLowerCase();

    if (!decoded.email_verified) {
      res.status(403).json({
        code: 'EMAIL_UNVERIFIED',
        error: 'Verified email address required to access protected workspace resources.',
      });
      return;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (decoded.auth_time && nowSec - decoded.auth_time > MAX_SESSION_AGE_SECONDS) {
      res.status(401).json({
        code: 'SESSION_EXPIRED',
        error: 'Your session has expired. Please sign in again.',
      });
      return;
    }

    let isSuperAdmin = email === BOOTSTRAP_SUPER_ADMIN_EMAIL;
    if (!isSuperAdmin) {
      const adminDoc = await fetchFirestoreDocAsCaller(`admins/${decoded.uid}`, idToken);
      if (adminDoc?.role === 'super_admin') {
        isSuperAdmin = true;
      }
    }

    req.authUser = {
      uid: decoded.uid,
      email,
      name: typeof decoded.name === 'string' ? decoded.name : email,
      authTime: decoded.auth_time || nowSec,
      idToken,
      isSuperAdmin,
    };
    next();
  } catch {
    res.status(401).json({
      code: 'INVALID_TOKEN',
      error: 'Invalid or expired authentication session.',
    });
  }
}

export async function resolveWorkspaceRoleForUser(
  authUser: AuthenticatedUser,
  workspaceId: string
): Promise<SystemRole | null> {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(workspaceId)) {
    return null;
  }
  if (authUser.isSuperAdmin) {
    return 'super_admin';
  }

  const membershipDoc = await fetchFirestoreDocAsCaller(
    `memberships/${workspaceId}_${authUser.uid}`,
    authUser.idToken
  );
  if (membershipDoc) {
    if (membershipDoc.status !== 'active') {
      return null;
    }
    const role = String(membershipDoc.role || '');
    if (
      role === 'super_admin' ||
      role === 'org_admin' ||
      role === 'manager' ||
      role === 'member' ||
      role === 'viewer'
    ) {
      return role;
    }
    return null;
  }

  // Fallback check if user directly owns workspace doc before membership backfill
  const wsDoc = await fetchFirestoreDocAsCaller(`workspaces/${workspaceId}`, authUser.idToken);
  if (wsDoc && wsDoc.ownerId === authUser.uid) {
    return 'org_admin';
  }

  return null;
}

export function requireWorkspacePermission(permission: Permission) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    const authUser = req.authUser;
    if (!authUser) {
      res.status(401).json({
        code: 'UNAUTHENTICATED',
        error: 'Authentication required.',
      });
      return;
    }

    const rawWsId = req.body?.workspaceId ?? req.headers['x-workspace-id'];
    const workspaceId = typeof rawWsId === 'string' ? rawWsId.trim() : '';

    if (!workspaceId || !/^[a-zA-Z0-9_-]{1,128}$/.test(workspaceId)) {
      res.status(403).json({
        code: 'WORKSPACE_REQUIRED',
        error: 'A valid authorized workspace is required for this operation.',
      });
      return;
    }

    const role = await resolveWorkspaceRoleForUser(authUser, workspaceId);
    if (!role) {
      res.status(403).json({
        code: 'WORKSPACE_FORBIDDEN',
        error: 'You do not have access to this workspace.',
      });
      return;
    }

    if (!hasPermission(role, permission)) {
      res.status(403).json({
        code: 'PERMISSION_DENIED',
        error: 'Your workspace role does not have permission to perform this action.',
      });
      return;
    }

    req.workspaceRole = role;
    req.verifiedWorkspaceId = workspaceId;
    next();
  };
}
