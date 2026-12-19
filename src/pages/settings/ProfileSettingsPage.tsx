import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { MotionButton, MotionModal } from '../../components/motion/MotionPrimitives';
import { useAppState } from '../../context/AppStateContext';
import { ROLE_LABELS } from '../../lib/rbac';

type ProfileSectionId =
  | 'personal'
  | 'credentials'
  | 'security'
  | 'notifications'
  | 'appearance'
  | 'account';

interface SessionItem {
  id: string;
  device: string;
  icon: string;
  location: string;
  ip: string;
  lastActive: string;
  status: 'Current' | 'Active';
}

type FrequencyOption = 'immediate' | 'daily' | 'disabled';

interface NotificationPrefItem {
  id: string;
  title: string;
  description: string;
  inApp: boolean;
  email: boolean;
  frequency: FrequencyOption;
}

interface AppearancePrefs {
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  reduceMotion: boolean;
  enhancedContrast: boolean;
}

const INITIAL_SESSIONS: SessionItem[] = [
  {
    id: 'current',
    device: 'Chrome 131 · macOS',
    icon: 'laptop_mac',
    location: 'San Francisco, US',
    ip: '192.0.2.41',
    lastActive: 'Active now',
    status: 'Current',
  },
  {
    id: 'ios-18',
    device: 'Safari · iOS 18',
    icon: 'smartphone',
    location: 'San Francisco, US',
    ip: '192.0.2.88',
    lastActive: '2 hours ago',
    status: 'Active',
  },
  {
    id: 'win-ff',
    device: 'Firefox 133 · Windows',
    icon: 'desktop_windows',
    location: 'Oakland, US',
    ip: '198.51.100.17',
    lastActive: 'Yesterday, 6:14 PM',
    status: 'Active',
  },
];

const DEFAULT_NOTIFICATION_PREFS: NotificationPrefItem[] = [
  {
    id: 'publishing',
    title: 'Publishing Updates',
    description: 'Publishing success and failure notifications.',
    inApp: true,
    email: true,
    frequency: 'immediate',
  },
  {
    id: 'social',
    title: 'Social Account Alerts',
    description: 'Connection expiration and permission issues.',
    inApp: true,
    email: true,
    frequency: 'immediate',
  },
  {
    id: 'ai',
    title: 'Content & AI Tasks',
    description: 'Content generation and trend research updates.',
    inApp: true,
    email: false,
    frequency: 'daily',
  },
  {
    id: 'team',
    title: 'Team Activity',
    description: 'Relevant invitations and membership changes.',
    inApp: true,
    email: true,
    frequency: 'immediate',
  },
];

const DEFAULT_APPEARANCE: AppearancePrefs = {
  theme: 'light',
  language: 'en-US',
  timezone: 'America/Los_Angeles',
  dateFormat: 'MM/DD/YYYY',
  timeFormat: '12h',
  reduceMotion: false,
  enhancedContrast: false,
};

const NAV_ITEMS: Array<{ id: ProfileSectionId; label: string; icon: string; targetId: string }> = [
  { id: 'personal', label: 'Personal Information', icon: 'person', targetId: 'section-personal' },
  { id: 'credentials', label: 'Email & Password', icon: 'lock', targetId: 'section-credentials' },
  { id: 'security', label: 'Security & Sessions', icon: 'shield', targetId: 'section-security' },
  {
    id: 'notifications',
    label: 'Notification Preferences',
    icon: 'notifications_active',
    targetId: 'section-notifications',
  },
  { id: 'appearance', label: 'Appearance & Preferences', icon: 'tune', targetId: 'section-appearance' },
  { id: 'account', label: 'Account Management', icon: 'manage_accounts', targetId: 'section-account' },
];

function deriveInitials(name: string, fallback: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  const single = name.trim().slice(0, 2).toUpperCase();
  return single || fallback || 'AL';
}

