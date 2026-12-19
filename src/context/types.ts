import type { User } from 'firebase/auth';
import type {
  AccentColorId,
  ActivityLogItem,
  AppRoute,
  AuditLogEntry,
  BrandItem,
  CalendarPost,
  ContentDraft,
  ContentIdea,
  InterfaceDensity,
  MediaAsset,
  MotionPreference,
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

export interface AppStateContextValue {
  route: AppRoute;
  routeParams: Record<string, string>;
  unknownPath: boolean;
  navigate: (to: string) => void;
  authReady: boolean;
  authzReady: boolean;
  isAuthenticated: boolean;
  needsEmailVerification: boolean;
  isSuperAdmin: boolean;
  hasWorkspace: boolean;
  activeRole: SystemRole | null;
  can: (permission: Permission) => boolean;
  sessionExpiredReason: SessionExpiredReason;
  clearSessionExpiredReason: () => void;
  firebaseUser: User | null;
  user: UserProfile;
  workspaces: WorkspaceItem[];
  activeWorkspace: WorkspaceItem;
  userMemberships: WorkspaceMembership[];
  workspaceMemberships: WorkspaceMembership[];
  workspaceInvitations: WorkspaceInvitation[];
  pendingInvitations: WorkspaceInvitation[];
  auditLogs: AuditLogEntry[];
  setActiveWorkspaceId: (id: string) => Promise<boolean>;
  createWorkspace: (payload: {
    name: string;
    description: string;
    industry: string;
    timezone: string;
    logoPreview?: string;
  }) => Promise<WorkspaceItem>;
  updateWorkspace: (id: string, patch: Partial<WorkspaceItem>) => Promise<void>;
  updateUserProfile: (patch: Partial<UserProfile>) => Promise<void>;
  themePreference: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  setThemePreference: (pref: ThemePreference) => Promise<void>;
  accentColor: AccentColorId;
  setAccentColor: (accent: AccentColorId) => void;
  interfaceDensity: InterfaceDensity;
  setInterfaceDensity: (density: InterfaceDensity) => void;
  motionPreference: MotionPreference;
  setMotionPreference: (pref: MotionPreference) => void;
  osPrefersReducedMotion: boolean;
  resetAppearancePreferences: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{ verified: boolean }>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  signOut: (reason?: SessionExpiredReason) => Promise<void>;
  brands: BrandItem[];
  addBrand: (payload: Omit<BrandItem, 'id' | 'workspaceId' | 'ownerId' | 'updated'>) => Promise<BrandItem>;
  updateBrand: (id: string, patch: Partial<BrandItem>) => Promise<void>;
  toggleBrandStatus: (id: string) => Promise<void>;
  trends: TrendItem[];
  toggleSaveTrend: (id: string) => void;
  ideas: ContentIdea[];
  addIdea: (
    payload: Omit<ContentIdea, 'id' | 'workspaceId' | 'ownerId' | 'createdAt' | 'updatedAt' | 'activity'>
  ) => Promise<ContentIdea>;
  updateIdea: (id: string, patch: Partial<ContentIdea>) => Promise<void>;
  drafts: ContentDraft[];
  activeDraftId: string;
  setActiveDraftId: (id: string) => void;
  saveDraft: (draft: ContentDraft) => Promise<void>;
  createDraft: (
    payload: Omit<ContentDraft, 'id' | 'workspaceId' | 'ownerId' | 'updated'>
  ) => Promise<ContentDraft>;
  mediaAssets: MediaAsset[];
  addMediaAsset: (payload: Omit<MediaAsset, 'id' | 'workspaceId' | 'ownerId'>) => Promise<MediaAsset>;
  updateMediaAsset: (id: string, patch: Partial<MediaAsset>) => Promise<void>;
  deleteMediaAssets: (ids: string[]) => Promise<void>;
  calendarPosts: CalendarPost[];
  addCalendarPost: (payload: Omit<CalendarPost, 'id' | 'workspaceId' | 'ownerId'>) => Promise<CalendarPost>;
  updateCalendarPost: (id: string, patch: Partial<CalendarPost>) => Promise<void>;
  deleteCalendarPost: (id: string) => Promise<void>;
  socialAccounts: SocialAccount[];
  addSocialAccount: (payload: Omit<SocialAccount, 'id' | 'workspaceId' | 'ownerId'>) => Promise<SocialAccount>;
  updateSocialAccount: (id: string, patch: Partial<SocialAccount>) => Promise<void>;
  deleteSocialAccount: (id: string) => Promise<void>;
  accountActivity: ActivityLogItem[];
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  teamMembers: TeamMember[];
  inviteTeamMember: (email: string, role: TeamMember['role']) => void;
  sendWorkspaceInvitation: (email: string, role: WorkspaceInvitation['role']) => Promise<WorkspaceInvitation>;
  acceptInvitation: (invitation: WorkspaceInvitation) => Promise<void>;
  declineInvitation: (invitation: WorkspaceInvitation) => Promise<void>;
  revokeInvitation: (invitationId: string) => Promise<void>;
  changeMemberRole: (membership: WorkspaceMembership, newRole: SystemRole) => Promise<void>;
  toggleMemberSuspension: (membership: WorkspaceMembership) => Promise<void>;
  removeMember: (membership: WorkspaceMembership) => Promise<void>;
  logAccessDenied: (resource: string, details?: string) => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}
