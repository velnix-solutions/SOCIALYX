import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AppearanceStudio } from '../../components/appearance/AppearanceStudio';
import { AppShell } from '../../components/layout/AppShell';
import {
  EASE_STANDARD,
  MotionButton,
  MotionModal,
  SectionReveal,
} from '../../components/motion/MotionPrimitives';
import { useAppState } from '../../context/AppStateContext';
import { ROLE_LABELS } from '../../lib/rbac';

type SettingsSection =
  | 'appearance'
  | 'general'
  | 'branding'
  | 'regional'
  | 'security'
  | 'lifecycle';

const WORKSPACE_TYPES = [
  'Business',
  'Marketing Agency',
  'Creator',
  'Marketing Team',
  'Other',
];

const TIMEZONES = [
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (UTC-08:00)' },
  { value: 'America/New_York', label: 'America/New_York (UTC-05:00)' },
  { value: 'Europe/London', label: 'Europe/London (UTC+00:00)' },
  { value: 'Asia/Karachi', label: 'Asia/Karachi (UTC+05:00)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (UTC+09:00)' },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.trim().slice(0, 2).toUpperCase() || 'WS';
}

function toSlug(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'workspace'
  );
}

export function WorkspaceSettingsPage() {
  const {
    activeWorkspace,
    updateWorkspace,
    user,
    activeRole,
    can,
    workspaceMemberships,
    workspaceInvitations,
    navigate,
    showToast,
  } = useAppState();

  const [activeNav, setActiveNav] = useState<SettingsSection>('appearance');
  const [hasUnsaved, setHasUnsaved] = useState(false);

  // Loading states for MotionButton duplicate-submission protection
  const [savingGeneral, setSavingGeneral] = useState(false);
  const [savingBranding, setSavingBranding] = useState(false);
  const [savingRegional, setSavingRegional] = useState(false);

  // General form state
  const [wsName, setWsName] = useState(activeWorkspace.name);
  const [wsType, setWsType] = useState(
    WORKSPACE_TYPES.includes(activeWorkspace.industry)
      ? activeWorkspace.industry
      : 'Marketing Agency'
  );
  const [wsDesc, setWsDesc] = useState(activeWorkspace.description);
  const [wsWebsite, setWsWebsite] = useState('https://acmemarketing.io');
  const [wsNameError, setWsNameError] = useState(false);

  // Branding state
  const [displayName, setDisplayName] = useState(activeWorkspace.name);
  const [logoPreview, setLogoPreview] = useState<string | undefined>(activeWorkspace.logoPreview);
  const [logoStatusText, setLogoStatusText] = useState(
    'PNG, JPG, or WebP up to 5 MB. Stored in private workspace media storage.'
  );

  // Regional state
  const [language, setLanguage] = useState('en-US');
  const [timezone, setTimezone] = useState(activeWorkspace.timezone || 'America/Los_Angeles');
  const [savedTimezone, setSavedTimezone] = useState(
    activeWorkspace.timezone || 'America/Los_Angeles'
  );
  const [dateFormat, setDateFormat] = useState('MM/DD/YYYY');
  const [timeFormat, setTimeFormat] = useState('12h');
  const [weekStart, setWeekStart] = useState('Monday');

  // Modals
  const [simpleModal, setSimpleModal] = useState<{
    title: string;
    desc: string;
    confirmLabel: string;
    tone?: 'primary' | 'warning';
    onConfirm: () => void;
  } | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState('');

  // Sync local fields when switching active workspace
  useEffect(() => {
    setWsName(activeWorkspace.name);
    setDisplayName(activeWorkspace.name);
    setWsType(
      WORKSPACE_TYPES.includes(activeWorkspace.industry)
        ? activeWorkspace.industry
        : 'Marketing Agency'
    );
    setWsDesc(activeWorkspace.description);
    setLogoPreview(activeWorkspace.logoPreview);
    const tz = activeWorkspace.timezone || 'America/Los_Angeles';
    setTimezone(tz);
    setSavedTimezone(tz);
    setHasUnsaved(false);
    setWsNameError(false);
  }, [activeWorkspace]);

  const wsInitials = useMemo(
    () => getInitials(displayName || activeWorkspace.name),
    [activeWorkspace.name, displayName]
  );

  const wsSlug = useMemo(() => toSlug(activeWorkspace.name), [activeWorkspace.name]);

  const handleNavClick = (section: SettingsSection, targetId: string) => {
    setActiveNav(section);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const mapping: { id: string; section: SettingsSection }[] = [
      { id: 'section-appearance', section: 'appearance' },
      { id: 'section-general', section: 'general' },
      { id: 'section-branding', section: 'branding' },
      { id: 'section-regional', section: 'regional' },
      { id: 'section-security', section: 'security' },
      { id: 'section-lifecycle', section: 'lifecycle' },
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const match = mapping.find((m) => m.id === visible[0].target.id);
          if (match) setActiveNav(match.section);
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: 0.05 }
    );
    mapping.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleGeneralSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = wsName.trim();
    if (!cleanName) {
      setWsNameError(true);
      return;
    }
    setWsNameError(false);
    setSavingGeneral(true);
    try {
      await updateWorkspace(activeWorkspace.id, {
        name: cleanName,
        industry: wsType,
        description: wsDesc.trim(),
      });
      setDisplayName(cleanName);
      setHasUnsaved(false);
      showToast('Workspace general information saved');
    } finally {
      setSavingGeneral(false);
    }
  };

  const handleCancelGeneral = () => {
    setWsName(activeWorkspace.name);
    setWsType(
      WORKSPACE_TYPES.includes(activeWorkspace.industry)
        ? activeWorkspace.industry
        : 'Marketing Agency'
    );
    setWsDesc(activeWorkspace.description);
    setWsNameError(false);
    setHasUnsaved(false);
    showToast('Reverted unsaved changes');
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Logo must be 5 MB or smaller');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
    setLogoStatusText(`Selected: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`);
    setHasUnsaved(true);
    showToast('Logo staged — click Save Branding to confirm');
  };

  const handleRequestRemoveLogo = () => {
    setSimpleModal({
      title: 'Remove Workspace Logo?',
      desc: 'The workspace logo will return to its default monogram state across the workspace header.',
      confirmLabel: 'Remove Logo',
      onConfirm: () => {
        setLogoPreview(undefined);
        setLogoStatusText('Default monogram active.');
        void updateWorkspace(activeWorkspace.id, { logoPreview: undefined });
        showToast('Workspace logo removed');
      },
    });
  };

  const handleSaveBranding = async () => {
    const cleanDisplay = displayName.trim() || activeWorkspace.name;
    setSavingBranding(true);
    try {
      await updateWorkspace(activeWorkspace.id, {
        name: cleanDisplay,
        logoPreview,
      });
      setWsName(cleanDisplay);
      setHasUnsaved(false);
      showToast('Workspace branding saved');
    } finally {
      setSavingBranding(false);
    }
  };

  const handleSaveRegional = async () => {
    if (timezone !== savedTimezone) {
      setSimpleModal({
        title: 'Confirm Time Zone Change?',
        desc: `Displayed scheduled times will update to ${timezone}. Existing scheduled publishing timestamps remain anchored in UTC.`,
        confirmLabel: 'Confirm Time Zone',
        onConfirm: () => {
          setSavedTimezone(timezone);
          setHasUnsaved(false);
          void updateWorkspace(activeWorkspace.id, { timezone });
          showToast('Regional preferences saved');
        },
      });
    } else {
      setSavingRegional(true);
      try {
        setHasUnsaved(false);
        await updateWorkspace(activeWorkspace.id, { timezone });
        showToast('Regional preferences saved');
      } finally {
        setSavingRegional(false);
      }
    }
  };

  const handleCancelRegional = () => {
    setTimezone(savedTimezone);
    setHasUnsaved(false);
    showToast('Reverted regional changes');
  };

  const handleRequestArchive = () => {
    setSimpleModal({
      title: 'Archive Workspace?',
      desc: `${activeWorkspace.name} will become inactive and members will lose normal access. Scheduled operations will be paused according to the workspace lifecycle policy.`,
      confirmLabel: 'Archive Workspace',
      tone: 'warning',
      onConfirm: () => {
        showToast('Workspace archive request submitted');
      },
    });
  };

  const navItems: { id: SettingsSection; targetId: string; label: string; icon: string }[] = [
    {
      id: 'appearance',
      targetId: 'section-appearance',
      label: 'Appearance Studio',
      icon: 'contrast',
    },
    { id: 'general', targetId: 'section-general', label: 'General', icon: 'tune' },
    { id: 'branding', targetId: 'section-branding', label: 'Branding', icon: 'palette' },
    {
      id: 'regional',
      targetId: 'section-regional',
      label: 'Regional Preferences',
      icon: 'public',
    },
    {
      id: 'security',
      targetId: 'section-security',
      label: 'Access & Security',
      icon: 'verified_user',
    },
    {
      id: 'lifecycle',
      targetId: 'section-lifecycle',
      label: 'Workspace Lifecycle',
      icon: 'admin_panel_settings',
    },
  ];

  const ownerEmail = user.email || '';
  const ownerName = user.fullName || 'Workspace Member';
  const ownerInitials = user.initials || 'WS';
  const activeMembersCount = workspaceMemberships.filter((m) => m.status === 'active').length;
  const adminManagersCount = workspaceMemberships.filter(
    (m) => m.role === 'super_admin' || m.role === 'org_admin' || m.role === 'manager'
  ).length;
  const editorsCount = workspaceMemberships.filter((m) => m.role === 'member').length;
  const pendingInvitesCount = workspaceInvitations.length;
  const canLifecycle = can('workspace:lifecycle');

  return (
    <AppShell title="Settings" section="Workspace">
      <div className="flex flex-col gap-gutter-lg pb-12">
        {/* 1. PAGE HEADER */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-deep-navy truncate max-w-full">
                Workspace Settings
              </h1>
              <span className="text-on-surface-muted" aria-hidden="true">·</span>
              <span className="font-label text-label-sm text-success whitespace-nowrap shrink-0">
                Active · {activeWorkspace.name}
              </span>
              {hasUnsaved && (
                <>
                  <span className="text-on-surface-muted" aria-hidden="true">·</span>
                  <span className="font-label text-label-sm text-warning whitespace-nowrap shrink-0">
                    Unsaved changes
                  </span>
                </>
              )}
            </div>
            <p className="font-body text-body-md text-on-surface-secondary">
              Customize your workspace appearance, visual identity, regional preferences, and access posture.
            </p>
          </div>
        </section>

        {/* 2. TWO-COLUMN SETTINGS LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Settings Navigation */}
          <nav
            aria-label="Settings sections"
            className="lg:col-span-3 bg-surface-card border border-outline rounded-xl p-gutter-sm flex lg:flex-col gap-1 overflow-x-auto lg:sticky lg:top-24"
          >
            {navItems.map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id, item.targetId)}
                  className={`relative min-h-[40px] px-3 rounded-lg inline-flex items-center gap-2 font-label text-label-md whitespace-nowrap shrink-0 text-left cursor-pointer transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    active
                      ? 'text-primary'
                      : 'text-on-surface-secondary hover:bg-surface hover:text-deep-navy'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="settings-nav-active"
                      transition={{ duration: 0.22, ease: EASE_STANDARD }}
                      className="absolute inset-0 rounded-lg bg-light-blue"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 material-symbols-outlined text-title-md" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Main Content Panel */}
          <div className="lg:col-span-9 flex flex-col gap-gutter-lg min-w-0">
            {/* FEATURED SECTION: APPEARANCE STUDIO */}
            <AppearanceStudio ownerEmail={ownerEmail} />

            {/* SECTION 2: GENERAL INFORMATION */}
            <SectionReveal
              id="section-general"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="pb-gutter-sm border-b border-outline">
                <h2 className="font-title text-title-lg text-deep-navy">General Information</h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Manage the basic information used to identify your workspace.
                </p>
              </div>

              <form onSubmit={(e) => void handleGeneralSubmit(e)} className="flex flex-col gap-gutter-md">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <label htmlFor="ws-name" className="font-label text-label-sm text-deep-navy">
                        Workspace Name <span className="text-error">*</span>
                      </label>
                      <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                        {wsName.length} / 80
                      </span>
                    </div>
                    <input
                      id="ws-name"
                      type="text"
                      required
                      maxLength={80}
                      value={wsName}
                      onChange={(e) => {
                        setWsName(e.target.value);
                        setHasUnsaved(true);
                        if (e.target.value.trim()) setWsNameError(false);
                      }}
                      className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface transition-colors focus:border-primary focus:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    {wsNameError && (
                      <span className="font-label text-label-sm text-error">
                        Workspace name is required.
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="ws-type" className="font-label text-label-sm text-deep-navy">
                      Workspace Type
                    </label>
                    <select
                      id="ws-type"
                      value={wsType}
                      onChange={(e) => {
                        setWsType(e.target.value);
                        setHasUnsaved(true);
                      }}
                      className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface transition-colors focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {WORKSPACE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="ws-desc" className="font-label text-label-sm text-deep-navy">
                      Workspace Description
                    </label>
                    <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                      {wsDesc.length} / 300
                    </span>
                  </div>
                  <textarea
                    id="ws-desc"
                    maxLength={300}
                    rows={3}
                    value={wsDesc}
                    onChange={(e) => {
                      setWsDesc(e.target.value);
                      setHasUnsaved(true);
                    }}
                    className="rounded-lg border border-outline bg-surface p-3 text-body-sm text-on-surface transition-colors focus:border-primary focus:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="ws-website" className="font-label text-label-sm text-deep-navy">
                      Workspace Website (Optional)
                    </label>
                    <input
                      id="ws-website"
                      type="url"
                      value={wsWebsite}
                      onChange={(e) => {
                        setWsWebsite(e.target.value);
                        setHasUnsaved(true);
                      }}
                      placeholder="https://example.com"
                      className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface placeholder:text-on-surface-muted transition-colors focus:border-primary focus:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="ws-slug" className="font-label text-label-sm text-deep-navy">
                      Workspace Slug (System-Generated)
                    </label>
                    <input
                      id="ws-slug"
                      type="text"
                      readOnly
                      value={wsSlug}
                      className="h-10 rounded-lg border border-outline bg-surface-secondary px-3 text-body-sm text-on-surface-secondary cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                    <span className="font-label text-label-sm text-on-surface-secondary">
                      Changing slugs affects API and shared workspace references.
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-2 border-t border-outline">
                  <MotionButton variant="secondary" onClick={handleCancelGeneral}>
                    Cancel
                  </MotionButton>
                  <MotionButton type="submit" variant="primary" loading={savingGeneral}>
                    Save Changes
                  </MotionButton>
                </div>
              </form>
            </SectionReveal>

            {/* SECTION 3: WORKSPACE BRANDING */}
            <SectionReveal
              id="section-branding"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="pb-gutter-sm border-b border-outline">
                <h2 className="font-title text-title-lg text-deep-navy">Workspace Branding</h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Customize the visual identity associated with your workspace. Brand Hub profiles
                  remain separate.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-start">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-sm text-deep-navy">Workspace Logo</span>
                  <div className="flex items-center gap-gutter-md">
                    <div className="w-16 h-16 rounded-xl bg-primary text-on-primary flex items-center justify-center font-headline text-title-lg shrink-0 overflow-hidden transition-colors">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt={`${displayName || activeWorkspace.name} logo`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        wsInitials
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="min-h-[40px] px-3 rounded-lg border border-outline bg-surface-card text-deep-navy hover:bg-surface-secondary hover:border-primary/40 transition-colors inline-flex items-center gap-1.5 font-label text-label-sm cursor-pointer">
                        <span
                          className="material-symbols-outlined text-title-md text-primary"
                          aria-hidden="true"
                        >
                          upload
                        </span>
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleLogoFileChange}
                          className="sr-only"
                        />
                      </label>
                      <MotionButton
                        variant="secondary"
                        onClick={handleRequestRemoveLogo}
                        className="border-error/30 bg-error-soft text-error hover:bg-error-soft hover:border-error/50"
                      >
                        Remove
                      </MotionButton>
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    {logoStatusText}
                  </span>

                  <div className="flex flex-col gap-1 pt-2">
                    <label
                      htmlFor="ws-display-name"
                      className="font-label text-label-sm text-deep-navy"
                    >
                      Workspace Display Name
                    </label>
                    <input
                      id="ws-display-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        setHasUnsaved(true);
                      }}
                      className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface transition-colors focus:border-primary focus:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    />
                  </div>
                </div>

                <div className="p-gutter-md rounded-xl border border-outline bg-surface flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Workspace Header Preview
                  </span>
                  <div className="p-3 rounded-lg bg-surface-card border border-outline flex items-center gap-gutter-sm">
                    <span className="w-9 h-9 rounded bg-primary text-on-primary inline-flex items-center justify-center font-label text-label-sm shrink-0 overflow-hidden transition-colors">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt={`${displayName || activeWorkspace.name} preview`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        wsInitials
                      )}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-md text-deep-navy truncate">
                        {displayName.trim() || activeWorkspace.name}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-secondary truncate">
                        {wsType}
                      </span>
                    </div>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Identifies your team workspace in the sidebar switcher and team invitations.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-2 border-t border-outline">
                <MotionButton
                  variant="primary"
                  loading={savingBranding}
                  onClick={() => void handleSaveBranding()}
                >
                  Save Branding
                </MotionButton>
              </div>
            </SectionReveal>

            {/* SECTION 4: REGIONAL PREFERENCES */}
            <SectionReveal
              id="section-regional"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="pb-gutter-sm border-b border-outline">
                <h2 className="font-title text-title-lg text-deep-navy">Regional Preferences</h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Configure the default language, time zone, and regional formatting for your
                  workspace.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <label htmlFor="reg-language" className="font-label text-label-sm text-deep-navy">
                    Default Language
                  </label>
                  <select
                    id="reg-language"
                    value={language}
                    onChange={(e) => {
                      setLanguage(e.target.value);
                      setHasUnsaved(true);
                    }}
                    className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface transition-colors focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="en-US">English (United States)</option>
                    <option value="en-GB">English (United Kingdom)</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="reg-timezone" className="font-label text-label-sm text-deep-navy">
                    Workspace Time Zone (IANA)
                  </label>
                  <select
                    id="reg-timezone"
                    value={timezone}
                    onChange={(e) => {
                      setTimezone(e.target.value);
                      setHasUnsaved(true);
                    }}
                    className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface transition-colors focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {!TIMEZONES.some((tz) => tz.value === timezone) && (
                      <option value={timezone}>{timezone}</option>
                    )}
                    {TIMEZONES.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="reg-date-format"
                    className="font-label text-label-sm text-deep-navy"
                  >
                    Date Format
                  </label>
                  <select
                    id="reg-date-format"
                    value={dateFormat}
                    onChange={(e) => {
                      setDateFormat(e.target.value);
                      setHasUnsaved(true);
                    }}
                    className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface transition-colors focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="reg-time-format"
                    className="font-label text-label-sm text-deep-navy"
                  >
                    Time Format
                  </label>
                  <select
                    id="reg-time-format"
                    value={timeFormat}
                    onChange={(e) => {
                      setTimeFormat(e.target.value);
                      setHasUnsaved(true);
                    }}
                    className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface transition-colors focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="12h">12-hour (2:00 PM)</option>
                    <option value="24h">24-hour (14:00)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="reg-week-start"
                    className="font-label text-label-sm text-deep-navy"
                  >
                    Week Starts On
                  </label>
                  <select
                    id="reg-week-start"
                    value={weekStart}
                    onChange={(e) => {
                      setWeekStart(e.target.value);
                      setHasUnsaved(true);
                    }}
                    className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface transition-colors focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="Monday">Monday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-light-blue border border-soft-blue flex items-start gap-2">
                <span
                  className="material-symbols-outlined text-title-md text-primary shrink-0"
                  aria-hidden="true"
                >
                  info
                </span>
                <p className="font-body text-body-sm text-deep-navy">
                  All timestamps are stored consistently in UTC. Changing the workspace time zone
                  updates how dates appear without altering already scheduled publishing timestamps.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-2 border-t border-outline">
                <MotionButton variant="secondary" onClick={handleCancelRegional}>
                  Cancel
                </MotionButton>
                <MotionButton
                  variant="primary"
                  loading={savingRegional}
                  onClick={() => void handleSaveRegional()}
                >
                  Save Regional Preferences
                </MotionButton>
              </div>
            </SectionReveal>

            {/* SECTION 5: ACCESS & SECURITY */}
            <SectionReveal
              id="section-security"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="pb-gutter-sm border-b border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-title text-title-lg text-deep-navy">Access &amp; Security</h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Review workspace access controls, ownership, and administrative security
                    posture.
                  </p>
                </div>
                <MotionButton variant="secondary" onClick={() => navigate('/team')}>
                  Manage Team
                </MotionButton>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="p-gutter-md rounded-xl border border-outline bg-surface flex flex-col gap-2">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Workspace Ownership
                  </span>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="w-10 h-10 rounded-full bg-light-blue border border-soft-blue text-primary inline-flex items-center justify-center font-label text-label-sm shrink-0">
                      {ownerInitials}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-md text-deep-navy truncate">
                        {ownerName}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-secondary truncate">
                        {ownerEmail}
                      </span>
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-primary pt-1">
                    {activeRole ? `Verified Role: ${ROLE_LABELS[activeRole]}` : 'Verified Member'}
                  </span>
                </div>

                <div className="p-gutter-md rounded-xl border border-outline bg-surface flex flex-col gap-2">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Team Access Overview
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <span className="font-body text-body-sm text-deep-navy">
                      <strong className="font-label tabular-nums">{activeMembersCount}</strong>{' '}
                      Active Members
                    </span>
                    <span className="font-body text-body-sm text-deep-navy">
                      <strong className="font-label tabular-nums">{adminManagersCount}</strong>{' '}
                      Admins &amp; Managers
                    </span>
                    <span className="font-body text-body-sm text-deep-navy">
                      <strong className="font-label tabular-nums">{editorsCount}</strong> Members
                    </span>
                    <span className="font-body text-body-sm text-deep-navy">
                      <strong className="font-label tabular-nums">{pendingInvitesCount}</strong>{' '}
                      Pending Invites
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                <div className="p-3 rounded-lg bg-surface border border-outline flex items-start gap-2">
                  <span
                    className="material-symbols-outlined text-title-md text-success shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span className="font-body text-body-sm text-deep-navy">
                    Backend-enforced role-based access control
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-outline flex items-start gap-2">
                  <span
                    className="material-symbols-outlined text-title-md text-success shrink-0"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <span className="font-body text-body-sm text-deep-navy">
                    Strict workspace data isolation
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-outline flex items-start gap-2">
                  <span
                    className="material-symbols-outlined text-title-md text-success shrink-0"
                    aria-hidden="true"
                  >
                    history
                  </span>
                  <span className="font-body text-body-sm text-deep-navy">
                    Administrative audit logging active
                  </span>
                </div>
              </div>
            </SectionReveal>

            {/* SECTION 6: WORKSPACE LIFECYCLE */}
            <SectionReveal
              id="section-lifecycle"
              className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md scroll-mt-24"
            >
              <div className="pb-gutter-sm border-b border-outline">
                <h2 className="font-title text-title-lg text-deep-navy">Workspace Lifecycle</h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Manage important actions related to the status and lifecycle of your workspace.
                </p>
              </div>

              <div className="p-gutter-md rounded-xl bg-surface border border-outline flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-md text-deep-navy">
                    Workspace Status: Active
                  </span>
                  <span className="font-body text-body-sm text-on-surface-secondary">
                    Created Aug 12, 2026 · Workspace ID: {activeWorkspace.id}
                  </span>
                </div>
                <span className="font-label text-label-sm text-success">
                  Operational
                </span>
              </div>

              <div className="p-gutter-md rounded-xl border border-warning/40 bg-warning-soft/50 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-deep-navy">Archive Workspace</h3>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Workspace becomes inactive and members lose normal access. Scheduled publishing
                    jobs are paused and data is retained per workspace retention policy.
                  </p>
                </div>
                <MotionButton
                  variant="secondary"
                  disabled={!canLifecycle}
                  onClick={handleRequestArchive}
                  className="border-warning/50 text-warning hover:bg-warning-soft"
                >
                  {canLifecycle ? 'Archive Workspace' : 'Org Admin Required'}
                </MotionButton>
              </div>

              <div className="p-gutter-md rounded-xl border border-error/40 bg-error-soft/50 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-error">Delete Workspace</h3>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Permanently removes workspace data, media, social connections, and schedules.
                    Individual member SOCIALYX accounts are not deleted. Requires Organization Admin
                    or Super Admin authorization.
                  </p>
                </div>
                <MotionButton
                  variant="danger"
                  disabled={!canLifecycle}
                  onClick={() => {
                    setDeleteConfirmInput('');
                    setDeleteModalOpen(true);
                  }}
                >
                  {canLifecycle ? 'Delete Workspace' : 'Org Admin Required'}
                </MotionButton>
              </div>
            </SectionReveal>
          </div>
        </div>
      </div>

      {/* ===================================================================
          ANIMATED CONFIRMATION MODAL (Logo Removal, Time Zone, Archive)
          =================================================================== */}
      <MotionModal
        open={Boolean(simpleModal)}
        onClose={() => setSimpleModal(null)}
        labelledBy="simple-modal-title"
      >
        {simpleModal && (
          <>
            <h2 id="simple-modal-title" className="font-title text-title-lg text-deep-navy">
              {simpleModal.title}
            </h2>
            <p className="font-body text-body-sm text-on-surface-secondary">{simpleModal.desc}</p>
            <div className="flex items-center justify-end gap-gutter-sm pt-2 border-t border-outline">
              <MotionButton variant="secondary" onClick={() => setSimpleModal(null)}>
                Cancel
              </MotionButton>
              <MotionButton
                variant={simpleModal.tone === 'warning' ? 'danger' : 'primary'}
                onClick={() => {
                  simpleModal.onConfirm();
                  setSimpleModal(null);
                }}
              >
                {simpleModal.confirmLabel}
              </MotionButton>
            </div>
          </>
        )}
      </MotionModal>

      {/* ===================================================================
          ANIMATED DELETE WORKSPACE MODAL
          =================================================================== */}
      <MotionModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        labelledBy="delete-modal-title"
      >
        <h2 id="delete-modal-title" className="font-title text-title-lg text-error">
          Delete Workspace?
        </h2>
        <p className="font-body text-body-sm text-on-surface-secondary">
          Deleting this workspace may permanently remove its workspace data and associated
          resources. This action cannot be reversed once completed.
        </p>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="delete-confirm-input"
            className="font-label text-label-sm text-deep-navy"
          >
            Type <strong>{activeWorkspace.name}</strong> to confirm
          </label>
          <input
            id="delete-confirm-input"
            type="text"
            value={deleteConfirmInput}
            onChange={(e) => setDeleteConfirmInput(e.target.value)}
            placeholder={activeWorkspace.name}
            className="h-10 rounded-lg border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-error focus:outline-none focus-visible:ring-2 focus-visible:ring-error"
          />
        </div>
        <div className="flex items-center justify-end gap-gutter-sm pt-2 border-t border-outline">
          <MotionButton variant="secondary" onClick={() => setDeleteModalOpen(false)}>
            Cancel
          </MotionButton>
          <MotionButton
            variant="danger"
            disabled={deleteConfirmInput.trim() !== activeWorkspace.name}
            onClick={() => {
              setDeleteModalOpen(false);
              showToast('Workspace deletion requires backend Owner verification');
            }}
          >
            Delete Workspace
          </MotionButton>
        </div>
      </MotionModal>
    </AppShell>
  );
}
