import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { ToastBanner } from '../components/common/ToastBanner';
import { SEED_ACCOUNT_ACTIVITY, SEED_NOTIFICATIONS, SEED_TRENDS } from '../data/seeds';
import { useAppearanceState, useRouterState, useToastState } from '../hooks';
import { canAssignRole, canModifyMember, hasPermission } from '../lib/rbac';
import {
  acceptWorkspaceInvitation,
  auth,
  buildDefaultUserDocPayload,
  createWorkspaceInvitation,
  db,
  declineWorkspaceInvitation,
  deleteWorkspaceMembership,
  deriveUserMeta,
  ensureMembershipRecord,
  ensureOrganizationExists,
  fetchPendingInvitationsForEmail,
  fetchUserMemberships,
  fetchWorkspaceAuditLogs,
  fetchWorkspaceInvitations,
  fetchWorkspaceMemberships,
  fetchWorkspacesForIds,
  fetchWorkspaceSubcollections,
  googleProvider,
  handleFirestoreError,
  isOfflineFirestoreError,
  OperationType,
  recordAuditEvent,
  resolveAndEnsureSuperAdmin,
  revokeWorkspaceInvitation,
  seedDefaultWorkspace,
  updateWorkspaceMemberRole,
  updateWorkspaceMemberStatus,
  upsertUserDocFields,
} from '../services/firebase';
import type {
  ActivityLogItem,
  AuditLogEntry,
  BrandItem,
  CalendarPost,
  ContentDraft,
  ContentIdea,
  MediaAsset,
  NotificationItem,
  Permission,
  SessionExpiredReason,
  SocialAccount,
  SystemRole,
  TeamMember,
  ThemePreference,
  TrendItem,
  UserProfile,
  WorkspaceInvitation,
  WorkspaceItem,
  WorkspaceMembership,
} from '../types';
import type { AppStateContextValue } from './types';

const AppStateContext = createContext<AppStateContextValue | null>(null);

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes inactivity timeout

const BLANK_USER: UserProfile = {
  uid: '',
  email: '',
  fullName: '',
  initials: '',
  role: '',
  goals: [],
  platforms: [],
  onboardingCompleted: false,
  activeWorkspaceId: '',
};

