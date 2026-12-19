import React, { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { CalendarThumb, PlatformIcon } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';

type PublishingStatus =
  | 'Scheduled'
  | 'Publishing'
  | 'Published'
  | 'Failed'
  | 'Needs Attention'
  | 'Cancelled';

interface AttemptHistoryEntry {
  num: number;
  label: string;
  time: string;
  detail: string;
}

interface PublishingJob {
  id: string;
  title: string;
  brand: string;
  type: string;
  platform: string;
  account: string;
  scheduledFor: string;
  scheduledTs: number;
  createdOrder: number;
  updatedOrder: number;
  status: PublishingStatus;
  attempts: number;
  maxAttempts: number;
  lastUpdated: string;
  thumb: 'carousel' | 'video' | 'card';
  version: string;
  copy: string;
  errorCategory?: string;
  errorSummary?: string;
  retryEligible?: boolean;
  extId?: string;
  confirmedAt?: string;
  history: AttemptHistoryEntry[];
}

interface PublishingActivityEvent {
  id: string;
  icon: string;
  tone: string;
  title: string;
  meta: string;
  status: PublishingStatus;
}

const INITIAL_JOBS: PublishingJob[] = [
  {
    id: 'job_9014',
    title: 'Product Launch Announcement',
    brand: 'Acme Cloud',
    type: 'Carousel',
    platform: 'LinkedIn',
    account: '@acme-cloud',
    scheduledFor: 'Dec 18 · 10:30 AM PST',
    scheduledTs: Date.parse('2026-12-18T10:30:00-08:00'),
    createdOrder: 6,
    updatedOrder: 5,
    status: 'Scheduled',
    attempts: 0,
    maxAttempts: 3,
    lastUpdated: '14 mins ago',
    thumb: 'carousel',
    version: 'v3 · Locked',
    copy: 'Introducing real-time AI trend intelligence directly inside your publishing workflow.',
    history: [
      {
        num: 0,
        label: 'Scheduled',
        time: 'Dec 18, 9:00 AM PST',
        detail: 'Job queued in outbox for scheduled execution.',
      },
    ],
  },
  {
    id: 'job_9013',
    title: 'Weekend Flash Offer',
    brand: 'Nova Retail',
    type: 'Single Image',
    platform: 'Facebook',
    account: 'Nova Retail Page',
    scheduledFor: 'Dec 19 · 12:00 PM PST',
    scheduledTs: Date.parse('2026-12-19T12:00:00-08:00'),
    createdOrder: 5,
    updatedOrder: 4,
    status: 'Scheduled',
    attempts: 0,
    maxAttempts: 3,
    lastUpdated: '1 hour ago',
    thumb: 'card',
    version: 'v1 · Locked',
    copy: '48-hour member preview for our winter essentials.',
    history: [
      {
        num: 0,
        label: 'Scheduled',
        time: 'Dec 18, 8:45 AM PST',
        detail: 'Accepted schedule waiting for execution.',
      },
    ],
  },
  {
    id: 'job_9012',
    title: 'AI Content Studio Walkthrough',
    brand: 'Velnix Studio',
    type: 'Video / Reel',
    platform: 'Instagram',
    account: '@velnix.studio',
    scheduledFor: 'Dec 18 · 10:00 AM PST',
    scheduledTs: Date.parse('2026-12-18T10:00:00-08:00'),
    createdOrder: 4,
    updatedOrder: 6,
    status: 'Publishing',
    attempts: 1,
    maxAttempts: 3,
    lastUpdated: 'Just now',
    thumb: 'video',
    version: 'v2 · Locked',
    copy: 'Turn trend signals into ready-to-publish Reels in minutes.',
    history: [
      {
        num: 1,
        label: 'In Progress',
        time: 'Dec 18, 10:00 AM PST',
        detail: 'Worker uploading media container to Meta Graph API.',
      },
    ],
  },
  {
    id: 'job_9011',
    title: 'Winter Retail Lookbook',
    brand: 'Nova Retail',
    type: 'Single Image',
    platform: 'Facebook',
    account: 'Nova Retail Page',
    scheduledFor: 'Dec 16 · 11:00 AM PST',
    scheduledTs: Date.parse('2026-12-16T11:00:00-08:00'),
    createdOrder: 3,
    updatedOrder: 3,
    status: 'Failed',
    attempts: 2,
    maxAttempts: 3,
    lastUpdated: '2 hours ago',
    thumb: 'card',
    version: 'v2 · Locked',
    errorCategory: 'Authorization expired',
    errorSummary:
      'Facebook Page OAuth authorization expired. Reauthorize the account before retrying.',
    retryEligible: true,
    copy: 'Explore our curated winter collection with sustainable packaging.',
    history: [
      {
        num: 2,
        label: 'Failed',
        time: 'Dec 16, 11:05 AM PST',
        detail: 'Authorization expired (Meta OAuth token invalid). Retry paused pending reauthorization.',
      },
      {
        num: 1,
        label: 'Failed',
        time: 'Dec 16, 11:00 AM PST',
        detail: 'Platform returned 401 Unauthorized.',
      },
    ],
  },
  {
    id: 'job_9010',
    title: 'Design System Token Reel',
    brand: 'Velnix Studio',
    type: 'Video / Reel',
    platform: 'Instagram',
    account: '@velnix.studio',
    scheduledFor: 'Dec 15 · 2:00 PM PST',
    scheduledTs: Date.parse('2026-12-15T14:00:00-08:00'),
    createdOrder: 2,
    updatedOrder: 2,
    status: 'Published',
    attempts: 1,
    maxAttempts: 3,
    lastUpdated: 'Dec 15',
    thumb: 'video',
    version: 'v1 · Locked',
    extId: 'ig_media_1804920184',
    confirmedAt: 'Dec 15, 2026 at 2:00:04 PM PST',
    copy: 'Behind the scenes of building a scalable white-and-electric-blue UI system.',
    history: [
      {
        num: 1,
        label: 'Published',
        time: 'Dec 15, 2:00 PM PST',
        detail: 'Platform confirmed publication (Duration: 2.1s).',
      },
    ],
  },
  {
    id: 'job_9009',
    title: 'Q4 Analytics Benchmarks',
    brand: 'Acme Cloud',
    type: 'Carousel',
    platform: 'LinkedIn',
    account: '@acme-cloud',
    scheduledFor: 'Dec 14 · 9:30 AM PST',
    scheduledTs: Date.parse('2026-12-14T09:30:00-08:00'),
    createdOrder: 1,
    updatedOrder: 1,
    status: 'Published',
    attempts: 1,
    maxAttempts: 3,
    lastUpdated: 'Dec 14',
    thumb: 'carousel',
    version: 'v2 · Locked',
    extId: 'urn:li:share:72910482',
    confirmedAt: 'Dec 14, 2026 at 9:30:02 AM PST',
    copy: 'How B2B marketing teams cut reporting overhead by 40% using automated social attribution.',
    history: [
      {
        num: 1,
        label: 'Published',
        time: 'Dec 14, 9:30 AM PST',
        detail: 'Platform confirmed publication (Duration: 2.7s).',
      },
    ],
  },
];

const INITIAL_ACTIVITY: PublishingActivityEvent[] = [
  {
    id: 'ev-1',
    icon: 'sync',
    tone: 'text-info bg-info-soft',
    title: 'AI Content Studio Walkthrough',
    meta: 'Instagram (@velnix.studio) · Just now',
    status: 'Publishing',
  },
  {
    id: 'ev-2',
    icon: 'error',
    tone: 'text-error bg-error-soft',
    title: 'Winter Retail Lookbook',
    meta: 'Facebook (Nova Retail Page) · 2 hours ago',
    status: 'Failed',
  },
  {
    id: 'ev-3',
    icon: 'check_circle',
    tone: 'text-success bg-success-soft',
    title: 'Design System Token Reel',
    meta: 'Instagram (@velnix.studio) · Dec 15',
    status: 'Published',
  },
  {
    id: 'ev-4',
    icon: 'check_circle',
    tone: 'text-success bg-success-soft',
    title: 'Q4 Analytics Benchmarks',
    meta: 'LinkedIn (@acme-cloud) · Dec 14',
    status: 'Published',
  },
];

function getStatusBadgeClass(status: PublishingStatus): string {
  if (status === 'Published') return 'bg-success-soft text-success';
  if (status === 'Scheduled') return 'bg-light-blue text-primary';
  if (status === 'Publishing') return 'bg-info-soft text-primary-hover';
  if (status === 'Failed') return 'bg-error-soft text-error';
  if (status === 'Needs Attention') return 'bg-warning-soft text-warning';
  return 'bg-surface-secondary text-on-surface-secondary';
}

export function PublishingCenterPage() {
  const { user, brands, calendarPosts, socialAccounts, navigate, showToast } = useAppState();

  const [jobs, setJobs] = useState<PublishingJob[]>(INITIAL_JOBS);
  const [activityFeed, setActivityFeed] = useState<PublishingActivityEvent[]>(INITIAL_ACTIVITY);
  const [statusTab, setStatusTab] = useState<'all' | PublishingStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'scheduled' | 'newest' | 'oldest' | 'updated'>('scheduled');

  const [activeDrawerId, setActiveDrawerId] = useState<string | null>(null);
  const [pendingRetryId, setPendingRetryId] = useState<string | null>(null);
  const [pendingCancelId, setPendingCancelId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Sync any newly added user-created non-draft calendar posts into the publishing queue
  const allJobs = useMemo(() => {
    const customJobs: PublishingJob[] = calendarPosts
      .filter((p) => !p.id.startsWith('cal-') && p.status !== 'Draft')
      .map((p, idx) => {
        const matchedAccount = socialAccounts.find(
          (a) => a.platform.toLowerCase() === p.platform.toLowerCase()
        );
        const mappedStatus: PublishingStatus =
          p.status === 'Published'
            ? 'Published'
            : p.status === 'Publishing'
              ? 'Publishing'
              : p.status === 'Failed'
                ? 'Failed'
                : 'Scheduled';
        return {
          id: `job_${p.id}`,
          title: p.title,
          brand: p.brand,
          type: p.type || 'Single Image',
          platform: p.platform,
          account: matchedAccount?.handle || `@${p.brand.toLowerCase().replace(/\s+/g, '-')}`,
          scheduledFor: `${p.date} · ${p.timeLabel}`,
          scheduledTs: Date.parse(`${p.date}T${p.time || '09:00'}:00`) || Date.now() + idx * 1000,
          createdOrder: 100 + idx,
          updatedOrder: 100 + idx,
          status: mappedStatus,
          attempts: mappedStatus === 'Published' ? 1 : 0,
          maxAttempts: 3,
          lastUpdated: 'Just now',
          thumb: p.thumb,
          version: p.version || 'v1 · Locked',
          copy: p.copy,
          history: p.history.map((entry, hIdx) => ({
            num: hIdx,
            label: mappedStatus,
            time: p.date,
            detail: entry,
          })),
        };
      });
    return [...customJobs, ...jobs];
  }, [calendarPosts, jobs, socialAccounts]);

  // Escape key dismissal for modals and drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (pendingRetryId) {
        setPendingRetryId(null);
      } else if (pendingCancelId) {
        setPendingCancelId(null);
      } else if (activeDrawerId) {
        setActiveDrawerId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDrawerId, pendingCancelId, pendingRetryId]);

  const counts = useMemo(() => {
    const scheduled = allJobs.filter((j) => j.status === 'Scheduled').length;
    const publishing = allJobs.filter((j) => j.status === 'Publishing').length;
    const published = allJobs.filter((j) => j.status === 'Published').length;
    const failed = allJobs.filter((j) => j.status === 'Failed').length;
    const cancelled = allJobs.filter((j) => j.status === 'Cancelled').length;
    const attention = allJobs.filter(
      (j) => j.status === 'Failed' || j.status === 'Needs Attention'
    ).length;
    const totalAttempts = allJobs.reduce((sum, j) => sum + j.attempts, 0);
    const denom = published + failed;
    const completionRate = denom > 0 ? `${((published / denom) * 100).toFixed(1)}%` : 'N/A';

    return {
      all: allJobs.length,
      Scheduled: scheduled,
      Publishing: publishing,
      Published: published,
      Failed: failed,
      Cancelled: cancelled,
      Attention: attention,
      totalAttempts,
      completionRate,
    };
  }, [allJobs]);

  const brandOptions = useMemo(() => {
    const set = new Set<string>(['Acme Cloud', 'Velnix Studio', 'Nova Retail']);
    allJobs.forEach((j) => set.add(j.brand));
    brands.forEach((b) => {
      if (b.status === 'Active') set.add(b.name);
    });
    return Array.from(set);
  }, [allJobs, brands]);

  const platformOptions = useMemo(() => {
    const set = new Set<string>(['LinkedIn', 'Instagram', 'Facebook']);
    allJobs.forEach((j) => set.add(j.platform));
    return Array.from(set);
  }, [allJobs]);

  const failedJobs = useMemo(
    () => allJobs.filter((j) => j.status === 'Failed' || j.status === 'Needs Attention'),
    [allJobs]
  );

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allJobs.filter((j) => {
      if (statusTab !== 'all' && j.status !== statusTab) return false;
      if (platformFilter !== 'all' && j.platform !== platformFilter) return false;
      if (brandFilter !== 'all' && j.brand !== brandFilter) return false;
      if (typeFilter !== 'all' && j.type !== typeFilter) return false;
      if (q) {
        const hay = `${j.title} ${j.brand} ${j.platform} ${j.account} ${j.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'scheduled') {
      sorted.sort((a, b) => b.scheduledTs - a.scheduledTs);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => b.createdOrder - a.createdOrder);
    } else if (sortBy === 'oldest') {
      sorted.sort((a, b) => a.createdOrder - b.createdOrder);
    } else if (sortBy === 'updated') {
      sorted.sort((a, b) => b.updatedOrder - a.updatedOrder);
    }
    return sorted;
  }, [allJobs, brandFilter, platformFilter, searchQuery, sortBy, statusTab, typeFilter]);

  const activeDrawerJob = useMemo(
    () => allJobs.find((j) => j.id === activeDrawerId) ?? null,
    [activeDrawerId, allJobs]
  );
  const retryTargetJob = useMemo(
    () => allJobs.find((j) => j.id === pendingRetryId) ?? null,
    [allJobs, pendingRetryId]
  );
  const cancelTargetJob = useMemo(
    () => allJobs.find((j) => j.id === pendingCancelId) ?? null,
    [allJobs, pendingCancelId]
  );

  const handleRefreshStatus = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      showToast('Synchronized publishing queue status');
    }, 400);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setPlatformFilter('all');
    setBrandFilter('all');
    setTypeFilter('all');
    setStatusTab('all');
    setSortBy('scheduled');
  };

  const handleConfirmRetry = () => {
    if (!retryTargetJob) return;
    const targetId = retryTargetJob.id;
    const nextAttempt = retryTargetJob.attempts + 1;

    setJobs((prev) =>
      prev.map((j) =>
        j.id === targetId
          ? {
              ...j,
              status: 'Publishing',
              attempts: j.attempts + 1,
              lastUpdated: 'Just now',
              updatedOrder: Date.now(),
              history: [
                {
                  num: j.attempts + 1,
                  label: 'Queued Retry',
                  time: 'Just now',
                  detail:
                    'Retry request accepted; verifying authorization and dispatching worker.',
                },
                ...j.history,
              ],
            }
          : j
      )
    );

    setActivityFeed((prev) => [
      {
        id: `ev-${Date.now()}`,
        icon: 'replay',
        tone: 'text-info bg-info-soft',
        title: retryTargetJob.title,
        meta: `${retryTargetJob.platform} (${retryTargetJob.account}) · Attempt ${nextAttempt} · Just now`,
        status: 'Publishing',
      },
      ...prev,
    ]);

    setPendingRetryId(null);
    showToast('Retry queued for execution');
  };

  const handleConfirmCancelJob = () => {
    if (!cancelTargetJob) return;
    const targetId = cancelTargetJob.id;

    setJobs((prev) =>
      prev.map((j) =>
        j.id === targetId
          ? {
              ...j,
              status: 'Cancelled',
              lastUpdated: 'Just now',
              updatedOrder: Date.now(),
              history: [
                {
                  num: 0,
                  label: 'Cancelled',
                  time: 'Just now',
                  detail: `Scheduled publishing job cancelled by ${user.fullName}.`,
                },
                ...j.history,
              ],
            }
          : j
      )
    );

    setActivityFeed((prev) => [
      {
        id: `ev-${Date.now()}`,
        icon: 'event_busy',
        tone: 'text-on-surface-secondary bg-surface-secondary',
        title: cancelTargetJob.title,
        meta: `${cancelTargetJob.platform} (${cancelTargetJob.account}) · Just now`,
        status: 'Cancelled',
      },
      ...prev,
    ]);

    setPendingCancelId(null);
    showToast('Scheduled publishing job cancelled');
  };

  const statusTabs: { id: 'all' | PublishingStatus; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'Scheduled', label: 'Scheduled', count: counts.Scheduled },
    { id: 'Publishing', label: 'Publishing', count: counts.Publishing },
    { id: 'Published', label: 'Published', count: counts.Published },
    { id: 'Failed', label: 'Failed', count: counts.Failed },
    { id: 'Cancelled', label: 'Cancelled', count: counts.Cancelled },
  ];

  const overviewCards = [
    {
      label: 'Scheduled',
      value: counts.Scheduled,
      sub: 'Waiting for scheduled time',
      icon: 'calendar_month',
      tone: 'bg-light-blue text-primary',
    },
    {
      label: 'Publishing',
      value: counts.Publishing,
      sub: 'Execution in progress',
      icon: 'pending',
      tone: 'bg-info-soft text-info',
    },
    {
      label: 'Published',
      value: counts.Published,
      sub: 'Confirmed publications',
      icon: 'check_circle',
      tone: 'bg-success-soft text-success',
    },
    {
      label: 'Failed',
      value: counts.Failed,
      sub: 'Failed publishing jobs',
      icon: 'error',
      tone: 'bg-error-soft text-error',
    },
    {
      label: 'Needs Attention',
      value: counts.Attention,
      sub: 'Action required',
      icon: 'warning',
      tone: 'bg-warning-soft text-warning',
    },
  ];

  return (
    <AppShell title="Publishing Center" section="Publishing">
      <div className="flex flex-col gap-gutter-lg pb-12">
        {/* 1. PAGE HEADER */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-deep-navy truncate max-w-full">
                Publishing Center
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-light-blue px-gutter-sm py-1 text-primary whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  bolt
                </span>
                <span className="font-label text-label-sm">Worker Queue Active</span>
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface-secondary">
              Monitor publishing activity, manage scheduled posts, and resolve publishing issues
              across your connected social accounts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={handleRefreshStatus}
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
              <span className="font-label text-label-md">Refresh Status</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/content-studio')}
              className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0 transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-md">Create Content</span>
            </button>
          </div>
        </section>

        {/* 2. FIVE PUBLISHING OVERVIEW CARDS */}
        <section
          aria-label="Publishing overview"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-gutter-md"
        >
          {overviewCards.map((card) => (
            <div
              key={card.label}
              className="bg-surface-card border border-outline rounded-lg p-gutter-md flex items-start justify-between gap-gutter-sm"
            >
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  {card.label}
                </span>
                <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                  {card.value}
                </span>
                <span className="font-body text-body-sm text-on-surface-secondary">
                  {card.sub}
                </span>
              </div>
              <span
                className={`w-10 h-10 rounded-lg ${card.tone} inline-flex items-center justify-center shrink-0`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {card.icon}
                </span>
              </span>
            </div>
          ))}
        </section>

        {/* 3. PUBLISHING STATUS TABS & FILTER TOOLBAR */}
        <section
          aria-label="Filter publishing queue"
          className="bg-surface-card border border-outline rounded-xl p-gutter-md flex flex-col gap-gutter-md"
        >
          <div
            role="tablist"
            aria-label="Publishing status tabs"
            className="flex items-center gap-1 overflow-x-auto pb-2 border-b border-outline"
          >
            {statusTabs.map((tab) => {
              const active = statusTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusTab(tab.id)}
                  className={`min-h-[40px] px-gutter-md rounded-lg font-label text-label-md whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                    active
                      ? 'bg-light-blue text-primary'
                      : 'text-on-surface-secondary hover:bg-surface hover:text-deep-navy'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm">
            <div className="relative min-w-0">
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
                placeholder="Search by content, account, or platform..."
                aria-label="Search publishing queue"
                className="w-full min-h-[40px] rounded border border-outline bg-surface pl-10 pr-gutter-sm text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:bg-surface-card focus:ring-2 focus:ring-soft-blue focus:outline-none"
              />
            </div>

            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              aria-label="Filter by social platform"
              className="min-h-[40px] rounded border border-outline bg-surface px-gutter-sm text-body-sm text-on-surface focus:border-primary focus:bg-surface-card focus:ring-2 focus:ring-soft-blue focus:outline-none"
            >
              <option value="all">All Platforms</option>
              {platformOptions.map((pl) => (
                <option key={pl} value={pl}>
                  {pl}
                </option>
              ))}
            </select>

            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              aria-label="Filter by brand"
              className="min-h-[40px] rounded border border-outline bg-surface px-gutter-sm text-body-sm text-on-surface focus:border-primary focus:bg-surface-card focus:ring-2 focus:ring-soft-blue focus:outline-none"
            >
              <option value="all">All Brands</option>
              {brandOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by content type"
              className="min-h-[40px] rounded border border-outline bg-surface px-gutter-sm text-body-sm text-on-surface focus:border-primary focus:bg-surface-card focus:ring-2 focus:ring-soft-blue focus:outline-none"
            >
              <option value="all">All Content Types</option>
              <option value="Carousel">Carousel</option>
              <option value="Single Image">Single Image</option>
              <option value="Video / Reel">Video / Reel</option>
              <option value="Text Post">Text Post</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'scheduled' | 'newest' | 'oldest' | 'updated')
              }
              aria-label="Sort publishing jobs"
              className="min-h-[40px] rounded border border-outline bg-surface px-gutter-sm text-body-sm text-on-surface focus:border-primary focus:bg-surface-card focus:ring-2 focus:ring-soft-blue focus:outline-none"
            >
              <option value="scheduled">Scheduled Time</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="updated">Recently Updated</option>
            </select>
          </div>
        </section>

        {/* 4. PUBLISHING ISSUES SECTION */}
        {failedJobs.length > 0 && (
          <section
            aria-label="Publishing issues"
            className="bg-surface-card border border-error/30 rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start gap-gutter-sm">
                <span className="w-10 h-10 rounded-lg bg-error-soft text-error inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    report
                  </span>
                </span>
                <div>
                  <h2 className="font-title text-title-lg text-deep-navy">Publishing Issues</h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Review failed publishing jobs and resolve issues before retrying.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/social-accounts')}
                className="self-start sm:self-auto min-h-[40px] px-gutter-md rounded border border-outline bg-surface text-deep-navy hover:bg-surface-card inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <span
                  className="material-symbols-outlined text-title-md text-primary"
                  aria-hidden="true"
                >
                  share
                </span>
                <span className="font-label text-label-sm">Check Social Accounts</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {failedJobs.map((job) => (
                <div
                  key={job.id}
                  className="p-gutter-md rounded-lg border border-outline bg-surface flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-title text-title-md text-deep-navy">{job.title}</span>
                      <span className="rounded px-2 py-0.5 bg-error-soft text-error font-label text-label-sm whitespace-nowrap shrink-0">
                        {job.errorCategory || 'Publishing Failed'}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-secondary">
                        Ref: {job.id}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-secondary">
                      {job.errorSummary}
                    </p>
                    <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                      {job.platform} · {job.account} · Attempt {job.attempts} of {job.maxAttempts}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveDrawerId(job.id)}
                      className="min-h-[40px] px-3 rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                    >
                      Error Details
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingRetryId(job.id)}
                      className="min-h-[40px] px-3 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                    >
                      Retry Publishing
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. PUBLISHING QUEUE */}
        <section
          aria-label="Publishing queue"
          className="bg-surface-card border border-outline rounded-xl overflow-hidden flex flex-col"
        >
          <div className="px-gutter-lg py-gutter-md border-b border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-deep-navy">Publishing Queue</h2>
              <p className="font-body text-body-sm text-on-surface-secondary">
                Track content as it moves through the publishing process.
              </p>
            </div>
            <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
              Showing {filteredJobs.length} job{filteredJobs.length === 1 ? '' : 's'}
            </span>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-md">
              <span className="w-14 h-14 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  send
                </span>
              </span>
              <div className="flex flex-col gap-1 max-w-md">
                <h3 className="font-title text-title-lg text-deep-navy">
                  Nothing in your publishing queue.
                </h3>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Schedule content from your Content Calendar or reset your filters to view
                  publishing jobs.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-md whitespace-nowrap shrink-0"
                >
                  Clear Filters
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/calendar')}
                  className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center gap-1.5 font-label text-label-md whitespace-nowrap shrink-0"
                >
                  Open Content Calendar
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline bg-surface">
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                        Content
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                        Platform &amp; Account
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                        Scheduled For
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                        Status
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                        Attempts
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                        Updated
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {filteredJobs.map((job) => (
                      <tr key={job.id} className="hover:bg-surface/70 transition-colors">
                        <td className="py-3 px-3 max-w-[260px]">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => setActiveDrawerId(job.id)}
                              aria-label={`Open ${job.title} details`}
                              className="w-12 h-7 rounded border border-outline overflow-hidden shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                              <CalendarThumb kind={job.thumb} />
                            </button>
                            <div className="flex flex-col min-w-0">
                              <button
                                type="button"
                                onClick={() => setActiveDrawerId(job.id)}
                                className="text-left font-label text-label-md text-deep-navy hover:text-primary truncate"
                              >
                                {job.title}
                              </button>
                              <span className="font-body text-body-sm text-on-surface-secondary truncate">
                                {job.brand} · {job.type}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <PlatformIcon platform={job.platform} size={20} />
                            <div className="flex flex-col">
                              <span className="font-label text-label-sm text-deep-navy">
                                {job.platform}
                              </span>
                              <span className="font-body text-body-sm text-on-surface-secondary">
                                {job.account}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap font-body text-body-sm text-deep-navy tabular-nums">
                          {job.scheduledFor}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block rounded px-2 py-0.5 font-label text-label-sm whitespace-nowrap shrink-0 ${getStatusBadgeClass(
                              job.status
                            )}`}
                          >
                            {job.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap font-body text-body-sm text-on-surface-secondary tabular-nums">
                          {job.attempts} / {job.maxAttempts}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap font-body text-body-sm text-on-surface-secondary">
                          {job.lastUpdated}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setActiveDrawerId(job.id)}
                              className="min-h-[36px] px-2.5 rounded border border-outline bg-surface text-deep-navy hover:bg-surface-card font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                            >
                              Details
                            </button>
                            {job.status === 'Failed' && (
                              <button
                                type="button"
                                onClick={() => setPendingRetryId(job.id)}
                                className="min-h-[36px] px-2.5 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                              >
                                Retry
                              </button>
                            )}
                            {job.status === 'Scheduled' && (
                              <button
                                type="button"
                                onClick={() => setPendingCancelId(job.id)}
                                className="min-h-[36px] px-2.5 rounded border border-error/30 bg-error-soft text-error hover:bg-error hover:text-on-primary font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Structured Cards */}
              <div className="md:hidden p-gutter-md flex flex-col gap-gutter-sm">
                {filteredJobs.map((job) => (
                  <article
                    key={job.id}
                    className="p-gutter-md rounded-xl border border-outline bg-surface flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveDrawerId(job.id)}
                        className="text-left font-title text-title-md text-deep-navy hover:text-primary truncate min-w-0"
                      >
                        {job.title}
                      </button>
                      <span
                        className={`rounded px-2 py-0.5 font-label text-label-sm shrink-0 ${getStatusBadgeClass(
                          job.status
                        )}`}
                      >
                        {job.status}
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-secondary">
                      {job.platform} ({job.account}) · {job.brand}
                    </span>
                    <span className="font-label text-label-sm text-deep-navy tabular-nums">
                      Scheduled: {job.scheduledFor} · Attempts: {job.attempts}/{job.maxAttempts}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveDrawerId(job.id)}
                        className="min-h-[40px] px-3 rounded border border-outline bg-surface-card text-deep-navy font-label text-label-sm whitespace-nowrap shrink-0"
                      >
                        View Details
                      </button>
                      {job.status === 'Failed' && (
                        <button
                          type="button"
                          onClick={() => setPendingRetryId(job.id)}
                          className="min-h-[40px] px-3 rounded bg-primary text-on-primary font-label text-label-sm whitespace-nowrap shrink-0"
                        >
                          Retry
                        </button>
                      )}
                      {job.status === 'Scheduled' && (
                        <button
                          type="button"
                          onClick={() => setPendingCancelId(job.id)}
                          className="min-h-[40px] px-3 rounded border border-error/30 bg-error-soft text-error font-label text-label-sm whitespace-nowrap shrink-0"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        {/* 6. SECONDARY PANELS: RECENT ACTIVITY & OPERATIONAL SUMMARY */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <section
            aria-label="Recent publishing activity"
            className="lg:col-span-2 bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-title-lg text-deep-navy">
                  Recent Publishing Activity
                </h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Chronological feed of worker execution, confirmations, and retries.
                </p>
              </div>
              <span className="self-start sm:self-auto rounded-full bg-surface border border-outline px-gutter-sm py-1 font-label text-label-sm text-on-surface-secondary whitespace-nowrap shrink-0">
                Outbox &amp; Worker Log
              </span>
            </div>

            <div className="divide-y divide-outline">
              {activityFeed.map((ev) => (
                <div
                  key={ev.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`w-9 h-9 rounded-lg ${ev.tone} inline-flex items-center justify-center shrink-0`}
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {ev.icon}
                      </span>
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-md text-deep-navy truncate">
                        {ev.title}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-secondary truncate">
                        {ev.meta}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`self-start sm:self-auto rounded px-2 py-0.5 font-label text-label-sm shrink-0 ${getStatusBadgeClass(
                      ev.status
                    )}`}
                  >
                    {ev.status}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section
            aria-label="Publishing performance summary"
            className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div>
              <h2 className="font-title text-title-lg text-deep-navy">Operational Summary</h2>
              <p className="font-body text-body-sm text-on-surface-secondary">
                Derived from completed jobs in the current reporting period.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-on-surface-secondary">
                  Confirmed Publications
                </span>
                <span className="font-title text-title-md text-success tabular-nums">
                  {counts.Published}
                </span>
              </div>
              <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-on-surface-secondary">
                  Failed Jobs
                </span>
                <span className="font-title text-title-md text-error tabular-nums">
                  {counts.Failed}
                </span>
              </div>
              <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-on-surface-secondary">
                  Total Attempts
                </span>
                <span className="font-title text-title-md text-deep-navy tabular-nums">
                  {counts.totalAttempts}
                </span>
              </div>
              <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-on-surface-secondary">
                  Completion Rate (excl. cancelled)
                </span>
                <span className="font-title text-title-md text-deep-navy tabular-nums">
                  {counts.completionRate}
                </span>
              </div>
              <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-on-surface-secondary">
                  Avg. Execution Duration
                </span>
                <span className="font-title text-title-md text-deep-navy tabular-nums">2.4s</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* ===================================================================
          PUBLISHING JOB DETAIL DRAWER
          =================================================================== */}
      {activeDrawerJob && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveDrawerId(null);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-job-title"
            className="w-full max-w-lg bg-surface-card border-l border-outline h-full flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="px-gutter-lg py-gutter-md border-b border-outline flex items-center justify-between gap-gutter-sm shrink-0">
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-light-blue px-2 py-0.5 font-label text-label-sm text-primary">
                    {activeDrawerJob.platform}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-label text-label-sm ${getStatusBadgeClass(
                      activeDrawerJob.status
                    )}`}
                  >
                    {activeDrawerJob.status}
                  </span>
                </div>
                <h2
                  id="drawer-job-title"
                  className="font-title text-title-lg text-deep-navy truncate mt-1"
                >
                  {activeDrawerJob.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveDrawerId(null)}
                aria-label="Close job details"
                className="w-10 h-10 rounded inline-flex items-center justify-center text-on-surface-secondary hover:bg-surface hover:text-deep-navy shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-lg">
              {/* Content Preview */}
              <div className="rounded-xl border border-outline bg-surface overflow-hidden flex flex-col">
                <div className="aspect-[16/9] bg-light-blue border-b border-outline overflow-hidden">
                  <CalendarThumb kind={activeDrawerJob.thumb} />
                </div>
                <div className="p-gutter-md flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-sm text-primary">
                      {activeDrawerJob.brand}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-secondary">
                      {activeDrawerJob.version}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface">{activeDrawerJob.copy}</p>
                </div>
              </div>

              {/* Job Metadata */}
              <div className="rounded-xl border border-outline bg-surface p-gutter-md grid grid-cols-2 gap-gutter-sm">
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Job Reference
                  </span>
                  <span className="font-label text-label-md text-deep-navy">
                    {activeDrawerJob.id}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Destination Account
                  </span>
                  <span className="font-label text-label-md text-deep-navy truncate">
                    {activeDrawerJob.account}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Scheduled For
                  </span>
                  <span className="font-label text-label-md text-deep-navy tabular-nums">
                    {activeDrawerJob.scheduledFor}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Attempts
                  </span>
                  <span className="font-label text-label-md text-deep-navy tabular-nums">
                    {activeDrawerJob.attempts} / {activeDrawerJob.maxAttempts}
                  </span>
                </div>
              </div>

              {/* Verified Platform Response */}
              {activeDrawerJob.status === 'Published' && activeDrawerJob.extId && (
                <div className="rounded-xl border border-success/30 bg-success-soft p-gutter-md flex flex-col gap-1">
                  <span className="font-label text-label-md text-deep-navy">
                    Verified Platform Response
                  </span>
                  <span className="font-body text-body-sm text-on-surface-secondary">
                    Post ID: {activeDrawerJob.extId}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-secondary">
                    Confirmed: {activeDrawerJob.confirmedAt}
                  </span>
                </div>
              )}

              {/* Attempt History Timeline */}
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-deep-navy">Attempt History</h3>
                <div className="flex flex-col gap-2">
                  {activeDrawerJob.history.map((h, idx) => (
                    <div
                      key={`${h.num}-${h.label}-${idx}`}
                      className="p-gutter-sm rounded-lg border border-outline bg-surface flex flex-col gap-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-deep-navy">
                          {h.num > 0 ? `Attempt ${h.num} — ${h.label}` : h.label}
                        </span>
                        <span className="font-body text-label-sm text-on-surface-secondary">
                          {h.time}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-secondary">{h.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-gutter-lg py-gutter-md border-t border-outline bg-surface flex flex-wrap items-center justify-between gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveDrawerId(null);
                  navigate('/content-studio');
                }}
                className="min-h-[40px] px-gutter-sm rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span
                  className="material-symbols-outlined text-title-md text-primary"
                  aria-hidden="true"
                >
                  edit
                </span>
                <span className="font-label text-label-sm">Open Content</span>
              </button>
              <div className="flex items-center gap-gutter-xs">
                {activeDrawerJob.status === 'Failed' && (
                  <button
                    type="button"
                    onClick={() => setPendingRetryId(activeDrawerJob.id)}
                    className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm whitespace-nowrap shrink-0"
                  >
                    Retry Publishing
                  </button>
                )}
                {activeDrawerJob.status === 'Scheduled' && (
                  <button
                    type="button"
                    onClick={() => setPendingCancelId(activeDrawerJob.id)}
                    className="min-h-[40px] px-gutter-md rounded border border-error/30 bg-error-soft text-error hover:bg-error hover:text-on-primary font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                  >
                    Cancel Job
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ===================================================================
          RETRY PUBLISHING CONFIRMATION MODAL
          =================================================================== */}
      {retryTargetJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="retry-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-slate-950/60 dark:bg-black/75"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingRetryId(null);
          }}
        >
          <div className="bg-surface-card border border-outline rounded-xl w-full max-w-md overflow-hidden shadow-xl">
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start gap-gutter-sm">
                <span className="w-10 h-10 rounded-full bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    replay
                  </span>
                </span>
                <div className="flex flex-col gap-1">
                  <h2 id="retry-modal-title" className="font-title text-title-lg text-deep-navy">
                    Retry Publishing?
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    SOCIALYX will attempt to publish this content again after checking account
                    authorization, content eligibility, and job status.
                  </p>
                </div>
              </div>
              <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex flex-col gap-1">
                <span className="font-label text-label-md text-deep-navy">
                  {retryTargetJob.title} ({retryTargetJob.account})
                </span>
                <span className="font-body text-body-sm text-error">
                  Last error: {retryTargetJob.errorCategory || 'Publishing failed'}
                </span>
                <span className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                  Attempt {retryTargetJob.attempts} of {retryTargetJob.maxAttempts} · Eligible for
                  retry
                </span>
              </div>
            </div>
            <div className="px-gutter-lg py-gutter-md border-t border-outline bg-surface flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPendingRetryId(null)}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRetry}
                className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"
              >
                Confirm Retry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          CANCEL SCHEDULED JOB MODAL
          =================================================================== */}
      {cancelTargetJob && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-slate-950/60 dark:bg-black/75"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingCancelId(null);
          }}
        >
          <div className="bg-surface-card border border-outline rounded-xl w-full max-w-md overflow-hidden shadow-xl">
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start gap-gutter-sm">
                <span className="w-10 h-10 rounded-full bg-error-soft text-error inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    event_busy
                  </span>
                </span>
                <div className="flex flex-col gap-1">
                  <h2 id="cancel-modal-title" className="font-title text-title-lg text-deep-navy">
                    Cancel Scheduled Publishing?
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    This will stop SOCIALYX from executing this scheduled publishing job, provided
                    it has not already entered an irreversible publishing stage. Underlying content
                    is preserved.
                  </p>
                </div>
              </div>
              <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex flex-col gap-1">
                <span className="font-label text-label-md text-deep-navy">
                  {cancelTargetJob.title}
                </span>
                <span className="font-body text-body-sm text-on-surface-secondary">
                  {cancelTargetJob.platform} · {cancelTargetJob.account} ·{' '}
                  {cancelTargetJob.scheduledFor}
                </span>
              </div>
            </div>
            <div className="px-gutter-lg py-gutter-md border-t border-outline bg-surface flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPendingCancelId(null)}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-md"
              >
                Keep Scheduled
              </button>
              <button
                type="button"
                onClick={handleConfirmCancelJob}
                className="min-h-[40px] px-gutter-md rounded bg-error hover:bg-error/90 text-on-primary font-label text-label-md"
              >
                Cancel Publishing Job
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