export function ProfileSettingsPage() {
  const {
    user,
    firebaseUser,
    signInWithGoogle,
    updateUserProfile,
    signOut,
    activeWorkspace,
    hasWorkspace,
    activeRole,
    showToast,
    themePreference,
    setThemePreference,
    motionPreference,
    setMotionPreference,
  } = useAppState();

  const [activeNav, setActiveNav] = useState<ProfileSectionId>('personal');
  const [hasUnsaved, setHasUnsaved] = useState(false);

  // Section 1: Personal Info state
  const [fullName, setFullName] = useState(user.fullName);
  const [displayName, setDisplayName] = useState(
    user.fullName.trim().split(/\s+/)[0] || 'Alex'
  );
  const [savedDisplayName, setSavedDisplayName] = useState(
    user.fullName.trim().split(/\s+/)[0] || 'Alex'
  );
  const [jobTitle, setJobTitle] = useState(user.role || 'Marketing Manager');
  const [company, setCompany] = useState('Acme Marketing Agency');
  const [savedCompany, setSavedCompany] = useState('Acme Marketing Agency');
  const [fullNameError, setFullNameError] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Section 2: Credentials state
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [passwordUpdatedLabel, setPasswordUpdatedLabel] = useState(
    'Last changed Oct 14, 2026 · Minimum 12 characters required'
  );

  // Section 3: Security & Sessions state
  const [sessions, setSessions] = useState<SessionItem[]>(INITIAL_SESSIONS);

  // Section 4: Notification Preferences state
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefItem[]>(
    DEFAULT_NOTIFICATION_PREFS
  );

  // Section 5: Appearance & Preferences state
  const [appearance, setAppearance] = useState<AppearancePrefs>({
    ...DEFAULT_APPEARANCE,
    theme: themePreference,
    reduceMotion: motionPreference === 'reduced',
  });
  const [savedAppearance, setSavedAppearance] = useState<AppearancePrefs>({
    ...DEFAULT_APPEARANCE,
    theme: themePreference,
    reduceMotion: motionPreference === 'reduced',
  });

  useEffect(() => {
    setAppearance((prev) => ({
      ...prev,
      theme: themePreference,
      reduceMotion: motionPreference === 'reduced',
    }));
    setSavedAppearance((prev) => ({
      ...prev,
      theme: themePreference,
      reduceMotion: motionPreference === 'reduced',
    }));
  }, [themePreference, motionPreference]);

  // Modals state
  const [activeModal, setActiveModal] = useState<
    null | 'change-email' | 'change-password' | 'session' | 'signout-others' | 'signout' | 'delete-account'
  >(null);

  // Change Email modal fields
  const [newEmailInput, setNewEmailInput] = useState('');
  const [emailConfirmPassword, setEmailConfirmPassword] = useState('');

  // Change Password modal fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPasswords, setShowNewPasswords] = useState(false);
  const [passwordMismatch, setPasswordMismatch] = useState(false);

  // Session modal state
  const [selectedSession, setSelectedSession] = useState<{
    session: SessionItem;
    mode: 'details' | 'revoke';
  } | null>(null);

  // Delete Account modal fields
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteAck, setDeleteAck] = useState(false);

  // Sync user profile values if cloud auth resolves after mount
  useEffect(() => {
    setFullName(user.fullName);
    const first = user.fullName.trim().split(/\s+/)[0] || 'Alex';
    setDisplayName(first);
    setSavedDisplayName(first);
    setJobTitle(user.role || 'Marketing Manager');
  }, [user.fullName, user.role]);

  // Escape key closes open modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeModal) {
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  const currentInitials = useMemo(
    () => deriveInitials(fullName, user.initials),
    [fullName, user.initials]
  );

  const handleNavClick = (item: (typeof NAV_ITEMS)[number]) => {
    setActiveNav(item.id);
    const el = document.getElementById(item.targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setPhotoError('Unsupported format. Please upload JPG, PNG, or WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('File exceeds 5 MB maximum size.');
      return;
    }
    setPhotoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
        setHasUnsaved(true);
        showToast('Profile photo ready to save.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoPreview(null);
    setPhotoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    showToast('Profile photo removed.');
  };

  const handlePersonalSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setFullNameError(true);
      return;
    }
    setFullNameError(false);
    const trimmedRole = jobTitle.trim() || user.role;
    const trimmedCompany = company.trim();
    const trimmedDisplay = displayName.trim() || trimmedName.split(/\s+/)[0] || 'Alex';

    await updateUserProfile({
      fullName: trimmedName,
      initials: deriveInitials(trimmedName, user.initials),
      role: trimmedRole,
    });
    setSavedDisplayName(trimmedDisplay);
    setSavedCompany(trimmedCompany);
    setHasUnsaved(false);
    showToast('Personal information saved.');
  };

  const handlePersonalCancel = () => {
    setFullName(user.fullName);
    setDisplayName(savedDisplayName);
    setJobTitle(user.role || 'Marketing Manager');
    setCompany(savedCompany);
    setFullNameError(false);
    setHasUnsaved(false);
  };

  const handleChangeEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newEmailInput.trim();
    if (!trimmed) return;
    setPendingEmail(trimmed);
    setNewEmailInput('');
    setEmailConfirmPassword('');
    setActiveModal(null);
    showToast('Verification email sent.');
  };

  const handleChangePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      setPasswordMismatch(true);
      return;
    }
    setPasswordMismatch(false);
    setPasswordUpdatedLabel('Last changed just now · Minimum 12 characters required');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowNewPasswords(false);
    setActiveModal(null);
    showToast('Password updated.');
  };

  const handleConfirmRevokeSession = () => {
    if (!selectedSession || selectedSession.session.id === 'current') return;
    setSessions((prev) => prev.filter((s) => s.id !== selectedSession.session.id));
    setActiveModal(null);
    setSelectedSession(null);
    showToast('Session revoked.');
  };

  const handleSignOutOtherSessions = () => {
    setSessions((prev) => prev.filter((s) => s.id === 'current'));
    setActiveModal(null);
    showToast('Other sessions signed out.');
  };

  const handleUpdateNotif = (id: string, patch: Partial<NotificationPrefItem>) => {
    setNotificationPrefs((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleResetNotifications = () => {
    setNotificationPrefs(DEFAULT_NOTIFICATION_PREFS);
    showToast('Notification preferences reset to defaults.');
  };

  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Notification preferences saved.');
  };

  const handleSaveAppearance = async (e: React.FormEvent) => {
    e.preventDefault();
    await setThemePreference(appearance.theme);
    setMotionPreference(appearance.reduceMotion ? 'reduced' : 'enhanced');
    setSavedAppearance(appearance);
    showToast('Appearance preferences saved.');
  };

  const handleResetAppearance = () => {
    setAppearance(savedAppearance);
    void setThemePreference(savedAppearance.theme);
    setMotionPreference(savedAppearance.reduceMotion ? 'reduced' : 'enhanced');
  };

  const handleDeleteAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDeletePassword('');
    setDeleteAck(false);
    setActiveModal(null);
    showToast('Transfer workspace ownership before deleting account.');
  };

  return (
    <AppShell title="Profile & Settings" section="Account">
      <div className="max-w-[1440px] w-full mx-auto flex flex-col gap-gutter-lg pb-16">
        {/* 1. PAGE HEADER */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-deep-navy text-balance">
                Profile &amp; Account Settings
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-gutter-sm py-1 text-success font-label text-label-sm whitespace-nowrap shrink-0">
                <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
                Verified Account{activeRole ? ` · ${ROLE_LABELS[activeRole]}` : ''}
              </span>
              {hasUnsaved && (
                <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-gutter-sm py-1 text-warning font-label text-label-sm whitespace-nowrap shrink-0">
                  Unsaved changes
                </span>
              )}
            </div>
            <p className="font-body text-body-md text-on-surface-secondary">
              Manage your personal information, account security, and preferences.
            </p>
          </div>

          {/* Account Identity Summary Pill */}
          <div className="bg-surface-card border border-outline rounded-xl px-gutter-md py-gutter-sm flex items-center gap-gutter-sm shrink-0">
            {photoPreview ? (
              <img
                src={photoPreview}
                alt={user.fullName}
                className="w-10 h-10 rounded-full object-cover border border-soft-blue shrink-0"
              />
            ) : (
              <span className="w-10 h-10 rounded-full bg-light-blue border border-soft-blue text-primary-hover inline-flex items-center justify-center shrink-0">
                <span className="font-label text-label-md">{user.initials}</span>
              </span>
            )}
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md text-deep-navy truncate">
                {user.fullName}
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary truncate">
                {user.email}
              </span>
            </div>
          </div>
        </section>

        {/* 2. TWO-COLUMN SETTINGS LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Settings Navigation */}
          <nav
            aria-label="Account settings sections"
            className="lg:col-span-3 bg-surface-card border border-outline rounded-xl p-gutter-sm flex lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-24 min-w-0"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`min-h-[40px] px-2.5 rounded-lg inline-flex items-center gap-2 font-label text-label-md whitespace-nowrap shrink-0 lg:shrink min-w-0 text-left transition-colors ${
                    isActive
                      ? 'bg-light-blue text-primary-hover'
                      : 'text-on-surface-secondary hover:bg-surface hover:text-deep-navy'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-title-md shrink-0"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="truncate min-w-0">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Main Settings Content Area */}
          <div className="lg:col-span-9 flex flex-col gap-gutter-lg min-w-0">
            {/* ===============================================================
                 SECTION 1: PERSONAL INFORMATION
                 =============================================================== */}
            <section
              id="section-personal"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="border-b border-outline pb-gutter-sm flex flex-col gap-1">
                <h2 className="font-title text-title-lg text-deep-navy">Personal Information</h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Manage the personal details associated with your SOCIALYX account.
                </p>
              </div>

              {/* Profile Picture */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md p-gutter-md rounded-lg bg-surface border border-outline">
                <div className="flex items-center gap-gutter-md min-w-0">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt={fullName || user.fullName}
                      className="w-16 h-16 rounded-full object-cover border border-soft-blue shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-light-blue border border-soft-blue text-primary-hover inline-flex items-center justify-center shrink-0">
                      <span className="font-title text-title-lg">{currentInitials}</span>
                    </div>
                  )}
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-label text-label-md text-deep-navy">
                      Profile Picture
                    </span>
                    <p className="font-body text-body-sm text-on-surface-secondary">
                      JPG/JPEG, PNG, or WebP up to 5 MB, subject to backend configuration.
                    </p>
                    {photoError && (
                      <p className="font-label text-label-sm text-error">{photoError}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handlePhotoChange}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[40px] px-3 rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm inline-flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      upload
                    </span>
                    <span>Upload Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[40px] px-3 rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm inline-flex items-center gap-1.5"
                  >
                    <span>Change Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="min-h-[40px] px-3 rounded border border-outline text-error hover:bg-error-soft font-label text-label-sm"
                  >
                    <span>Remove Photo</span>
                  </button>
                </div>
              </div>

              {/* Personal Details Form */}
              <form
                onSubmit={(e) => void handlePersonalSave(e)}
                className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="full-name-input"
                      className="font-label text-label-md text-deep-navy"
                    >
                      Full Name <span className="text-error">*</span>
                    </label>
                    <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                      {fullName.length} / 100
                    </span>
                  </div>
                  <input
                    id="full-name-input"
                    type="text"
                    maxLength={100}
                    required
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setHasUnsaved(true);
                      if (e.target.value.trim()) setFullNameError(false);
                    }}
                    className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                  />
                  {fullNameError && (
                    <p className="font-label text-label-sm text-error">Full name is required.</p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="display-name-input"
                    className="font-label text-label-md text-deep-navy"
                  >
                    Display Name
                  </label>
                  <input
                    id="display-name-input"
                    type="text"
                    maxLength={60}
                    value={displayName}
                    onChange={(e) => {
                      setDisplayName(e.target.value);
                      setHasUnsaved(true);
                    }}
                    placeholder="Used in greetings and profile"
                    className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <label
                      htmlFor="personal-email-readonly"
                      className="font-label text-label-md text-deep-navy"
                    >
                      Email Address
                    </label>
                    <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-success font-label text-label-sm">
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                        verified
                      </span>
                      Verified
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-gutter-sm">
                    <input
                      id="personal-email-readonly"
                      type="email"
                      readOnly
                      value={user.email}
                      className="flex-1 min-h-[40px] rounded border border-outline bg-surface px-gutter-sm py-gutter-xs text-body-sm text-on-surface-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setActiveModal('change-email')}
                      className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm shrink-0"
                    >
                      <span>Change via Verification</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="job-title-input"
                    className="font-label text-label-md text-deep-navy"
                  >
                    Job Title
                  </label>
                  <input
                    id="job-title-input"
                    type="text"
                    maxLength={80}
                    value={jobTitle}
                    onChange={(e) => {
                      setJobTitle(e.target.value);
                      setHasUnsaved(true);
                    }}
                    placeholder="e.g., Founder, Content Creator"
                    className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="company-input"
                    className="font-label text-label-md text-deep-navy"
                  >
                    Company
                  </label>
                  <input
                    id="company-input"
                    type="text"
                    maxLength={80}
                    value={company}
                    onChange={(e) => {
                      setCompany(e.target.value);
                      setHasUnsaved(true);
                    }}
                    placeholder="Optional personal profile field"
                    className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                  />
                  <span className="font-body text-body-sm text-on-surface-secondary">
                    Separate from your active workspace name.
                  </span>
                </div>

                <div className="md:col-span-2 flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
                  <button
                    type="button"
                    onClick={handlePersonalCancel}
                    className="min-h-[40px] px-gutter-md rounded border border-outline text-deep-navy hover:bg-surface font-label text-label-md"
                  >
                    <span>Cancel</span>
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
                  >
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </section>

            {/* ===============================================================
                 SECTION 2: EMAIL & PASSWORD
                 =============================================================== */}
            <section
              id="section-credentials"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="border-b border-outline pb-gutter-sm flex flex-col gap-1">
                <h2 className="font-title text-title-lg text-deep-navy">Email &amp; Password</h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Manage your sign-in credentials and account authentication.
                </p>
              </div>

              {/* Email Address Block */}
              <div className="p-gutter-md rounded-lg bg-surface border border-outline flex flex-col gap-gutter-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <span className="font-label text-label-md text-deep-navy">
                        Primary Email Address
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-success font-label text-label-sm">
                        Verified
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-secondary truncate">
                      {user.email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal('change-email')}
                    className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm shrink-0"
                  >
                    <span>Change Email</span>
                  </button>
                </div>

                {/* Pending Verification Banner */}
                {pendingEmail && (
                  <div className="rounded-lg bg-warning-soft border border-warning/30 p-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                    <div className="flex items-start gap-gutter-xs">
                      <span
                        className="material-symbols-outlined text-warning text-title-md shrink-0"
                        aria-hidden="true"
                      >
                        mark_email_unread
                      </span>
                      <div className="flex flex-col">
                        <span className="font-label text-label-sm text-deep-navy">
                          Verification pending for <span>{pendingEmail}</span>
                        </span>
                        <span className="font-body text-body-sm text-on-surface-secondary">
                          Your primary email remains unchanged until verification is completed.
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => showToast('Verification email resent.')}
                      className="min-h-[36px] px-3 rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm shrink-0"
                    >
                      <span>Resend Verification</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Password Block */}
              <div className="p-gutter-md rounded-lg bg-surface border border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    <span className="font-label text-label-md text-deep-navy">Password</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-light-blue border border-soft-blue px-2 py-0.5 text-primary-hover font-label text-label-sm">
                      Argon2id Protected
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-on-surface-secondary">
                    {passwordUpdatedLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPasswordMismatch(false);
                    setActiveModal('change-password');
                  }}
                  className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm shrink-0"
                >
                  <span>Change Password</span>
                </button>
              </div>

              {/* Google Cloud Sync Status Block */}
              <div className="p-gutter-md rounded-lg bg-surface border border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-gutter-xs">
                    <span className="font-label text-label-md text-deep-navy">
                      {firebaseUser
                        ? 'Google Cloud Sync Active'
                        : 'Connect Google Account for Cloud Sync'}
                    </span>
                    {firebaseUser && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-success font-label text-label-sm">
                        Synced
                      </span>
                    )}
                  </div>
                  <span className="font-body text-body-sm text-on-surface-secondary">
                    {firebaseUser
                      ? `Signed in as ${firebaseUser.email}. Your brands, drafts, media, and calendar sync to Firestore.`
                      : 'Sign in with Google to save all workspace records to your private Firestore database.'}
                  </span>
                </div>
                {!firebaseUser && (
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm shrink-0"
                  >
                    Sign In with Google
                  </button>
                )}
              </div>
            </section>

            {/* ===============================================================
                 SECTION 3: SECURITY & SESSIONS
                 =============================================================== */}
            <section
              id="section-security"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="border-b border-outline pb-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <h2 className="font-title text-title-lg text-deep-navy">
                    Security &amp; Sessions
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Review your account security and manage devices currently signed in to
                    SOCIALYX.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={sessions.length <= 1}
                  onClick={() => setActiveModal('signout-others')}
                  className="min-h-[40px] px-gutter-md rounded border border-outline text-deep-navy hover:bg-surface disabled:opacity-50 disabled:cursor-not-allowed font-label text-label-sm shrink-0"
                >
                  <span>Sign Out Other Sessions</span>
                </button>
              </div>

              {/* Security Overview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-sm">
                <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex flex-col gap-1 min-w-0">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Password Security
                  </span>
                  <span className="font-label text-label-md text-deep-navy truncate">
                    Strong (12+ chars)
                  </span>
                </div>
                <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Email Verification
                  </span>
                  <span className="font-label text-label-md text-success">Verified</span>
                </div>
                <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Active Sessions
                  </span>
                  <span className="font-label text-label-md text-deep-navy tabular-nums">
                    {sessions.length} {sessions.length === 1 ? 'Device' : 'Devices'}
                  </span>
                </div>
                <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Recent Account Activity
                  </span>
                  <span className="font-label text-label-md text-deep-navy">Normal</span>
                </div>
              </div>

              {/* Active Sessions Table */}
              <div className="rounded-lg border border-outline overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-surface border-b border-outline">
                    <tr>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-on-surface-secondary">
                        Device
                      </th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-on-surface-secondary">
                        Location
                      </th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-on-surface-secondary">
                        IP Address
                      </th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-on-surface-secondary">
                        Last Active
                      </th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-on-surface-secondary">
                        Status
                      </th>
                      <th className="px-gutter-sm py-gutter-sm font-label text-label-sm text-on-surface-secondary text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {sessions.map((session) => (
                      <tr key={session.id}>
                        <td className="px-gutter-sm py-gutter-sm whitespace-nowrap">
                          <div className="flex items-center gap-gutter-xs">
                            <span
                              className={`material-symbols-outlined text-title-md ${
                                session.status === 'Current'
                                  ? 'text-primary-hover'
                                  : 'text-on-surface-secondary'
                              }`}
                              aria-hidden="true"
                            >
                              {session.icon}
                            </span>
                            <span className="font-label text-label-md text-deep-navy">
                              {session.device}
                            </span>
                          </div>
                        </td>
                        <td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface-secondary whitespace-nowrap">
                          {session.location}
                        </td>
                        <td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface-secondary tabular-nums whitespace-nowrap">
                          {session.ip}
                        </td>
                        <td className="px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface-secondary whitespace-nowrap">
                          {session.lastActive}
                        </td>
                        <td className="px-gutter-sm py-gutter-sm whitespace-nowrap">
                          {session.status === 'Current' ? (
                            <span className="inline-flex items-center rounded-full bg-light-blue border border-soft-blue px-2 py-0.5 font-label text-label-sm text-primary-hover">
                              Current
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-success-soft px-2 py-0.5 font-label text-label-sm text-success">
                              Active
                            </span>
                          )}
                        </td>
                        <td className="px-gutter-sm py-gutter-sm text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSession({ session, mode: 'details' });
                              setActiveModal('session');
                            }}
                            className={`min-h-[36px] px-2.5 rounded border border-outline text-deep-navy hover:bg-surface font-label text-label-sm ${
                              session.status !== 'Current' ? 'mr-1' : ''
                            }`}
                          >
                            <span>Details</span>
                          </button>
                          {session.status !== 'Current' && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSession({ session, mode: 'revoke' });
                                setActiveModal('session');
                              }}
                              className="min-h-[36px] px-2.5 rounded border border-outline text-error hover:bg-error-soft font-label text-label-sm"
                            >
                              <span>Revoke</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Empty Other Sessions Notice */}
              {sessions.length <= 1 && (
                <div className="rounded-lg bg-surface border border-outline p-gutter-md text-center">
                  <p className="font-label text-label-md text-deep-navy">
                    No additional active sessions.
                  </p>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Other active sessions will appear here when available.
                  </p>
                </div>
              )}

              {/* Recent Account Activity */}
              <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                <span className="font-label text-label-md text-deep-navy">
                  Recent Account Activity
                </span>
                <div className="divide-y divide-outline rounded-lg border border-outline">
                  <div className="px-gutter-md py-gutter-xs flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-xs min-w-0">
                      <span
                        className="material-symbols-outlined text-success text-title-md shrink-0"
                        aria-hidden="true"
                      >
                        login
                      </span>
                      <span className="font-body text-body-sm text-deep-navy truncate">
                        Successful sign-in on Chrome 131 · macOS
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-on-surface-secondary shrink-0">
                      Today, 9:42 AM
                    </span>
                  </div>
                  <div className="px-gutter-md py-gutter-xs flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-xs min-w-0">
                      <span
                        className="material-symbols-outlined text-primary-hover text-title-md shrink-0"
                        aria-hidden="true"
                      >
                        key
                      </span>
                      <span className="font-body text-body-sm text-deep-navy truncate">
                        Password updated via verified reauthentication
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-on-surface-secondary shrink-0">
                      Oct 14, 2026
                    </span>
                  </div>
                  <div className="px-gutter-md py-gutter-xs flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-xs min-w-0">
                      <span
                        className="material-symbols-outlined text-success text-title-md shrink-0"
                        aria-hidden="true"
                      >
                        verified_user
                      </span>
                      <span className="font-body text-body-sm text-deep-navy truncate">
                        Primary email address verified
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-on-surface-secondary shrink-0">
                      Aug 12, 2026
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* ===============================================================
                 SECTION 4: NOTIFICATION PREFERENCES
                 =============================================================== */}
            <section
              id="section-notifications"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="border-b border-outline pb-gutter-sm flex flex-col gap-1">
                <h2 className="font-title text-title-lg text-deep-navy">
                  Notification Preferences
                </h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Choose which updates you want to receive about your SOCIALYX account and activity.
                  These are personal preferences and remain separate from workspace-wide settings.
                </p>
              </div>

              <form onSubmit={handleSaveNotifications} className="flex flex-col gap-gutter-sm">
                {notificationPrefs.map((pref) => (
                  <div
                    key={pref.id}
                    className="p-gutter-md rounded-lg bg-surface border border-outline flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-label-md text-deep-navy">{pref.title}</span>
                      <span className="font-body text-body-sm text-on-surface-secondary">
                        {pref.description}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pref.inApp}
                          onChange={(e) =>
                            handleUpdateNotif(pref.id, { inApp: e.target.checked })
                          }
                          className="rounded border-outline text-primary focus:ring-primary"
                        />
                        <span className="font-label text-label-sm text-deep-navy">In-app</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pref.email}
                          onChange={(e) =>
                            handleUpdateNotif(pref.id, { email: e.target.checked })
                          }
                          className="rounded border-outline text-primary focus:ring-primary"
                        />
                        <span className="font-label text-label-sm text-deep-navy">Email</span>
                      </label>
                      <select
                        aria-label={`${pref.title} frequency`}
                        value={pref.frequency}
                        onChange={(e) =>
                          handleUpdateNotif(pref.id, {
                            frequency: e.target.value as FrequencyOption,
                          })
                        }
                        className="min-h-[36px] rounded border border-outline bg-surface-card px-2.5 text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                      >
                        <option value="immediate">Immediate</option>
                        <option value="daily">Daily Digest</option>
                        <option value="disabled">Disabled</option>
                      </select>
                    </div>
                  </div>
                ))}

                {/* Category 5: Security & Account (Mandatory) */}
                <div className="p-gutter-md rounded-lg bg-light-blue border border-soft-blue flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <span className="font-label text-label-md text-deep-navy">
                        Security &amp; Account
                      </span>
                      <span className="inline-flex items-center rounded-full bg-surface-card border border-soft-blue px-2 py-0.5 font-label text-label-sm text-primary-hover">
                        Mandatory
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-secondary">
                      Password, email, and account security events remain enabled by security
                      policy.
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked
                        disabled
                        className="rounded border-outline text-primary"
                      />
                      <span className="font-label text-label-sm text-deep-navy">In-app</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked
                        disabled
                        className="rounded border-outline text-primary"
                      />
                      <span className="font-label text-label-sm text-deep-navy">Email</span>
                    </label>
                    <span className="font-label text-label-sm text-primary-hover">Immediate</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline mt-gutter-xs">
                  <button
                    type="button"
                    onClick={handleResetNotifications}
                    className="min-h-[40px] px-gutter-md rounded border border-outline text-deep-navy hover:bg-surface font-label text-label-md whitespace-nowrap"
                  >
                    <span>Reset to Defaults</span>
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md whitespace-nowrap"
                  >
                    <span>Save Preferences</span>
                  </button>
                </div>
              </form>
            </section>

            {/* ===============================================================
                 SECTION 5: APPEARANCE & PERSONAL PREFERENCES
                 =============================================================== */}
            <section
              id="section-appearance"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="border-b border-outline pb-gutter-sm flex flex-col gap-1">
                <h2 className="font-title text-title-lg text-deep-navy">
                  Appearance &amp; Preferences
                </h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Personalize how SOCIALYX looks and behaves on your account.
                </p>
              </div>

              <form onSubmit={(e) => void handleSaveAppearance(e)} className="flex flex-col gap-gutter-md">
                {/* Theme Selector */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-deep-navy">Theme</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                    {[
                      { value: 'light' as const, title: 'Light', subtitle: 'SOCIALYX Default' },
                      { value: 'dark' as const, title: 'Dark', subtitle: 'Low-light surface' },
                      {
                        value: 'system' as const,
                        title: 'System Default',
                        subtitle: 'Match OS setting',
                      },
                    ].map((opt) => {
                      const selected = appearance.theme === opt.value;
                      return (
                        <label
                          key={opt.value}
                          className={`p-gutter-sm rounded-lg border flex items-center gap-gutter-sm cursor-pointer transition-colors ${
                            selected
                              ? 'border-primary bg-light-blue'
                              : 'border-outline bg-surface-card hover:bg-surface'
                          }`}
                        >
                          <input
                            type="radio"
                            name="theme"
                            value={opt.value}
                            checked={selected}
                            onChange={() => {
                              setAppearance((prev) => ({ ...prev, theme: opt.value }));
                              void setThemePreference(opt.value);
                            }}
                            className="text-primary focus:ring-primary"
                          />
                          <div className="flex flex-col">
                            <span className="font-label text-label-md text-deep-navy">
                              {opt.title}
                            </span>
                            <span
                              className={`font-label text-label-sm ${
                                selected ? 'text-primary-hover' : 'text-on-surface-secondary'
                              }`}
                            >
                              {opt.subtitle}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Language & Personal Time Zone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="personal-language"
                      className="font-label text-label-md text-deep-navy"
                    >
                      Language
                    </label>
                    <select
                      id="personal-language"
                      value={appearance.language}
                      onChange={(e) =>
                        setAppearance((prev) => ({ ...prev, language: e.target.value }))
                      }
                      className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                    >
                      <option value="en-US">English (United States)</option>
                      <option value="en-GB">English (United Kingdom)</option>
                      <option value="es-ES">Spanish (Español)</option>
                      <option value="fr-FR">French (Français)</option>
                      <option value="de-DE">German (Deutsch)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="personal-timezone"
                      className="font-label text-label-md text-deep-navy"
                    >
                      Personal Time Zone
                    </label>
                    <select
                      id="personal-timezone"
                      value={appearance.timezone}
                      onChange={(e) =>
                        setAppearance((prev) => ({ ...prev, timezone: e.target.value }))
                      }
                      className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                    >
                      <option value="America/Los_Angeles">America/Los_Angeles (UTC-08:00)</option>
                      <option value="America/New_York">America/New_York (UTC-05:00)</option>
                      <option value="Europe/London">Europe/London (UTC+00:00)</option>
                      <option value="Europe/Berlin">Europe/Berlin (UTC+01:00)</option>
                      <option value="Asia/Tokyo">Asia/Tokyo (UTC+09:00)</option>
                    </select>
                    <span className="font-body text-body-sm text-on-surface-secondary">
                      Applies to your account view only; does not overwrite workspace time zone.
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="personal-date-format"
                      className="font-label text-label-md text-deep-navy"
                    >
                      Date Format
                    </label>
                    <select
                      id="personal-date-format"
                      value={appearance.dateFormat}
                      onChange={(e) =>
                        setAppearance((prev) => ({ ...prev, dateFormat: e.target.value }))
                      }
                      className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                    >
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="personal-time-format"
                      className="font-label text-label-md text-deep-navy"
                    >
                      Time Format
                    </label>
                    <select
                      id="personal-time-format"
                      value={appearance.timeFormat}
                      onChange={(e) =>
                        setAppearance((prev) => ({
                          ...prev,
                          timeFormat: e.target.value as '12h' | '24h',
                        }))
                      }
                      className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                    >
                      <option value="12h">12-hour (2:00 PM)</option>
                      <option value="24h">24-hour (14:00)</option>
                    </select>
                  </div>
                </div>

                {/* Accessibility Preferences */}
                <div className="p-gutter-md rounded-lg bg-surface border border-outline flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-deep-navy">
                    Accessibility Preferences
                  </span>
                  <div className="flex flex-col sm:flex-row gap-gutter-md">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={appearance.reduceMotion}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setAppearance((prev) => ({ ...prev, reduceMotion: checked }));
                          setMotionPreference(checked ? 'reduced' : 'enhanced');
                        }}
                        className="rounded border-outline text-primary focus:ring-primary"
                      />
                      <span className="font-body text-body-sm text-deep-navy">Reduce Motion</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={appearance.enhancedContrast}
                        onChange={(e) =>
                          setAppearance((prev) => ({
                            ...prev,
                            enhancedContrast: e.target.checked,
                          }))
                        }
                        className="rounded border-outline text-primary focus:ring-primary"
                      />
                      <span className="font-body text-body-sm text-deep-navy">
                        Enhanced Contrast
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
                  <button
                    type="button"
                    onClick={handleResetAppearance}
                    className="min-h-[40px] px-gutter-md rounded border border-outline text-deep-navy hover:bg-surface font-label text-label-md"
                  >
                    <span>Cancel</span>
                  </button>
                  <button
                    type="submit"
                    className="min-h-[40px] px-gutter-md rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"
                  >
                    <span>Save Preferences</span>
                  </button>
                </div>
              </form>
            </section>

            {/* ===============================================================
                 SECTION 6: ACCOUNT MANAGEMENT
                 =============================================================== */}
            <section
              id="section-account"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="border-b border-outline pb-gutter-sm flex flex-col gap-1">
                <h2 className="font-title text-title-lg text-deep-navy">Account Management</h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Review account-related actions and manage your SOCIALYX account.
                </p>
              </div>

              {/* Sign Out */}
              <div className="p-gutter-md rounded-lg bg-surface border border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-label text-label-md text-deep-navy">Sign Out</span>
                  <span className="font-body text-body-sm text-on-surface-secondary">
                    Revoke your current server-managed session on this device and return to sign in.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal('signout')}
                  className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm shrink-0"
                >
                  <span>Sign Out</span>
                </button>
              </div>

              {/* Account Deactivation */}
              <div className="p-gutter-md rounded-lg bg-warning-soft border border-warning/30 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-label text-label-md text-deep-navy">
                    Deactivate Account
                  </span>
                  <span className="font-body text-body-sm text-on-surface-secondary">
                    Temporarily disables sign-in access while preserving workspace memberships and
                    content attribution. You can reactivate by signing back in.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => showToast('Deactivation requires confirmation via email.')}
                  className="min-h-[40px] px-gutter-md rounded border border-warning/40 bg-surface-card text-warning hover:bg-warning-soft font-label text-label-sm shrink-0"
                >
                  <span>Deactivate Account</span>
                </button>
              </div>

              {/* Delete Account */}
              <div className="p-gutter-md rounded-lg bg-error-soft border border-error/30 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-label text-label-md text-error">Delete Account</span>
                  <span className="font-body text-body-sm text-on-surface-secondary">
                    Permanently removes your personal account.{' '}
                    {hasWorkspace
                      ? `Workspace ownership (${activeWorkspace.name}) must be transferred first; deleting your account does not delete shared workspaces.`
                      : 'Workspace memberships will be terminated automatically.'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal('delete-account')}
                  className="min-h-[40px] px-gutter-md rounded bg-error text-on-primary hover:opacity-90 font-label text-label-sm shrink-0"
                >
                  <span>Delete Account</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* =====================================================================
           MODALS
           ===================================================================== */}

      {/* Change Email Modal */}
      <MotionModal
        open={activeModal === 'change-email'}
        onClose={() => setActiveModal(null)}
        labelledBy="modal-email-title"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h3 id="modal-email-title" className="font-title text-title-lg text-deep-navy">
            Change Email Address
          </h3>
          <MotionButton
            variant="icon"
            onClick={() => setActiveModal(null)}
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </MotionButton>
        </div>
        <form onSubmit={handleChangeEmailSubmit} className="flex flex-col gap-gutter-sm">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-on-surface-secondary">
              Current Email
            </span>
            <span className="font-body text-body-sm text-deep-navy">{user.email}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-email-input"
              className="font-label text-label-md text-deep-navy"
            >
              New Email Address
            </label>
            <input
              id="new-email-input"
              type="email"
              required
              value={newEmailInput}
              onChange={(e) => setNewEmailInput(e.target.value)}
              placeholder="alex@company.com"
              className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email-confirm-password"
              className="font-label text-label-md text-deep-navy"
            >
              Confirm Password
            </label>
            <input
              id="email-confirm-password"
              type="password"
              required
              value={emailConfirmPassword}
              onChange={(e) => setEmailConfirmPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
            />
          </div>
          <p className="font-body text-body-sm text-on-surface-secondary">
            We will send a verification link to your new email. Your primary email stays active
            until verified.
          </p>
          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
            <MotionButton variant="secondary" onClick={() => setActiveModal(null)}>
              Cancel
            </MotionButton>
            <MotionButton type="submit" variant="primary">
              Submit Change Request
            </MotionButton>
          </div>
        </form>
      </MotionModal>

      {/* Change Password Modal */}
      <MotionModal
        open={activeModal === 'change-password'}
        onClose={() => setActiveModal(null)}
        labelledBy="modal-password-title"
      >
        <div className="flex items-center justify-between gap-gutter-sm">
          <h3 id="modal-password-title" className="font-title text-title-lg text-deep-navy">
            Change Password
          </h3>
          <MotionButton
            variant="icon"
            onClick={() => setActiveModal(null)}
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </MotionButton>
        </div>
        <form onSubmit={handleChangePasswordSubmit} className="flex flex-col gap-gutter-sm">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="current-password-input"
              className="font-label text-label-md text-deep-navy"
            >
              Current Password
            </label>
            <input
              id="current-password-input"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-password-input"
              className="font-label text-label-md text-deep-navy"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="new-password-input"
                type={showNewPasswords ? 'text' : 'password'}
                minLength={12}
                required
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (passwordMismatch) setPasswordMismatch(false);
                }}
                placeholder="Minimum 12 characters"
                className="w-full min-h-[40px] rounded border border-outline bg-surface-card pl-gutter-sm pr-10 py-gutter-xs text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNewPasswords((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center text-on-surface-secondary hover:text-deep-navy"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {showNewPasswords ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            <span className="font-body text-body-sm text-on-surface-secondary">
              Use at least 12 characters. Long passphrases are supported.
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="confirm-new-password-input"
              className="font-label text-label-md text-deep-navy"
            >
              Confirm New Password
            </label>
            <input
              id="confirm-new-password-input"
              type={showNewPasswords ? 'text' : 'password'}
              minLength={12}
              required
              value={confirmNewPassword}
              onChange={(e) => {
                setConfirmNewPassword(e.target.value);
                if (passwordMismatch) setPasswordMismatch(false);
              }}
              className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
            />
            {passwordMismatch && (
              <p className="font-label text-label-sm text-error">Passwords do not match.</p>
            )}
          </div>
          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
            <MotionButton variant="secondary" onClick={() => setActiveModal(null)}>
              Cancel
            </MotionButton>
            <MotionButton type="submit" variant="primary">
              Update Password
            </MotionButton>
          </div>
        </form>
      </MotionModal>

      {/* Session Details / Revoke Modal */}
      <MotionModal
        open={Boolean(activeModal === 'session' && selectedSession)}
        onClose={() => setActiveModal(null)}
        labelledBy="modal-session-title"
      >
        {selectedSession && (
          <>
            <div className="flex items-center justify-between gap-gutter-sm">
              <h3 id="modal-session-title" className="font-title text-title-lg text-deep-navy">
                Session Details
              </h3>
              <MotionButton
                variant="icon"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </MotionButton>
            </div>
            <div className="p-gutter-md rounded-lg bg-surface border border-outline flex flex-col gap-1.5 text-body-sm">
              {selectedSession.mode === 'revoke' ? (
                <p className="text-deep-navy">
                  Are you sure you want to revoke the session on{' '}
                  <strong>{selectedSession.session.device}</strong>? That device will be signed out
                  immediately.
                </p>
              ) : (
                <>
                  <div className="flex justify-between gap-gutter-sm">
                    <span className="text-on-surface-secondary">Device</span>
                    <span className="font-medium text-deep-navy">
                      {selectedSession.session.device}
                    </span>
                  </div>
                  <div className="flex justify-between gap-gutter-sm">
                    <span className="text-on-surface-secondary">Location</span>
                    <span className="text-deep-navy">{selectedSession.session.location}</span>
                  </div>
                  <div className="flex justify-between gap-gutter-sm">
                    <span className="text-on-surface-secondary">IP Address</span>
                    <span className="text-deep-navy tabular-nums">
                      {selectedSession.session.ip}
                    </span>
                  </div>
                  <div className="flex justify-between gap-gutter-sm">
                    <span className="text-on-surface-secondary">Last Active</span>
                    <span className="text-deep-navy">{selectedSession.session.lastActive}</span>
                  </div>
                  <div className="flex justify-between gap-gutter-sm">
                    <span className="text-on-surface-secondary">Status</span>
                    <span className="text-deep-navy">{selectedSession.session.status}</span>
                  </div>
                </>
              )}
            </div>
            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
              <MotionButton variant="secondary" onClick={() => setActiveModal(null)}>
                Close
              </MotionButton>
              {selectedSession.mode === 'revoke' && (
                <MotionButton variant="danger" onClick={handleConfirmRevokeSession}>
                  Revoke Session
                </MotionButton>
              )}
            </div>
          </>
        )}
      </MotionModal>

      {/* Sign Out Other Sessions Confirmation Modal */}
      <MotionModal
        open={activeModal === 'signout-others'}
        onClose={() => setActiveModal(null)}
        labelledBy="modal-signout-others-title"
      >
        <h3 id="modal-signout-others-title" className="font-title text-title-lg text-deep-navy">
          Sign Out Other Sessions?
        </h3>
        <p className="font-body text-body-sm text-on-surface-secondary">
          This will immediately revoke all other active sessions on other devices. Your current
          session on this browser will remain signed in.
        </p>
        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
          <MotionButton variant="secondary" onClick={() => setActiveModal(null)}>
            Cancel
          </MotionButton>
          <MotionButton variant="primary" onClick={handleSignOutOtherSessions}>
            Sign Out Other Sessions
          </MotionButton>
        </div>
      </MotionModal>

      {/* Sign Out Confirmation Modal */}
      <MotionModal
        open={activeModal === 'signout'}
        onClose={() => setActiveModal(null)}
        labelledBy="modal-signout-title"
        maxWidthClass="max-w-sm"
      >
        <h3 id="modal-signout-title" className="font-title text-title-lg text-deep-navy">
          Sign Out of SOCIALYX?
        </h3>
        <p className="font-body text-body-sm text-on-surface-secondary">
          Your current session will be invalidated and you will be redirected to the sign-in
          screen.
        </p>
        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
          <MotionButton variant="secondary" onClick={() => setActiveModal(null)}>
            Cancel
          </MotionButton>
          <MotionButton
            variant="primary"
            onClick={() => {
              setActiveModal(null);
              void signOut();
            }}
          >
            Sign Out
          </MotionButton>
        </div>
      </MotionModal>

      {/* Delete Account High-Friction Modal */}
      <MotionModal
        open={activeModal === 'delete-account'}
        onClose={() => setActiveModal(null)}
        labelledBy="modal-delete-title"
      >
        <h3 id="modal-delete-title" className="font-title text-title-lg text-error">
          Delete Personal Account
        </h3>
        <div className="p-gutter-sm rounded-lg bg-warning-soft border border-warning/30">
          <p className="font-body text-body-sm text-deep-navy">
            <strong>Security Check:</strong>{' '}
            {hasWorkspace ? (
              <>
                Ensure administrative control of <strong>{activeWorkspace.name}</strong> is reassigned before deleting your personal account.
              </>
            ) : (
              'Deleting your personal account permanently removes your profile and active sessions.'
            )}
          </p>
        </div>
        <form onSubmit={handleDeleteAccountSubmit} className="flex flex-col gap-gutter-sm">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="delete-reauth-password"
              className="font-label text-label-md text-deep-navy"
            >
              Re-enter Password
            </label>
            <input
              id="delete-reauth-password"
              type="password"
              required
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Current password"
              className="w-full min-h-[40px] rounded border border-outline bg-surface-card px-gutter-sm py-gutter-xs text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
            />
          </div>
          <label className="inline-flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={deleteAck}
              onChange={(e) => setDeleteAck(e.target.checked)}
              className="mt-0.5 rounded border-outline text-primary focus:ring-primary"
            />
            <span className="font-body text-body-sm text-on-surface-secondary">
              I understand that personal data and social connections will be removed, while
              audit records and shared workspaces remain intact.
            </span>
          </label>
          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline">
            <MotionButton variant="secondary" onClick={() => setActiveModal(null)}>
              Cancel
            </MotionButton>
            <MotionButton type="submit" variant="danger">
              Confirm Deletion
            </MotionButton>
          </div>
        </form>
      </MotionModal>
    </AppShell>
  );
}
