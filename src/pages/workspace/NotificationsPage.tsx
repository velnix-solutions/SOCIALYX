import React, { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { useAppState } from '../../context/AppStateContext';
import type { AppRoute } from '../../types';

type NotificationCategory = 'Publishing' | 'Integrations' | 'Content' | 'Team' | 'System';
type NotificationGroup = 'Today' | 'Yesterday' | 'Earlier';

interface InboxNotification {
  id: string;
  group: NotificationGroup;
  category: NotificationCategory;
  icon: string;
  tone: string;
  unread: boolean;
  title: string;
  desc: string;
  entity: string;
  time: string;
  order: number;
  actionLabel: string;
  actionRoute: AppRoute;
}

const INITIAL_INBOX_NOTIFICATIONS: InboxNotification[] = [
  {
    id: 'ntf_1',
    group: 'Today',
    category: 'Publishing',
    icon: 'error',
    tone: 'bg-error-soft text-error',
    unread: true,
    title: 'Publishing failed for "Winter Retail Lookbook"',
    desc: 'Facebook Page OAuth authorization expired. Reauthorize Nova Retail Page before retrying job_9011.',
    entity: 'Facebook · Nova Retail Page · Ref: job_9011',
    time: '2 hours ago',
    order: 1,
    actionLabel: 'View Publishing Details',
    actionRoute: '/publishing',
  },
  {
    id: 'ntf_2',
    group: 'Today',
    category: 'Integrations',
    icon: 'link_off',
    tone: 'bg-warning-soft text-warning',
    unread: true,
    title: 'Facebook account connection requires reauthorization',
    desc: 'Nova Retail Page token expired on Dec 16. Scheduled posts and analytics sync for this account are paused.',
    entity: 'Social Accounts · Nova Retail Page',
    time: '2 hours ago',
    order: 2,
    actionLabel: 'Manage Social Account',
    actionRoute: '/social-accounts',
  },
  {
    id: 'ntf_3',
    group: 'Today',
    category: 'Content',
    icon: 'auto_awesome',
    tone: 'bg-light-blue text-primary',
    unread: true,
    title: 'AI content generation complete for "Q4 Analytics Benchmarks"',
    desc: 'Three LinkedIn carousel caption variants and CTA options are ready for editorial review.',
    entity: 'AI Content Studio · Acme Cloud',
    time: '4 hours ago',
    order: 3,
    actionLabel: 'Open Generated Content',
    actionRoute: '/content-studio',
  },
  {
    id: 'ntf_4',
    group: 'Yesterday',
    category: 'Publishing',
    icon: 'check_circle',
    tone: 'bg-success-soft text-success',
    unread: false,
    title: 'Scheduled post "Design System Token Reel" was published',
    desc: 'Confirmed publication to Instagram (@velnix.studio) with media ID ig_media_1804920184.',
    entity: 'Instagram · @velnix.studio',
    time: 'Yesterday · 2:00 PM PST',
    order: 4,
    actionLabel: 'View Publishing History',
    actionRoute: '/publishing',
  },
  {
    id: 'ntf_5',
    group: 'Yesterday',
    category: 'Team',
    icon: 'person_add',
    tone: 'bg-light-blue text-primary',
    unread: false,
    title: 'Team invitation accepted by Jordan Lee',
    desc: 'Jordan Lee joined Acme Marketing workspace with Editor permissions.',
    entity: 'Team Management · Editor Role',
    time: 'Yesterday · 11:20 AM PST',
    order: 5,
    actionLabel: 'Manage Team',
    actionRoute: '/team',
  },
  {
    id: 'ntf_6',
    group: 'Earlier',
    category: 'System',
    icon: 'settings',
    tone: 'bg-surface-secondary text-deep-navy',
    unread: false,
    title: 'Workspace timezone and default approval policy updated',
    desc: 'Default publishing timezone set to America/Los_Angeles by Alex Morgan.',
    entity: 'Workspace Settings · Audit Log',
    time: 'Dec 14 · 4:15 PM PST',
    order: 6,
    actionLabel: 'View Workspace Settings',
    actionRoute: '/settings/workspace',
  },
];

const GROUPS: NotificationGroup[] = ['Today', 'Yesterday', 'Earlier'];

export function NotificationsPage() {
  const { markAllNotificationsRead, navigate, showToast } = useAppState();

  const [notifications, setNotifications] = useState<InboxNotification[]>(
    INITIAL_INBOX_NOTIFICATIONS
  );
  const [catTab, setCatTab] = useState<'all' | 'unread' | NotificationCategory>('all');
  const [readFilter, setReadFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeId, setActiveId] = useState<string | null>(null);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncedLabel, setLastSyncedLabel] = useState('Updated Dec 18, 10:05 AM PST');

  // Preferences state
  const [prefCategories, setPrefCategories] = useState({
    publishing: true,
    accounts: true,
    content: true,
    team: true,
    system: true,
  });
  const [prefInApp, setPrefInApp] = useState(true);
  const [prefEmail, setPrefEmail] = useState(true);
  const [prefFrequency, setPrefFrequency] = useState<'immediate' | 'digest' | 'disabled'>(
    'immediate'
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (prefsOpen) setPrefsOpen(false);
      else if (activeId) setActiveId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeId, prefsOpen]);

  const summary = useMemo(() => {
    const unread = notifications.filter((n) => n.unread).length;
    const publishing = notifications.filter((n) => n.category === 'Publishing').length;
    const accounts = notifications.filter((n) => n.category === 'Integrations').length;
    const workspace = notifications.filter(
      (n) => n.category === 'Team' || n.category === 'System' || n.category === 'Content'
    ).length;

    return {
      all: notifications.length,
      unread,
      publishing,
      accounts,
      workspace,
    };
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = notifications.filter((n) => {
      if (catTab === 'unread' && !n.unread) return false;
      if (catTab !== 'all' && catTab !== 'unread' && n.category !== catTab) return false;
      if (readFilter === 'unread' && !n.unread) return false;
      if (readFilter === 'read' && n.unread) return false;
      if (q && !`${n.title} ${n.desc} ${n.entity} ${n.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => (sortOrder === 'oldest' ? b.order - a.order : a.order - b.order));
    return sorted;
  }, [catTab, notifications, readFilter, searchQuery, sortOrder]);

  const activeNotification = useMemo(
    () => notifications.find((n) => n.id === activeId) ?? null,
    [activeId, notifications]
  );

  const handleToggleRead = (id: string) => {
    const target = notifications.find((n) => n.id === id);
    if (!target) return;
    const nextUnread = !target.unread;
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: nextUnread } : n))
    );
    showToast(nextUnread ? 'Marked as unread' : 'Marked as read');
  };

  const handleArchive = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    if (activeId === id) setActiveId(null);
    showToast('Notification archived');
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    markAllNotificationsRead();
    showToast('All notifications marked as read');
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setLastSyncedLabel('Updated Dec 18, 10:08 AM PST');
      showToast('Notification inbox synchronized');
    }, 400);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setReadFilter('all');
    setCatTab('all');
  };

  const categoryTabs: {
    id: 'all' | 'unread' | NotificationCategory;
    label: string;
    count?: number;
  }[] = [
    { id: 'all', label: 'All', count: summary.all },
    { id: 'unread', label: 'Unread', count: summary.unread },
    { id: 'Publishing', label: 'Publishing' },
    { id: 'Integrations', label: 'Integrations' },
    { id: 'Content', label: 'Content' },
    { id: 'Team', label: 'Team' },
    { id: 'System', label: 'System' },
  ];

  const isFilteredEmpty =
    Boolean(searchQuery.trim()) || catTab !== 'all' || readFilter !== 'all';

  return (
    <AppShell title="Notifications" section="Workspace">
      <div className="flex flex-col gap-gutter-lg pb-12">
        {/* 1. PAGE HEADER */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-deep-navy truncate max-w-full">
                Notifications
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-light-blue px-gutter-sm py-1 text-primary-hover whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  schedule
                </span>
                <span className="font-label text-label-sm">{lastSyncedLabel}</span>
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-secondary">
              Stay up to date with publishing activity, account health, and important workspace
              updates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0 transition-colors"
            >
              <span
                className={`material-symbols-outlined text-title-md text-primary ${
                  refreshing ? 'animate-spin' : ''
                }`}
                aria-hidden="true"
              >
                sync
              </span>
              <span className="font-label text-label-md">Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setPrefsOpen(true)}
              className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0 transition-colors"
            >
              <span
                className="material-symbols-outlined text-title-md text-on-surface-secondary"
                aria-hidden="true"
              >
                tune
              </span>
              <span className="font-label text-label-md">Preferences</span>
            </button>
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0 transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                done_all
              </span>
              <span className="font-label text-label-md">Mark All as Read</span>
            </button>
          </div>
        </section>

        {/* 2. FOUR COMPACT SUMMARY CARDS */}
        <section
          aria-label="Notification summary"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
        >
          <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Unread
              </span>
              <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                {summary.unread}
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary">
                Require your attention.
              </span>
            </div>
            <span className="w-10 h-10 rounded-lg bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                mark_email_unread
              </span>
            </span>
          </div>

          <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Publishing Alerts
              </span>
              <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                {summary.publishing}
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary">
                Publishing activity and results.
              </span>
            </div>
            <span className="w-10 h-10 rounded-lg bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                send
              </span>
            </span>
          </div>

          <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Account Alerts
              </span>
              <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                {summary.accounts}
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary">
                Connections and permissions.
              </span>
            </div>
            <span className="w-10 h-10 rounded-lg bg-warning-soft text-warning inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                link
              </span>
            </span>
          </div>

          <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Workspace Updates
              </span>
              <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                {summary.workspace}
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary">
                Important workspace activity.
              </span>
            </div>
            <span className="w-10 h-10 rounded-lg bg-surface-secondary text-deep-navy inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                groups
              </span>
            </span>
          </div>
        </section>

        {/* 3. NOTIFICATION TOOLBAR & FILTERS */}
        <section
          aria-label="Notification filters"
          className="bg-surface-card border border-outline rounded-xl p-gutter-md flex flex-col gap-gutter-md"
        >
          <div
            role="tablist"
            aria-label="Notification categories"
            className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-outline"
          >
            {categoryTabs.map((tab) => {
              const active = catTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCatTab(tab.id)}
                  className={`min-h-[40px] px-3 rounded-lg font-label text-label-md whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                    active
                      ? 'bg-light-blue text-primary'
                      : 'text-on-surface-secondary hover:bg-surface hover:text-deep-navy'
                  }`}
                >
                  {tab.label}
                  {tab.count !== undefined ? ` (${tab.count})` : ''}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
            <div className="relative">
              <span
                className="material-symbols-outlined text-on-surface-secondary text-title-md absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notifications..."
                aria-label="Search notifications"
                className="w-full h-10 rounded border border-outline bg-surface pl-10 pr-3 text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <select
              value={readFilter}
              onChange={(e) => setReadFilter(e.target.value as 'all' | 'unread' | 'read')}
              aria-label="Filter by read status"
              className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="all">Read Status: All</option>
              <option value="unread">Unread Only</option>
              <option value="read">Read Only</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              aria-label="Sort notifications"
              className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
            </select>

            <button
              type="button"
              onClick={handleResetFilters}
              className="min-h-[40px] px-3 rounded border border-outline bg-surface text-deep-navy hover:bg-surface-secondary font-label text-label-sm whitespace-nowrap transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* 4. GROUPED NOTIFICATION INBOX */}
        <section
          aria-label="Notification inbox"
          className="bg-surface-card border border-outline rounded-xl overflow-hidden flex flex-col"
        >
          {filteredNotifications.length === 0 ? (
            <div className="p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-sm">
              <span className="w-14 h-14 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  notifications_off
                </span>
              </span>
              <h2 className="font-title text-title-lg text-deep-navy">
                {catTab === 'unread' && !searchQuery.trim()
                  ? 'No unread notifications.'
                  : isFilteredEmpty
                    ? 'No notifications found.'
                    : "You're all caught up."}
              </h2>
              <p className="font-body text-body-sm text-on-surface-secondary max-w-md">
                {catTab === 'unread' && !searchQuery.trim()
                  ? "You've reviewed all your notifications."
                  : isFilteredEmpty
                    ? 'Try changing your search or adjusting your filters.'
                    : 'New updates will appear here as activity happens across your workspace.'}
              </p>
              {isFilteredEmpty && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-col divide-y divide-outline">
                {GROUPS.map((grp) => {
                  const items = filteredNotifications.filter((n) => n.group === grp);
                  if (items.length === 0) return null;
                  return (
                    <div key={grp} className="flex flex-col">
                      <div className="px-gutter-lg py-2.5 bg-surface border-b border-outline">
                        <span className="font-label text-label-sm text-on-surface-secondary uppercase tracking-wide">
                          {grp}
                        </span>
                      </div>
                      <div className="divide-y divide-outline">
                        {items.map((n) => (
                          <article
                            key={n.id}
                            className={`p-gutter-md md:px-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md transition-colors ${
                              n.unread
                                ? 'bg-light-blue/50 hover:bg-light-blue'
                                : 'bg-surface-card hover:bg-surface'
                            }`}
                          >
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => setActiveId(n.id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setActiveId(n.id);
                                }
                              }}
                              className="flex items-start gap-gutter-sm min-w-0 flex-1 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                            >
                              <span
                                className={`w-10 h-10 rounded-lg ${n.tone} inline-flex items-center justify-center shrink-0 mt-0.5`}
                              >
                                <span
                                  className="material-symbols-outlined text-title-md"
                                  aria-hidden="true"
                                >
                                  {n.icon}
                                </span>
                              </span>
                              <div className="flex flex-col gap-1 min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  {n.unread && (
                                    <>
                                      <span
                                        className="w-2 h-2 rounded-full bg-primary shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span className="rounded px-1.5 py-0.5 bg-light-blue border border-soft-blue text-primary-hover font-label text-label-sm shrink-0">
                                        Unread
                                      </span>
                                    </>
                                  )}
                                  <h3
                                    className={`text-balance ${
                                      n.unread
                                        ? 'font-title text-title-md text-deep-navy'
                                        : 'font-body text-body-md text-deep-navy'
                                    }`}
                                  >
                                    {n.title}
                                  </h3>
                                </div>
                                <p className="font-body text-body-sm text-on-surface-secondary">
                                  {n.desc}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                  <span className="font-label text-label-sm text-primary-hover">
                                    {n.entity}
                                  </span>
                                  <span className="font-label text-label-sm text-on-surface-secondary">
                                    · {n.time}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => navigate(n.actionRoute)}
                                className="min-h-[40px] px-3 rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface inline-flex items-center font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                              >
                                {n.actionLabel}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleRead(n.id)}
                                className="min-h-[40px] px-3 rounded border border-outline bg-surface text-deep-navy hover:bg-surface-secondary font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                              >
                                {n.unread ? 'Mark Read' : 'Mark Unread'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleArchive(n.id)}
                                aria-label="Archive notification"
                                className="w-10 h-10 rounded border border-outline bg-surface-card text-on-surface-secondary hover:text-deep-navy inline-flex items-center justify-center shrink-0 transition-colors"
                              >
                                <span
                                  className="material-symbols-outlined text-title-md"
                                  aria-hidden="true"
                                >
                                  archive
                                </span>
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-gutter-md border-t border-outline bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                  Showing {filteredNotifications.length} of {notifications.length} active
                  notifications
                </span>
                <button
                  type="button"
                  onClick={() => showToast('All available notifications are loaded')}
                  className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm whitespace-nowrap shrink-0"
                >
                  Load Earlier Notifications
                </button>
              </div>
            </>
          )}
        </section>
      </div>

      {/* ===================================================================
          NOTIFICATION DETAIL DRAWER
          =================================================================== */}
      {activeNotification && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveId(null);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            className="w-full max-w-lg bg-surface-card h-full border-l border-outline flex flex-col justify-between overflow-y-auto shadow-2xl"
          >
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-2 pb-gutter-sm border-b border-outline">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-label text-label-sm text-primary-hover">
                    {activeNotification.category} ·{' '}
                    {activeNotification.unread ? 'Unread' : 'Read'}
                  </span>
                  <h2 id="drawer-title" className="font-title text-title-lg text-deep-navy">
                    {activeNotification.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  aria-label="Close notification details"
                  className="w-10 h-10 rounded border border-outline inline-flex items-center justify-center text-on-surface-secondary hover:text-deep-navy shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <div className="p-gutter-md rounded-xl bg-surface border border-outline flex flex-col gap-2">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Event Description
                </span>
                <p className="font-body text-body-md text-deep-navy">{activeNotification.desc}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">
                    Related Entity
                  </span>
                  <span className="font-label text-label-md text-deep-navy">
                    {activeNotification.entity}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">
                    Timestamp
                  </span>
                  <span className="font-label text-label-md text-deep-navy">
                    {activeNotification.time}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-gutter-md border-t border-outline bg-surface flex flex-wrap items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleToggleRead(activeNotification.id)}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm whitespace-nowrap shrink-0"
              >
                {activeNotification.unread ? 'Mark as Read' : 'Mark as Unread'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetRoute = activeNotification.actionRoute;
                  setActiveId(null);
                  navigate(targetRoute);
                }}
                className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center font-label text-label-sm whitespace-nowrap shrink-0"
              >
                {activeNotification.actionLabel}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ===================================================================
          NOTIFICATION PREFERENCES DRAWER
          =================================================================== */}
      {prefsOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPrefsOpen(false);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="prefs-title"
            className="w-full max-w-md bg-surface-card h-full border-l border-outline flex flex-col justify-between overflow-y-auto shadow-2xl"
          >
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-2 pb-gutter-sm border-b border-outline">
                <div>
                  <h2 id="prefs-title" className="font-title text-title-lg text-deep-navy">
                    Notification Preferences
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Choose which workspace events you want to be notified about.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPrefsOpen(false)}
                  aria-label="Close preferences"
                  className="w-10 h-10 rounded border border-outline inline-flex items-center justify-center text-on-surface-secondary hover:text-deep-navy shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-deep-navy">Event Categories</span>
                {(
                  [
                    ['publishing', 'Publishing Updates'],
                    ['accounts', 'Social Account Alerts'],
                    ['content', 'Content & AI Tasks'],
                    ['team', 'Team Activity'],
                    ['system', 'Workspace & System Notices'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="p-3 rounded-lg bg-surface border border-outline flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="font-body text-body-sm text-deep-navy">{label}</span>
                    <input
                      type="checkbox"
                      checked={prefCategories[key]}
                      onChange={(e) =>
                        setPrefCategories((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="rounded border-outline text-primary focus:ring-primary"
                    />
                  </label>
                ))}
              </div>

              <div className="flex flex-col gap-gutter-sm pt-2 border-t border-outline">
                <span className="font-label text-label-md text-deep-navy">
                  Delivery Channels &amp; Frequency
                </span>
                <label className="inline-flex items-center gap-2 text-body-sm text-deep-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefInApp}
                    onChange={(e) => setPrefInApp(e.target.checked)}
                    className="rounded border-outline text-primary focus:ring-primary"
                  />
                  In-app notifications
                </label>
                <label className="inline-flex items-center gap-2 text-body-sm text-deep-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={prefEmail}
                    onChange={(e) => setPrefEmail(e.target.checked)}
                    className="rounded border-outline text-primary focus:ring-primary"
                  />
                  Email notifications
                </label>
                <label className="flex flex-col gap-1 pt-1">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Email Frequency
                  </span>
                  <select
                    value={prefFrequency}
                    onChange={(e) =>
                      setPrefFrequency(e.target.value as 'immediate' | 'digest' | 'disabled')
                    }
                    className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <option value="immediate">Immediate notifications</option>
                    <option value="digest">Daily digest</option>
                    <option value="disabled">Disabled</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="p-gutter-md border-t border-outline bg-surface flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPrefsOpen(false)}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrefsOpen(false);
                  showToast('Notification preferences saved');
                }}
                className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm"
              >
                Save Changes
              </button>
            </div>
          </aside>
        </div>
      )}
    </AppShell>
  );
}
