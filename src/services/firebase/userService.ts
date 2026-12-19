import type { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import type { ThemePreference } from '../../types';
import { db } from './client';
import { handleFirestoreError, OperationType } from './errors';

export function deriveUserMeta(fbUser: User) {
  const uid = fbUser.uid;
  const rawDisplayName =
    fbUser.displayName?.trim() || fbUser.email?.split('@')[0] || 'SOCIALYX Member';
  const displayName = rawDisplayName.slice(0, 120);
  const safeEmail = (fbUser.email || 'user@socialyx.app').slice(0, 254);
  const initials = (
    displayName
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'SM'
  ).slice(0, 4);
  const defaultWsId = `ws-${uid.slice(0, 10)}`;

  return { uid, displayName, safeEmail, initials, defaultWsId };
}

export function buildDefaultUserDocPayload(
  fbUser: User,
  themePreference: ThemePreference,
  overrides: Record<string, unknown> = {}
): Record<string, unknown> {
  const { uid, displayName, safeEmail, initials } = deriveUserMeta(fbUser);
  const cleanOverrides = { ...overrides };
  if (
    'activeWorkspaceId' in cleanOverrides &&
    (!cleanOverrides.activeWorkspaceId ||
      typeof cleanOverrides.activeWorkspaceId !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(cleanOverrides.activeWorkspaceId))
  ) {
    delete cleanOverrides.activeWorkspaceId;
  }

  return {
    uid,
    email: safeEmail,
    fullName: displayName,
    initials,
    role: 'Member',
    goals: ['Create consistent social content', 'Plan campaigns visually'],
    platforms: ['Instagram', 'Facebook', 'LinkedIn'],
    onboardingCompleted: false,
    themePreference,
    ...cleanOverrides,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export async function upsertUserDocFields(
  fbUser: User,
  fields: Record<string, unknown>,
  themePreference: ThemePreference,
  userDocSyncedRef: { current: string | null }
): Promise<void> {
  if (Object.keys(fields).length === 0) return;

  const uid = fbUser.uid;
  const userRef = doc(db, 'users', uid);

  const createDefaultDoc = async () => {
    const payload = buildDefaultUserDocPayload(fbUser, themePreference, fields);
    try {
      await setDoc(userRef, payload);
      userDocSyncedRef.current = uid;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${uid}`);
    }
  };

  if (userDocSyncedRef.current !== uid) {
    let exists = false;
    try {
      const snap = await getDoc(userRef);
      exists = snap.exists();
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    }
    if (!exists) {
      await createDefaultDoc();
      return;
    }
    userDocSyncedRef.current = uid;
  }

  try {
    await updateDoc(userRef, {
      ...fields,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code: unknown }).code)
        : '';
    if (code === 'not-found') {
      await createDefaultDoc();
      return;
    }
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}