const EMPTY_WORKSPACE: WorkspaceItem = {
  id: '',
  orgId: '',
  ownerId: '',
  name: 'No Assigned Workspace',
  description: '',
  industry: 'Pending Assignment',
  timezone: 'UTC',
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const { route, routeParams, unknownPath, navigate } = useRouterState();
  const { toastMessage, showToast } = useToastState();
  const {
    themePreference,
    setThemePreferenceState,
    themePreferenceRef,
    resolvedTheme,
    accentColor,
    setAccentColor,
    setAccentColorState,
    interfaceDensity,
    setInterfaceDensity,
    setInterfaceDensityState,
    motionPreference,
    setMotionPreference,
    setMotionPreferenceState,
    osPrefersReducedMotion,
  } = useAppearanceState();

  const [authReady, setAuthReady] = useState(false);
  const [authzReady, setAuthzReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [sessionExpiredReason, setSessionExpiredReason] = useState<SessionExpiredReason>(null);

  const [user, setUser] = useState<UserProfile>(BLANK_USER);
  const [workspaces, setWorkspaces] = useState<WorkspaceItem[]>([]);
  const [userMemberships, setUserMemberships] = useState<WorkspaceMembership[]>([]);
  const [workspaceMemberships, setWorkspaceMemberships] = useState<WorkspaceMembership[]>([]);
  const [workspaceInvitations, setWorkspaceInvitations] = useState<WorkspaceInvitation[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<WorkspaceInvitation[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [trends, setTrends] = useState<TrendItem[]>(SEED_TRENDS);
  const [ideas, setIdeas] = useState<ContentIdea[]>([]);
  const [drafts, setDrafts] = useState<ContentDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string>('');
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [calendarPosts, setCalendarPosts] = useState<CalendarPost[]>([]);
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>([]);
  const [accountActivity, setAccountActivity] = useState<ActivityLogItem[]>(SEED_ACCOUNT_ACTIVITY);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);

  const userDocSyncedRef = useRef<string | null>(null);
  const cloudInitPromiseRef = useRef<Promise<void> | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  const isAuthenticated = Boolean(firebaseUser && firebaseUser.emailVerified);
  const needsEmailVerification = Boolean(firebaseUser && !firebaseUser.emailVerified);

  const clearProtectedState = useCallback(() => {
    setIsSuperAdmin(false);
    setUser(BLANK_USER);
    setWorkspaces([]);
    setUserMemberships([]);
    setWorkspaceMemberships([]);
    setWorkspaceInvitations([]);
    setPendingInvitations([]);
    setAuditLogs([]);
    setBrands([]);
    setIdeas([]);
    setDrafts([]);
    setActiveDraftId('');
    setMediaAssets([]);
    setCalendarPosts([]);
    setSocialAccounts([]);
  }, []);

  const loadWorkspaceContextData = useCallback(
    async (wsId: string, superAdminFlag: boolean) => {
      if (!wsId) {
        setBrands([]);
        setIdeas([]);
        setDrafts([]);
        setActiveDraftId('');
        setMediaAssets([]);
        setCalendarPosts([]);
        setSocialAccounts([]);
        setWorkspaceMemberships([]);
        setWorkspaceInvitations([]);
        return;
      }

      const [subData, members, invites, logs] = await Promise.all([
        fetchWorkspaceSubcollections(wsId),
        fetchWorkspaceMemberships(wsId),
        fetchWorkspaceInvitations(wsId),
        fetchWorkspaceAuditLogs(wsId, superAdminFlag),
      ]);

      setBrands(subData.brands);
      setIdeas(subData.ideas);
      setDrafts(subData.drafts);
      setActiveDraftId(subData.drafts[0]?.id || '');
      setMediaAssets(subData.mediaAssets);
      setCalendarPosts(subData.calendarPosts);
      setSocialAccounts(subData.socialAccounts);
      setWorkspaceMemberships(members);
      setWorkspaceInvitations(invites);
      setAuditLogs(logs);
    },
    []
  );

  // Firebase Auth & RBAC Bootstrap Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setFirebaseUser(fbUser);

      if (!fbUser || !fbUser.emailVerified) {
        userDocSyncedRef.current = null;
        cloudInitPromiseRef.current = null;
        clearProtectedState();
        if (fbUser && !fbUser.emailVerified) {
          setUser({
            ...BLANK_USER,
            uid: fbUser.uid,
            email: fbUser.email || '',
            fullName: fbUser.displayName || fbUser.email || '',
          });
        }
        setAuthReady(true);
        setAuthzReady(true);
        return;
      }

      setAuthzReady(false);
      lastActivityRef.current = Date.now();
      const { uid, displayName, safeEmail, initials, defaultWsId } = deriveUserMeta(fbUser);
      const currentThemePref = themePreferenceRef.current;

      setUser((prev) => ({
        ...prev,
        uid,
        email: safeEmail,
        fullName: displayName,
        initials,
      }));

      const initPromise = (async () => {
        try {
          // 1. Resolve platform Super Admin status
          const superAdminFlag = await resolveAndEnsureSuperAdmin(fbUser);
          setIsSuperAdmin(superAdminFlag);

          // 2. Load or create user profile
          const userRef = doc(db, 'users', uid);
          let userSnap;
          try {
            userSnap = await getDoc(userRef);
          } catch (err) {
            if (!isOfflineFirestoreError(err)) {
              handleFirestoreError(err, OperationType.GET, `users/${uid}`);
            }
            throw err;
          }

          let requestedWsId = '';
          let profileData: UserProfile;
          if (!userSnap.exists()) {
            await setDoc(
              userRef,
              buildDefaultUserDocPayload(fbUser, currentThemePref, {
                onboardingCompleted: superAdminFlag,
                role: superAdminFlag ? 'Platform Super Admin' : 'Member',
              })
            );
            userDocSyncedRef.current = uid;
            profileData = {
              uid,
              email: safeEmail,
              fullName: displayName,
              initials,
              role: superAdminFlag ? 'Platform Super Admin' : 'Member',
              goals: ['Create consistent social content', 'Plan campaigns visually'],
              platforms: ['Instagram', 'Facebook', 'LinkedIn'],
              onboardingCompleted: superAdminFlag,
              activeWorkspaceId: '',
              themePreference: currentThemePref,
            };
          } else {
            userDocSyncedRef.current = uid;
            const d = userSnap.data();
            const cloudTheme =
              d.themePreference === 'light' ||
              d.themePreference === 'dark' ||
              d.themePreference === 'system'
                ? (d.themePreference as ThemePreference)
                : undefined;
            if (cloudTheme) {
              setThemePreferenceState(cloudTheme);
            }
            requestedWsId = d.activeWorkspaceId ? String(d.activeWorkspaceId) : '';
            profileData = {
              uid,
              email: String(d.email || safeEmail),
              fullName: String(d.fullName || displayName),
              initials: String(d.initials || initials),
              role: String(d.role || 'Member'),
              goals: Array.isArray(d.goals) ? d.goals.map(String) : [],
              platforms: Array.isArray(d.platforms) ? d.platforms.map(String) : [],
              onboardingCompleted: Boolean(d.onboardingCompleted),
              activeWorkspaceId: requestedWsId,
              themePreference: cloudTheme || currentThemePref,
            };
          }

          // 3. Load explicit memberships and pending email invitations
          const [memberships, pendingInvites] = await Promise.all([
            fetchUserMemberships(uid),
            fetchPendingInvitationsForEmail(safeEmail),
          ]);
          setPendingInvitations(pendingInvites);

          const activeMemberships = memberships.filter((m) => m.status === 'active');
          const memberWsIds = activeMemberships.map((m) => m.workspaceId);

          // 4. Load authorized workspaces ONLY (never auto-seed for non-super-admin users)
          let loadedWorkspaces = await fetchWorkspacesForIds(memberWsIds, uid, superAdminFlag);

          if (superAdminFlag && loadedWorkspaces.length === 0) {
            const orgId = `org-${uid.slice(0, 10)}`;
            await ensureOrganizationExists(orgId, uid, 'Velnix Solutions');
            const seededWs = await seedDefaultWorkspace(defaultWsId, uid, orgId);
            const bootstrapMembership = await ensureMembershipRecord({
              workspaceId: defaultWsId,
              orgId,
              userId: uid,
              email: safeEmail,
              fullName: profileData.fullName,
              initials: profileData.initials,
              role: 'super_admin',
              invitedBy: 'Platform Bootstrap',
            });
            activeMemberships.push(bootstrapMembership);
            loadedWorkspaces = [seededWs];
          } else {
            // Backfill explicit membership doc for legacy workspaces the user already owns
            for (const ws of loadedWorkspaces) {
              if (ws.ownerId === uid && !memberships.some((m) => m.workspaceId === ws.id)) {
                const orgId = ws.orgId || `org-${uid.slice(0, 10)}`;
                const createdMem = await ensureMembershipRecord({
                  workspaceId: ws.id,
                  orgId,
                  userId: uid,
                  email: safeEmail,
                  fullName: profileData.fullName,
                  initials: profileData.initials,
                  role: superAdminFlag ? 'super_admin' : 'org_admin',
                  invitedBy: 'Workspace Owner',
                });
                activeMemberships.push(createdMem);
              }
            }
          }

          // Filter workspaces to strictly authorized ones (active membership OR super admin)
          const authorizedWorkspaces = superAdminFlag
            ? loadedWorkspaces
            : loadedWorkspaces.filter((ws) =>
                activeMemberships.some((m) => m.workspaceId === ws.id && m.status === 'active')
              );

          setUserMemberships(activeMemberships);
          setWorkspaces(authorizedWorkspaces);

          const resolvedWs =
            authorizedWorkspaces.find((w) => w.id === requestedWsId) || authorizedWorkspaces[0] || null;
          const resolvedWsId = resolvedWs?.id || '';

          setUser({
            ...profileData,
            activeWorkspaceId: resolvedWsId,
          });

          if (resolvedWsId) {
            await loadWorkspaceContextData(resolvedWsId, superAdminFlag);
          } else {
            const actorAuditLogs = await fetchWorkspaceAuditLogs('', superAdminFlag);
            setAuditLogs(actorAuditLogs);
          }

          await recordAuditEvent({
            orgId: resolvedWs?.orgId || '',
            workspaceId: resolvedWsId,
            actorUid: uid,
            actorEmail: safeEmail,
            actorRole: superAdminFlag
              ? 'super_admin'
              : activeMemberships.find((m) => m.workspaceId === resolvedWsId)?.role || 'user',
            action: 'session_authenticated',
            targetType: 'session',
            targetId: uid,
            outcome: 'allowed',
            details: `Authenticated session established (${authorizedWorkspaces.length} authorized workspaces).`,
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (!isOfflineFirestoreError(err) && !msg.startsWith('{')) {
            console.error('Authorization initialization error:', err);
          }
        } finally {
          setAuthReady(true);
          setAuthzReady(true);
        }
      })();
      cloudInitPromiseRef.current = initPromise;
    });
    return unsub;
  }, [clearProtectedState, loadWorkspaceContextData, setThemePreferenceState, themePreferenceRef]);

  const resolvedActiveWorkspace = useMemo(
    () => workspaces.find((w) => w.id === user.activeWorkspaceId) || workspaces[0] || null,
    [user.activeWorkspaceId, workspaces]
  );

  const hasWorkspace = Boolean(resolvedActiveWorkspace);
  const activeWorkspace = resolvedActiveWorkspace || EMPTY_WORKSPACE;

  const activeRole: SystemRole | null = useMemo(() => {
    if (!isAuthenticated) return null;
    if (isSuperAdmin) return 'super_admin';
    if (!resolvedActiveWorkspace) return null;
    const membership = userMemberships.find(
      (m) => m.workspaceId === resolvedActiveWorkspace.id && m.status === 'active'
    );
    return membership?.role ?? null;
  }, [isAuthenticated, isSuperAdmin, resolvedActiveWorkspace, userMemberships]);

  const can = useCallback(
    (permission: Permission) => {
      if (!isAuthenticated || !activeRole) return false;
      return hasPermission(activeRole, permission);
    },
    [activeRole, isAuthenticated]
  );

  // Real-time Membership Revocation / Role Update Listener
  useEffect(() => {
    if (!isAuthenticated || !firebaseUser || !resolvedActiveWorkspace || isSuperAdmin) {
      return;
    }
    const wsId = resolvedActiveWorkspace.id;
    const membershipRef = doc(db, 'memberships', `${wsId}_${firebaseUser.uid}`);
    const unsub = onSnapshot(
      membershipRef,
      (snap) => {
        if (!snap.exists() || snap.data().status !== 'active') {
          setUserMemberships((prev) => prev.filter((m) => m.workspaceId !== wsId));
          setWorkspaces((prev) => prev.filter((w) => w.id !== wsId));
          setBrands([]);
          setIdeas([]);
          setDrafts([]);
          setMediaAssets([]);
          setCalendarPosts([]);
          setSocialAccounts([]);
          showToast('Workspace access revoked. Redirecting...');
          void recordAuditEvent({
            workspaceId: wsId,
            actorUid: firebaseUser.uid,
            actorEmail: firebaseUser.email || '',
            actorRole: activeRole || 'user',
            action: 'membership_revoked',
            targetType: 'workspace',
            targetId: wsId,
            outcome: 'denied',
            details: 'Active workspace session terminated because membership was removed or suspended.',
          });
          navigate('/unauthorized');
          return;
        }
        const nextRole = snap.data().role as SystemRole;
        setUserMemberships((prev) =>
          prev.map((m) => (m.workspaceId === wsId ? { ...m, role: nextRole, status: 'active' } : m))
        );
      },
      () => {
        // Ignore transient permission error if membership was just deleted
      }
    );
    return unsub;
  }, [activeRole, firebaseUser, isAuthenticated, isSuperAdmin, navigate, resolvedActiveWorkspace, showToast]);

  // URL Workspace ID Tampering (IDOR) Guard
  useEffect(() => {
    if (!authReady || !authzReady || !isAuthenticated) return;
    const urlWs = routeParams.workspace?.trim();
    if (!urlWs) return;
    const authorized = workspaces.some((w) => w.id === urlWs);
    if (!authorized) {
      void recordAuditEvent({
        workspaceId: urlWs,
        actorUid: user.uid,
        actorEmail: user.email,
        actorRole: activeRole || 'user',
        action: 'workspace_idor_blocked',
        targetType: 'workspace',
        targetId: urlWs,
        outcome: 'denied',
        details: `Blocked unauthorized workspace URL parameter (${urlWs}).`,
      });
      showToast('Access denied: You do not belong to the requested workspace.');
      navigate('/unauthorized');
    } else if (urlWs !== activeWorkspace.id) {
      setUser((prev) => ({ ...prev, activeWorkspaceId: urlWs }));
      void loadWorkspaceContextData(urlWs, isSuperAdmin);
    }
  }, [
    activeRole,
    activeWorkspace.id,
    authReady,
    authzReady,
    isAuthenticated,
    isSuperAdmin,
    loadWorkspaceContextData,
    navigate,
    routeParams.workspace,
    showToast,
    user.email,
    user.uid,
    workspaces,
  ]);

  const signOut = useCallback(
    async (reason: SessionExpiredReason = 'manual') => {
      if (firebaseUser) {
        await recordAuditEvent({
          workspaceId: resolvedActiveWorkspace?.id || '',
          actorUid: firebaseUser.uid,
          actorEmail: firebaseUser.email || '',
          actorRole: activeRole || 'user',
          action: reason === 'idle' || reason === 'token_expired' ? 'session_expired' : 'user_signed_out',
          targetType: 'session',
          targetId: firebaseUser.uid,
          outcome: 'allowed',
          details:
            reason === 'idle'
              ? 'Signed out automatically due to inactivity timeout.'
              : reason === 'token_expired'
              ? 'Signed out due to token expiration.'
              : 'User signed out cleanly.',
        });
        await fbSignOut(auth);
      }
      clearProtectedState();
      if (reason === 'idle' || reason === 'token_expired' || reason === 'revoked') {
        setSessionExpiredReason(reason);
        navigate('/login?reason=expired');
      } else {
        setSessionExpiredReason(null);
        navigate('/login');
      }
    },
    [activeRole, clearProtectedState, firebaseUser, navigate, resolvedActiveWorkspace?.id]
  );

  // Idle Session Timeout & Token Validity Monitor
  useEffect(() => {
    if (!isAuthenticated || !firebaseUser) return;

    const bumpActivity = () => {
      lastActivityRef.current = Date.now();
    };
    window.addEventListener('pointerdown', bumpActivity, { passive: true });
    window.addEventListener('keydown', bumpActivity, { passive: true });

    const timer = window.setInterval(() => {
      if (Date.now() - lastActivityRef.current > IDLE_TIMEOUT_MS) {
        void signOut('idle');
        return;
      }
      void firebaseUser.getIdTokenResult().catch(() => {
        void signOut('token_expired');
      });
    }, 30000);

    return () => {
      window.removeEventListener('pointerdown', bumpActivity);
      window.removeEventListener('keydown', bumpActivity);
      window.clearInterval(timer);
    };
  }, [firebaseUser, isAuthenticated, signOut]);

  const persistUserFields = useCallback(
    async (fbUser: User, fields: Record<string, unknown>) => {
      if (Object.keys(fields).length === 0) return;
      if (cloudInitPromiseRef.current) {
        try {
          await cloudInitPromiseRef.current;
        } catch {
          // recover below
        }
      }
      await upsertUserDocFields(fbUser, fields, themePreferenceRef.current, userDocSyncedRef);
    },
    [themePreferenceRef]
  );

  const setActiveWorkspaceId = useCallback(
    async (id: string): Promise<boolean> => {
      const target = workspaces.find((w) => w.id === id);
      if (!target) {
        showToast('Access denied: You are not a member of that workspace.');
        if (firebaseUser) {
          void recordAuditEvent({
            workspaceId: id,
            actorUid: firebaseUser.uid,
            actorEmail: firebaseUser.email || '',
            actorRole: activeRole || 'user',
            action: 'workspace_switch_denied',
            targetType: 'workspace',
            targetId: id,
            outcome: 'denied',
            details: `Blocked attempt to switch to unauthorized workspace ${id}.`,
          });
        }
        navigate('/unauthorized');
        return false;
      }

      setUser((prev) => ({ ...prev, activeWorkspaceId: id }));
      if (isAuthenticated && firebaseUser) {
        if (/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
          void persistUserFields(firebaseUser, { activeWorkspaceId: id }).catch(() => {});
        }
        await loadWorkspaceContextData(id, isSuperAdmin);
        void recordAuditEvent({
          orgId: target.orgId,
          workspaceId: id,
          actorUid: firebaseUser.uid,
          actorEmail: firebaseUser.email || '',
          actorRole: activeRole || 'user',
          action: 'workspace_switched',
          targetType: 'workspace',
          targetId: id,
          outcome: 'allowed',
          details: `Switched active workspace to ${target.name}.`,
        });
      }
      return true;
    },
    [
      activeRole,
      firebaseUser,
      isAuthenticated,
      isSuperAdmin,
      loadWorkspaceContextData,
      navigate,
      persistUserFields,
      showToast,
      workspaces,
    ]
  );

  const signInWithGoogle = useCallback(async () => {
    setSessionExpiredReason(null);
    const result = await signInWithPopup(auth, googleProvider);
    if (result.user) {
      showToast(`Signed in as ${result.user.displayName || result.user.email}`);
    }
  }, [showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<{ verified: boolean }> => {
      setSessionExpiredReason(null);
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await cred.user.reload();
      if (!cred.user.emailVerified) {
        showToast('Verify your email address before accessing workspaces.');
        return { verified: false };
      }
      showToast(`Signed in as ${cred.user.email}`);
      return { verified: true };
    },
    [showToast]
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string, fullName: string) => {
      setSessionExpiredReason(null);
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (fullName.trim()) {
        await updateProfile(cred.user, { displayName: fullName.trim().slice(0, 120) });
      }
      await sendEmailVerification(cred.user);
      showToast('Account created. Verification email sent.');
    },
    [showToast]
  );

  const sendPasswordReset = useCallback(
    async (email: string) => {
      await sendPasswordResetEmail(auth, email.trim());
      showToast('Password reset instructions sent if the account exists.');
    },
    [showToast]
  );

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
    showToast('Verification email resent.');
  }, [showToast]);

  const logAccessDenied = useCallback(
    async (resource: string, details = '') => {
      showToast('Access denied: Insufficient permissions for this action.');
      if (!firebaseUser) return;
      const entry = await recordAuditEvent({
        orgId: resolvedActiveWorkspace?.orgId,
        workspaceId: resolvedActiveWorkspace?.id,
        actorUid: firebaseUser.uid,
        actorEmail: firebaseUser.email || '',
        actorRole: activeRole || 'user',
        action: 'access_denied',
        targetType: 'route_or_resource',
        targetId: resource,
        outcome: 'denied',
        details: details || `Access denied to ${resource}.`,
      });
      if (entry) setAuditLogs((prev) => [entry, ...prev]);
    },
    [activeRole, firebaseUser, resolvedActiveWorkspace?.id, resolvedActiveWorkspace?.orgId, showToast]
  );

  const requireMutationPermission = useCallback(
    (perm: Permission, target: string): boolean => {
      if (!isAuthenticated) {
        showToast('Authentication required.');
        return false;
      }
      if (!can(perm)) {
        void logAccessDenied(target, `Role "${activeRole || 'none'}" lacks "${perm}".`);
        return false;
      }
      return true;
    },
    [activeRole, can, isAuthenticated, logAccessDenied, showToast]
  );

  const updateUserProfile = useCallback(
    async (patch: Partial<UserProfile>) => {
      if (!isAuthenticated || !firebaseUser) return;
      setUser((prev) => ({ ...prev, ...patch }));
      const allowed: Record<string, unknown> = {};
      if (patch.fullName !== undefined) {
        const v = patch.fullName.trim().slice(0, 120);
        if (v.length >= 1) allowed.fullName = v;
      }
      if (patch.initials !== undefined) {
        const v = patch.initials.trim().slice(0, 4);
        if (v.length >= 1) allowed.initials = v;
      }
      if (patch.role !== undefined) {
        const v = patch.role.trim().slice(0, 60);
        if (v.length >= 1) allowed.role = v;
      }
      if (patch.goals !== undefined) {
        allowed.goals = patch.goals.map((g) => String(g)).slice(0, 10);
      }
      if (patch.platforms !== undefined) {
        allowed.platforms = patch.platforms.map((p) => String(p)).slice(0, 10);
      }
      if (patch.onboardingCompleted !== undefined) {
        allowed.onboardingCompleted = Boolean(patch.onboardingCompleted);
      }
      if (
        patch.activeWorkspaceId !== undefined &&
        /^[a-zA-Z0-9_-]{1,128}$/.test(patch.activeWorkspaceId)
      ) {
        allowed.activeWorkspaceId = patch.activeWorkspaceId;
      }
      if (
        patch.themePreference === 'light' ||
        patch.themePreference === 'dark' ||
        patch.themePreference === 'system'
      ) {
        allowed.themePreference = patch.themePreference;
      }
      await persistUserFields(firebaseUser, allowed);
    },
    [firebaseUser, isAuthenticated, persistUserFields]
  );

  const setThemePreference = useCallback(
    async (pref: ThemePreference) => {
      setThemePreferenceState(pref);
      setUser((prev) => ({ ...prev, themePreference: pref }));
      try {
        localStorage.setItem('socialyx_theme_preference', pref);
      } catch {
        // ignore storage errors
      }
      if (isAuthenticated && firebaseUser) {
        await persistUserFields(firebaseUser, { themePreference: pref });
      }
    },
    [firebaseUser, isAuthenticated, persistUserFields, setThemePreferenceState]
  );

  const resetAppearancePreferences = useCallback(async () => {
    setAccentColorState('socialyx-blue');
    setInterfaceDensityState('standard');
    setMotionPreferenceState('enhanced');
    await setThemePreference('light');
  }, [setAccentColorState, setInterfaceDensityState, setMotionPreferenceState, setThemePreference]);

  const createWorkspace = useCallback(
    async (payload: {
      name: string;
      description: string;
      industry: string;
      timezone: string;
      logoPreview?: string;
    }) => {
      if (!isAuthenticated || !firebaseUser) {
        throw new Error('Authentication required to create a workspace.');
      }
      const wsId = makeId('ws');
      const orgId = `org-${firebaseUser.uid.slice(0, 10)}`;
      const ws: WorkspaceItem = {
        id: wsId,
        orgId,
        ownerId: firebaseUser.uid,
        name: payload.name.slice(0, 120),
        description: payload.description.slice(0, 500),
        industry: payload.industry.slice(0, 80),
        timezone: payload.timezone.slice(0, 80),
        logoPreview: payload.logoPreview,
      };

      await ensureOrganizationExists(orgId, firebaseUser.uid, `${ws.name} Organization`);

      try {
        await setDoc(doc(db, 'workspaces', wsId), {
          id: ws.id,
          orgId,
          ownerId: firebaseUser.uid,
          name: ws.name,
          description: ws.description,
          industry: ws.industry,
          timezone: ws.timezone,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `workspaces/${wsId}`);
      }

      const assignedRole: SystemRole = isSuperAdmin ? 'super_admin' : 'org_admin';
      const membership = await ensureMembershipRecord({
        workspaceId: wsId,
        orgId,
        userId: firebaseUser.uid,
        email: user.email || firebaseUser.email || '',
        fullName: user.fullName || firebaseUser.displayName || 'Workspace Admin',
        initials: user.initials || 'WA',
        role: assignedRole,
        invitedBy: 'Workspace Founder',
      });

      setWorkspaces((prev) => [...prev, ws]);
      setUserMemberships((prev) => [...prev, membership]);
      setWorkspaceMemberships([membership]);
      setUser((prev) => ({ ...prev, activeWorkspaceId: wsId }));
      await persistUserFields(firebaseUser, { activeWorkspaceId: wsId });
      await loadWorkspaceContextData(wsId, isSuperAdmin);

      const entry = await recordAuditEvent({
        orgId,
        workspaceId: wsId,
        actorUid: firebaseUser.uid,
        actorEmail: user.email || firebaseUser.email || '',
        actorRole: assignedRole,
        action: 'workspace_created',
        targetType: 'workspace',
        targetId: wsId,
        outcome: 'allowed',
        details: `Created workspace "${ws.name}" with initial ${assignedRole} membership.`,
      });
      if (entry) setAuditLogs((prev) => [entry, ...prev]);

      return ws;
    },
    [
      firebaseUser,
      isAuthenticated,
      isSuperAdmin,
      loadWorkspaceContextData,
      persistUserFields,
      user.email,
      user.fullName,
      user.initials,
    ]
  );

  const updateWorkspace = useCallback(
    async (id: string, patch: Partial<WorkspaceItem>) => {
      if (!requireMutationPermission('workspace:manage', `workspaces/${id}`)) return;
      setWorkspaces((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
      if (isAuthenticated && firebaseUser) {
        try {
          await updateDoc(doc(db, 'workspaces', id), {
            ...(patch.name !== undefined ? { name: patch.name.slice(0, 120) } : {}),
            ...(patch.description !== undefined ? { description: patch.description.slice(0, 500) } : {}),
            ...(patch.industry !== undefined ? { industry: patch.industry.slice(0, 80) } : {}),
            ...(patch.timezone !== undefined ? { timezone: patch.timezone.slice(0, 80) } : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `workspaces/${id}`);
        }
      }
    },
    [firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const addBrand = useCallback(
    async (payload: Omit<BrandItem, 'id' | 'workspaceId' | 'ownerId' | 'updated'>) => {
      if (!requireMutationPermission('content:write', 'brands')) {
        throw new Error('Insufficient permissions to create brands.');
      }
      const id = makeId('b');
      const wsId = activeWorkspace.id;
      const ownerId = firebaseUser?.uid || user.uid;
      const item: BrandItem = { ...payload, id, workspaceId: wsId, ownerId, updated: 'Updated just now' };
      setBrands((prev) => [item, ...prev]);
      if (isAuthenticated && firebaseUser) {
        try {
          await setDoc(doc(db, 'workspaces', wsId, 'brands', id), {
            id,
            workspaceId: wsId,
            ownerId: firebaseUser.uid,
            name: item.name.slice(0, 120),
            initials: item.initials.slice(0, 4),
            industry: item.industry.slice(0, 80),
            description: item.description.slice(0, 1000),
            audience: item.audience.slice(0, 500),
            voices: item.voices.slice(0, 10),
            language: item.language.slice(0, 20),
            restrictedTerms: item.restrictedTerms.slice(0, 500),
            status: item.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `workspaces/${wsId}/brands/${id}`);
        }
      }
      return item;
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission, user.uid]
  );

  const updateBrand = useCallback(
    async (id: string, patch: Partial<BrandItem>) => {
      if (!requireMutationPermission('content:write', `brands/${id}`)) return;
      setBrands((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch, updated: 'Updated just now' } : b)));
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await updateDoc(doc(db, 'workspaces', wsId, 'brands', id), {
            ...(patch.name !== undefined ? { name: patch.name.slice(0, 120) } : {}),
            ...(patch.initials !== undefined ? { initials: patch.initials.slice(0, 4) } : {}),
            ...(patch.industry !== undefined ? { industry: patch.industry.slice(0, 80) } : {}),
            ...(patch.description !== undefined ? { description: patch.description.slice(0, 1000) } : {}),
            ...(patch.audience !== undefined ? { audience: patch.audience.slice(0, 500) } : {}),
            ...(patch.voices !== undefined ? { voices: patch.voices.slice(0, 10) } : {}),
            ...(patch.language !== undefined ? { language: patch.language.slice(0, 20) } : {}),
            ...(patch.restrictedTerms !== undefined ? { restrictedTerms: patch.restrictedTerms.slice(0, 500) } : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `workspaces/${wsId}/brands/${id}`);
        }
      }
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const toggleBrandStatus = useCallback(
    async (id: string) => {
      if (!requireMutationPermission('content:write', `brands/${id}`)) return;
      const target = brands.find((b) => b.id === id);
      if (!target) return;
      const nextStatus: BrandItem['status'] = target.status === 'Active' ? 'Archived' : 'Active';
      setBrands((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: nextStatus, updated: 'Updated just now' } : b))
      );
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await updateDoc(doc(db, 'workspaces', wsId, 'brands', id), {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `workspaces/${wsId}/brands/${id}`);
        }
      }
    },
    [activeWorkspace.id, brands, firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const toggleSaveTrend = useCallback(
    (id: string) => {
      if (!requireMutationPermission('content:read', `trends/${id}`)) return;
      setTrends((prev) => prev.map((t) => (t.id === id ? { ...t, saved: !t.saved } : t)));
    },
    [requireMutationPermission]
  );

  const addIdea = useCallback(
    async (payload: Omit<ContentIdea, 'id' | 'workspaceId' | 'ownerId' | 'createdAt' | 'updatedAt' | 'activity'>) => {
      if (!requireMutationPermission('content:write', 'ideas')) {
        throw new Error('Insufficient permissions to create content ideas.');
      }
      const id = makeId('idea');
      const wsId = activeWorkspace.id;
      const ownerId = firebaseUser?.uid || user.uid;
      const item: ContentIdea = {
        ...payload,
        id,
        workspaceId: wsId,
        ownerId,
        createdAt: 'Just now',
        updatedAt: 'Just now',
        activity: [{ text: `Idea created (${payload.source || 'Manual'})`, time: 'Just now' }],
      };
      setIdeas((prev) => [item, ...prev]);
      if (isAuthenticated && firebaseUser) {
        try {
          await setDoc(doc(db, 'workspaces', wsId, 'ideas', id), {
            id,
            workspaceId: wsId,
            ownerId: firebaseUser.uid,
            title: item.title.slice(0, 150),
            description: item.description.slice(0, 1500),
            angle: item.angle.slice(0, 500),
            brand: item.brand.slice(0, 120),
            category: item.category.slice(0, 80),
            priority: item.priority,
            status: item.status,
            platform: item.platform.slice(0, 40),
            format: item.format.slice(0, 60),
            source: item.source.slice(0, 60),
            relatedTrend: item.relatedTrend.slice(0, 200),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `workspaces/${wsId}/ideas/${id}`);
        }
      }
      return item;
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission, user.uid]
  );

  const updateIdea = useCallback(
    async (id: string, patch: Partial<ContentIdea>) => {
      if (!requireMutationPermission('content:write', `ideas/${id}`)) return;
      setIdeas((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch, updatedAt: 'Just now' } : i)));
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await updateDoc(doc(db, 'workspaces', wsId, 'ideas', id), {
            ...(patch.title !== undefined ? { title: patch.title.slice(0, 150) } : {}),
            ...(patch.description !== undefined ? { description: patch.description.slice(0, 1500) } : {}),
            ...(patch.angle !== undefined ? { angle: patch.angle.slice(0, 500) } : {}),
            ...(patch.brand !== undefined ? { brand: patch.brand.slice(0, 120) } : {}),
            ...(patch.category !== undefined ? { category: patch.category.slice(0, 80) } : {}),
            ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
            ...(patch.status !== undefined ? { status: patch.status } : {}),
            ...(patch.platform !== undefined ? { platform: patch.platform.slice(0, 40) } : {}),
            ...(patch.format !== undefined ? { format: patch.format.slice(0, 60) } : {}),
            ...(patch.relatedTrend !== undefined ? { relatedTrend: patch.relatedTrend.slice(0, 200) } : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `workspaces/${wsId}/ideas/${id}`);
        }
      }
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const saveDraft = useCallback(
    async (draft: ContentDraft) => {
      if (!requireMutationPermission('content:write', `drafts/${draft.id}`)) return;
      setDrafts((prev) => {
        const exists = prev.some((d) => d.id === draft.id);
        return exists
          ? prev.map((d) => (d.id === draft.id ? { ...draft, updated: 'Just now' } : d))
          : [{ ...draft, updated: 'Just now' }, ...prev];
      });
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await updateDoc(doc(db, 'workspaces', wsId, 'drafts', draft.id), {
            title: draft.title.slice(0, 200),
            brand: draft.brand.slice(0, 120),
            platform: draft.platform.slice(0, 40),
            format: draft.format.slice(0, 60),
            status: draft.status,
            hook: draft.hook.slice(0, 1000),
            body: draft.body.slice(0, 8000),
            cta: draft.cta.slice(0, 1000),
            hashtags: draft.hashtags.slice(0, 1000),
            mediaName: draft.mediaName.slice(0, 200),
            mediaMeta: draft.mediaMeta.slice(0, 200),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `workspaces/${wsId}/drafts/${draft.id}`);
        }
      }
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const createDraft = useCallback(
    async (payload: Omit<ContentDraft, 'id' | 'workspaceId' | 'ownerId' | 'updated'>) => {
      if (!requireMutationPermission('content:write', 'drafts')) {
        throw new Error('Insufficient permissions to create drafts.');
      }
      const id = makeId('draft');
      const wsId = activeWorkspace.id;
      const ownerId = firebaseUser?.uid || user.uid;
      const item: ContentDraft = { ...payload, id, workspaceId: wsId, ownerId, updated: 'Just now' };
      setDrafts((prev) => [item, ...prev]);
      setActiveDraftId(id);
      if (isAuthenticated && firebaseUser) {
        try {
          await setDoc(doc(db, 'workspaces', wsId, 'drafts', id), {
            id,
            workspaceId: wsId,
            ownerId: firebaseUser.uid,
            title: item.title.slice(0, 200),
            brand: item.brand.slice(0, 120),
            platform: item.platform.slice(0, 40),
            format: item.format.slice(0, 60),
            status: item.status,
            hook: item.hook.slice(0, 1000),
            body: item.body.slice(0, 8000),
            cta: item.cta.slice(0, 1000),
            hashtags: item.hashtags.slice(0, 1000),
            mediaName: item.mediaName.slice(0, 200),
            mediaMeta: item.mediaMeta.slice(0, 200),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `workspaces/${wsId}/drafts/${id}`);
        }
      }
      return item;
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission, user.uid]
  );

  const addMediaAsset = useCallback(
    async (payload: Omit<MediaAsset, 'id' | 'workspaceId' | 'ownerId'>) => {
      if (!requireMutationPermission('content:write', 'media')) {
        throw new Error('Insufficient permissions to upload media.');
      }
      const id = makeId('med');
      const wsId = activeWorkspace.id;
      const ownerId = firebaseUser?.uid || user.uid;
      const item: MediaAsset = { ...payload, id, workspaceId: wsId, ownerId };
      setMediaAssets((prev) => [item, ...prev]);
      if (isAuthenticated && firebaseUser) {
        try {
          await setDoc(doc(db, 'workspaces', wsId, 'media', id), {
            id,
            workspaceId: wsId,
            ownerId: firebaseUser.uid,
            filename: item.filename.slice(0, 180),
            type: item.type,
            format: item.format.slice(0, 16),
            dimensions: item.dimensions.slice(0, 40),
            sizeMB: item.sizeMB,
            brand: item.brand.slice(0, 120),
            tags: item.tags.slice(0, 15),
            alt: item.alt.slice(0, 500),
            artwork: item.artwork,
            accent: item.accent,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `workspaces/${wsId}/media/${id}`);
        }
      }
      return item;
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission, user.uid]
  );

  const updateMediaAsset = useCallback(
    async (id: string, patch: Partial<MediaAsset>) => {
      if (!requireMutationPermission('content:write', `media/${id}`)) return;
      setMediaAssets((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await updateDoc(doc(db, 'workspaces', wsId, 'media', id), {
            ...(patch.filename !== undefined ? { filename: patch.filename.slice(0, 180) } : {}),
            ...(patch.brand !== undefined ? { brand: patch.brand.slice(0, 120) } : {}),
            ...(patch.tags !== undefined ? { tags: patch.tags.slice(0, 15) } : {}),
            ...(patch.alt !== undefined ? { alt: patch.alt.slice(0, 500) } : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `workspaces/${wsId}/media/${id}`);
        }
      }
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const deleteMediaAssets = useCallback(
    async (ids: string[]) => {
      if (!requireMutationPermission('content:write', 'media/delete')) return;
      setMediaAssets((prev) => prev.filter((m) => !ids.includes(m.id)));
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await Promise.all(ids.map((id) => deleteDoc(doc(db, 'workspaces', wsId, 'media', id))));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `workspaces/${wsId}/media`);
        }
      }
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const addCalendarPost = useCallback(
    async (payload: Omit<CalendarPost, 'id' | 'workspaceId' | 'ownerId'>) => {
      if (!requireMutationPermission('content:write', 'calendarPosts')) {
        throw new Error('Insufficient permissions to schedule content.');
      }
      const id = makeId('cal');
      const wsId = activeWorkspace.id;
      const ownerId = firebaseUser?.uid || user.uid;
      const item: CalendarPost = { ...payload, id, workspaceId: wsId, ownerId };
      setCalendarPosts((prev) => [...prev, item]);
      if (isAuthenticated && firebaseUser) {
        try {
          await setDoc(doc(db, 'workspaces', wsId, 'calendarPosts', id), {
            id,
            workspaceId: wsId,
            ownerId: firebaseUser.uid,
            date: item.date,
            time: item.time,
            timeLabel: item.timeLabel,
            title: item.title.slice(0, 200),
            platform: item.platform,
            brand: item.brand.slice(0, 120),
            type: item.type.slice(0, 60),
            status: item.status,
            version: item.version.slice(0, 40),
            thumb: item.thumb,
            copy: item.copy.slice(0, 2000),
            timezone: (item.timezone || 'America/New_York').slice(0, 80),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `workspaces/${wsId}/calendarPosts/${id}`);
        }
      }
      return item;
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission, user.uid]
  );

  const updateCalendarPost = useCallback(
    async (id: string, patch: Partial<CalendarPost>) => {
      if (!requireMutationPermission('content:write', `calendarPosts/${id}`)) return;
      setCalendarPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await updateDoc(doc(db, 'workspaces', wsId, 'calendarPosts', id), {
            ...(patch.date !== undefined ? { date: patch.date } : {}),
            ...(patch.time !== undefined ? { time: patch.time } : {}),
            ...(patch.timeLabel !== undefined ? { timeLabel: patch.timeLabel } : {}),
            ...(patch.platform !== undefined ? { platform: patch.platform } : {}),
            ...(patch.brand !== undefined ? { brand: patch.brand.slice(0, 120) } : {}),
            ...(patch.status !== undefined ? { status: patch.status } : {}),
            ...(patch.timezone !== undefined ? { timezone: patch.timezone.slice(0, 80) } : {}),
            ...(patch.copy !== undefined ? { copy: patch.copy.slice(0, 2000) } : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `workspaces/${wsId}/calendarPosts/${id}`);
        }
      }
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const deleteCalendarPost = useCallback(
    async (id: string) => {
      if (!requireMutationPermission('content:write', `calendarPosts/${id}`)) return;
      setCalendarPosts((prev) => prev.filter((p) => p.id !== id));
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await deleteDoc(doc(db, 'workspaces', wsId, 'calendarPosts', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `workspaces/${wsId}/calendarPosts/${id}`);
        }
      }
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const addSocialAccount = useCallback(
    async (payload: Omit<SocialAccount, 'id' | 'workspaceId' | 'ownerId'>) => {
      if (!requireMutationPermission('social:manage', 'socialAccounts')) {
        throw new Error('Insufficient permissions to connect social accounts.');
      }
      const id = makeId('acc');
      const wsId = activeWorkspace.id;
      const ownerId = firebaseUser?.uid || user.uid;
      const item: SocialAccount = { ...payload, id, workspaceId: wsId, ownerId };
      setSocialAccounts((prev) => [item, ...prev]);
      setAccountActivity((prev) => [
        {
          id: makeId('act'),
          icon: 'check_circle',
          tone: 'text-success bg-success-soft',
          account: `${item.name} (${item.platform})`,
          desc: 'OAuth 2.0 connection authorized and verified.',
          time: 'Just now',
          status: 'Active',
        },
        ...prev,
      ]);
      if (isAuthenticated && firebaseUser) {
        try {
          await setDoc(doc(db, 'workspaces', wsId, 'socialAccounts', id), {
            id,
            workspaceId: wsId,
            ownerId: firebaseUser.uid,
            platform: item.platform,
            name: item.name.slice(0, 120),
            handle: item.handle.slice(0, 120),
            initials: item.initials.slice(0, 4),
            accountType: item.accountType.slice(0, 80),
            platformId: item.platformId.slice(0, 120),
            status: item.status,
            eligibility: item.eligibility,
            connectedBy: item.connectedBy.slice(0, 120),
            connectedDate: item.connectedDate,
            lastSync: item.lastSync,
            permissionsSummary: item.permissionsSummary.slice(0, 240),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `workspaces/${wsId}/socialAccounts/${id}`);
        }
      }
      return item;
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission, user.uid]
  );

  const updateSocialAccount = useCallback(
    async (id: string, patch: Partial<SocialAccount>) => {
      if (!requireMutationPermission('social:manage', `socialAccounts/${id}`)) return;
      setSocialAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await updateDoc(doc(db, 'workspaces', wsId, 'socialAccounts', id), {
            ...(patch.status !== undefined ? { status: patch.status } : {}),
            ...(patch.eligibility !== undefined ? { eligibility: patch.eligibility } : {}),
            ...(patch.lastSync !== undefined ? { lastSync: patch.lastSync } : {}),
            ...(patch.permissionsSummary !== undefined
              ? { permissionsSummary: patch.permissionsSummary.slice(0, 240) }
              : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `workspaces/${wsId}/socialAccounts/${id}`);
        }
      }
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission]
  );

  const deleteSocialAccount = useCallback(
    async (id: string) => {
      if (!requireMutationPermission('social:manage', `socialAccounts/${id}`)) return;
      const target = socialAccounts.find((a) => a.id === id);
      setSocialAccounts((prev) => prev.filter((a) => a.id !== id));
      if (target) {
        setAccountActivity((prev) => [
          {
            id: makeId('act'),
            icon: 'link_off',
            tone: 'text-error bg-error-soft',
            account: `${target.name} (${target.platform})`,
            desc: `Account disconnected from workspace by ${user.fullName}.`,
            time: 'Just now',
            status: 'Disconnected',
          },
          ...prev,
        ]);
      }
      if (isAuthenticated && firebaseUser) {
        const wsId = activeWorkspace.id;
        try {
          await deleteDoc(doc(db, 'workspaces', wsId, 'socialAccounts', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `workspaces/${wsId}/socialAccounts/${id}`);
        }
      }
    },
    [activeWorkspace.id, firebaseUser, isAuthenticated, requireMutationPermission, socialAccounts, user.fullName]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // RBAC Team, Invitations & Audit Operations
  const sendWorkspaceInvitation = useCallback(
    async (email: string, role: WorkspaceInvitation['role']): Promise<WorkspaceInvitation> => {
      if (!requireMutationPermission('team:manage', 'invitations') || !firebaseUser || !resolvedActiveWorkspace) {
        throw new Error('Insufficient permissions to send invitations.');
      }
      if (!canAssignRole(activeRole, role)) {
        void logAccessDenied('invitations', `Role ${activeRole} cannot assign ${role}.`);
        throw new Error(`Your role cannot invite users as ${role}.`);
      }

      const inv = await createWorkspaceInvitation({
        workspace: resolvedActiveWorkspace,
        actorUid: firebaseUser.uid,
        actorName: user.fullName || firebaseUser.email || 'Admin',
        email,
        role,
      });
      setWorkspaceInvitations((prev) => [inv, ...prev]);
      const entry = await recordAuditEvent({
        orgId: resolvedActiveWorkspace.orgId,
        workspaceId: resolvedActiveWorkspace.id,
        actorUid: firebaseUser.uid,
        actorEmail: user.email,
        actorRole: activeRole || 'manager',
        action: 'invitation_sent',
        targetType: 'invitation',
        targetId: inv.id,
        outcome: 'allowed',
        details: `Invited ${inv.email} with role ${inv.role}.`,
      });
      if (entry) setAuditLogs((prev) => [entry, ...prev]);
      return inv;
    },
    [activeRole, firebaseUser, logAccessDenied, requireMutationPermission, resolvedActiveWorkspace, user.email, user.fullName]
  );

  const acceptInvitation = useCallback(
    async (invitation: WorkspaceInvitation) => {
      if (!isAuthenticated || !firebaseUser) return;
      const membership = await acceptWorkspaceInvitation({
        invitation,
        fbUser: firebaseUser,
        fullName: user.fullName || firebaseUser.displayName || invitation.email.split('@')[0],
        initials: user.initials || 'SM',
      });
      setPendingInvitations((prev) => prev.filter((i) => i.id !== invitation.id));
      setUserMemberships((prev) => [...prev.filter((m) => m.id !== membership.id), membership]);

      const fetched = await fetchWorkspacesForIds([invitation.workspaceId], firebaseUser.uid, isSuperAdmin);
      const joinedWs = fetched.find((w) => w.id === invitation.workspaceId);
      if (joinedWs) {
        setWorkspaces((prev) =>
          prev.some((w) => w.id === joinedWs.id) ? prev : [...prev, joinedWs]
        );
      }
      setUser((prev) => ({ ...prev, activeWorkspaceId: invitation.workspaceId }));
      await persistUserFields(firebaseUser, { activeWorkspaceId: invitation.workspaceId });
      await loadWorkspaceContextData(invitation.workspaceId, isSuperAdmin);

      const entry = await recordAuditEvent({
        orgId: invitation.orgId,
        workspaceId: invitation.workspaceId,
        actorUid: firebaseUser.uid,
        actorEmail: user.email,
        actorRole: membership.role,
        action: 'invitation_accepted',
        targetType: 'membership',
        targetId: membership.id,
        outcome: 'allowed',
        details: `Accepted invitation to ${invitation.workspaceName} as ${membership.role}.`,
      });
      if (entry) setAuditLogs((prev) => [entry, ...prev]);
      showToast(`Joined ${invitation.workspaceName}`);
    },
    [
      firebaseUser,
      isAuthenticated,
      isSuperAdmin,
      loadWorkspaceContextData,
      persistUserFields,
      showToast,
      user.email,
      user.fullName,
      user.initials,
    ]
  );

  const declineInvitation = useCallback(
    async (invitation: WorkspaceInvitation) => {
      if (!isAuthenticated || !firebaseUser) return;
      await declineWorkspaceInvitation(invitation.id);
      setPendingInvitations((prev) => prev.filter((i) => i.id !== invitation.id));
      await recordAuditEvent({
        orgId: invitation.orgId,
        workspaceId: invitation.workspaceId,
        actorUid: firebaseUser.uid,
        actorEmail: user.email,
        actorRole: 'user',
        action: 'invitation_declined',
        targetType: 'invitation',
        targetId: invitation.id,
        outcome: 'allowed',
        details: `Declined invitation to ${invitation.workspaceName}.`,
      });
      showToast('Invitation declined');
    },
    [firebaseUser, isAuthenticated, showToast, user.email]
  );

  const revokeInvitation = useCallback(
    async (invitationId: string) => {
      if (!requireMutationPermission('team:manage', `invitations/${invitationId}`) || !firebaseUser) return;
      await revokeWorkspaceInvitation(invitationId);
      setWorkspaceInvitations((prev) => prev.filter((i) => i.id !== invitationId));
      const entry = await recordAuditEvent({
        orgId: resolvedActiveWorkspace?.orgId,
        workspaceId: resolvedActiveWorkspace?.id,
        actorUid: firebaseUser.uid,
        actorEmail: user.email,
        actorRole: activeRole || 'manager',
        action: 'invitation_revoked',
        targetType: 'invitation',
        targetId: invitationId,
        outcome: 'allowed',
        details: `Revoked pending invitation ${invitationId}.`,
      });
      if (entry) setAuditLogs((prev) => [entry, ...prev]);
    },
    [activeRole, firebaseUser, requireMutationPermission, resolvedActiveWorkspace?.id, resolvedActiveWorkspace?.orgId, user.email]
  );

  const changeMemberRole = useCallback(
    async (membership: WorkspaceMembership, newRole: SystemRole) => {
      if (!requireMutationPermission('team:manage', `memberships/${membership.id}`) || !firebaseUser) return;
      if (!canModifyMember(activeRole, membership.role) || !canAssignRole(activeRole, newRole)) {
        await logAccessDenied(`memberships/${membership.id}`, 'Cannot escalate or modify higher-privileged member.');
        return;
      }
      await updateWorkspaceMemberRole(membership.id, newRole);
      setWorkspaceMemberships((prev) =>
        prev.map((m) => (m.id === membership.id ? { ...m, role: newRole } : m))
      );
      const entry = await recordAuditEvent({
        orgId: membership.orgId,
        workspaceId: membership.workspaceId,
        actorUid: firebaseUser.uid,
        actorEmail: user.email,
        actorRole: activeRole || 'manager',
        action: 'role_changed',
        targetType: 'membership',
        targetId: membership.id,
        outcome: 'allowed',
        details: `Changed ${membership.fullName} (${membership.email}) role from ${membership.role} to ${newRole}.`,
      });
      if (entry) setAuditLogs((prev) => [entry, ...prev]);
    },
    [activeRole, firebaseUser, logAccessDenied, requireMutationPermission, user.email]
  );

  const toggleMemberSuspension = useCallback(
    async (membership: WorkspaceMembership) => {
      if (!requireMutationPermission('team:manage', `memberships/${membership.id}`) || !firebaseUser) return;
      if (!canModifyMember(activeRole, membership.role) || membership.userId === firebaseUser.uid) {
        await logAccessDenied(`memberships/${membership.id}`, 'Cannot suspend self or higher-privileged member.');
        return;
      }
      const nextStatus = membership.status === 'active' ? 'suspended' : 'active';
      await updateWorkspaceMemberStatus(membership.id, nextStatus);
      setWorkspaceMemberships((prev) =>
        prev.map((m) => (m.id === membership.id ? { ...m, status: nextStatus } : m))
      );
      const entry = await recordAuditEvent({
        orgId: membership.orgId,
        workspaceId: membership.workspaceId,
        actorUid: firebaseUser.uid,
        actorEmail: user.email,
        actorRole: activeRole || 'manager',
        action: nextStatus === 'suspended' ? 'member_suspended' : 'member_reactivated',
        targetType: 'membership',
        targetId: membership.id,
        outcome: 'allowed',
        details: `${nextStatus === 'suspended' ? 'Suspended' : 'Reactivated'} ${membership.email}.`,
      });
      if (entry) setAuditLogs((prev) => [entry, ...prev]);
    },
    [activeRole, firebaseUser, logAccessDenied, requireMutationPermission, user.email]
  );

  const removeMember = useCallback(
    async (membership: WorkspaceMembership) => {
      if (!requireMutationPermission('team:manage', `memberships/${membership.id}`) || !firebaseUser) return;
      if (!canModifyMember(activeRole, membership.role) || membership.userId === firebaseUser.uid) {
        await logAccessDenied(`memberships/${membership.id}`, 'Cannot remove self or higher-privileged member.');
        return;
      }
      await deleteWorkspaceMembership(membership.id);
      setWorkspaceMemberships((prev) => prev.filter((m) => m.id !== membership.id));
      const entry = await recordAuditEvent({
        orgId: membership.orgId,
        workspaceId: membership.workspaceId,
        actorUid: firebaseUser.uid,
        actorEmail: user.email,
        actorRole: activeRole || 'manager',
        action: 'member_removed',
        targetType: 'membership',
        targetId: membership.id,
        outcome: 'allowed',
        details: `Removed ${membership.email} from workspace.`,
      });
      if (entry) setAuditLogs((prev) => [entry, ...prev]);
    },
    [activeRole, firebaseUser, logAccessDenied, requireMutationPermission, user.email]
  );

  const teamMembers: TeamMember[] = useMemo(
    () =>
      workspaceMemberships.map((m) => ({
        id: m.id,
        name: m.fullName,
        email: m.email,
        initials: m.initials,
        role:
          m.role === 'super_admin' || m.role === 'org_admin'
            ? 'Owner'
            : m.role === 'manager'
            ? 'Admin'
            : m.role === 'member'
            ? 'Editor'
            : 'Reviewer',
        status: m.status === 'active' ? 'Active' : 'Invited',
        joined: m.joinedAt || 'Active',
      })),
    [workspaceMemberships]
  );

  const inviteTeamMember = useCallback(
    (email: string, role: TeamMember['role']) => {
      const mappedRole: WorkspaceInvitation['role'] =
        role === 'Owner'
          ? 'org_admin'
          : role === 'Admin'
          ? 'manager'
          : role === 'Editor'
          ? 'member'
          : 'viewer';
      void sendWorkspaceInvitation(email, mappedRole).catch((err) => {
        showToast(err instanceof Error ? err.message : 'Unable to send invitation.');
      });
    },
    [sendWorkspaceInvitation, showToast]
  );

  return (
    <AppStateContext.Provider
      value={{
        route,
        routeParams,
        unknownPath,
        navigate,
        authReady,
        authzReady,
        isAuthenticated,
        needsEmailVerification,
        isSuperAdmin,
        hasWorkspace,
        activeRole,
        can,
        sessionExpiredReason,
        clearSessionExpiredReason: () => setSessionExpiredReason(null),
        firebaseUser,
        user,
        workspaces,
        activeWorkspace,
        userMemberships,
        workspaceMemberships,
        workspaceInvitations,
        pendingInvitations,
        auditLogs,
        setActiveWorkspaceId,
        createWorkspace,
        updateWorkspace,
        updateUserProfile,
        themePreference,
        resolvedTheme,
        setThemePreference,
        accentColor,
        setAccentColor,
        interfaceDensity,
        setInterfaceDensity,
        motionPreference,
        setMotionPreference,
        osPrefersReducedMotion,
        resetAppearancePreferences,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        signOut,
        brands,
        addBrand,
        updateBrand,
        toggleBrandStatus,
        trends,
        toggleSaveTrend,
        ideas,
        addIdea,
        updateIdea,
        drafts,
        activeDraftId,
        setActiveDraftId,
        saveDraft,
        createDraft,
        mediaAssets,
        addMediaAsset,
        updateMediaAsset,
        deleteMediaAssets,
        calendarPosts,
        addCalendarPost,
        updateCalendarPost,
        deleteCalendarPost,
        socialAccounts,
        addSocialAccount,
        updateSocialAccount,
        deleteSocialAccount,
        accountActivity,
        notifications,
        markAllNotificationsRead,
        teamMembers,
        inviteTeamMember,
        sendWorkspaceInvitation,
        acceptInvitation,
        declineInvitation,
        revokeInvitation,
        changeMemberRole,
        toggleMemberSuspension,
        removeMember,
        logAccessDenied,
        toastMessage,
        showToast,
      }}
    >
      <MotionConfig reducedMotion={motionPreference === 'reduced' ? 'always' : 'user'}>
        {children}
        <ToastBanner message={toastMessage} />
      </MotionConfig>
    </AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
