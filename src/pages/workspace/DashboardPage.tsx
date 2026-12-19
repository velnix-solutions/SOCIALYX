import React, { useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { PlatformIcon } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';

const CHART_DATA = {
  '7d': {
    Reach: { value: '18.4K', delta: '+11.2%', path: 'M20 135 C90 120, 160 95, 240 100 C320 105, 400 72, 480 60 C540 50, 580 35, 620 28' },
    Engagement: { value: '5.1%', delta: '+0.8%', path: 'M20 142 C90 130, 160 112, 240 96 C320 82, 400 88, 480 54 C540 42, 580 36, 620 32' },
    Publishing: { value: '14 posts', delta: '+3 vs last wk', path: 'M20 150 C90 140, 160 130, 240 110 C320 95, 400 90, 480 70 C540 58, 580 48, 620 42' },
  },
  '30d': {
    Reach: { value: '48.2K', delta: '+14.6%', path: 'M20 145 C110 130, 160 110, 220 98 C280 86, 330 105, 400 72 C460 44, 530 56, 620 26' },
    Engagement: { value: '4.8%', delta: '+0.6%', path: 'M20 148 C110 136, 160 118, 220 108 C280 96, 330 82, 400 76 C460 64, 530 48, 620 34' },
    Publishing: { value: '42 posts', delta: '+9 vs prior 30d', path: 'M20 152 C110 142, 160 132, 220 120 C280 102, 330 96, 400 82 C460 66, 530 52, 620 38' },
  },
  '90d': {
    Reach: { value: '142.8K', delta: '+24.1%', path: 'M20 155 C110 144, 180 126, 260 110 C340 94, 410 78, 490 52 C550 38, 590 30, 620 20' },
    Engagement: { value: '4.6%', delta: '+1.1%', path: 'M20 150 C110 140, 180 132, 260 116 C340 98, 410 86, 490 66 C550 54, 590 42, 620 36' },
    Publishing: { value: '128 posts', delta: '+22% output', path: 'M20 156 C110 146, 180 136, 260 118 C340 104, 410 84, 490 62 C550 48, 590 34, 620 24' },
  },
};

export function DashboardPage() {
  const {
    navigate,
    user,
    activeWorkspace,
    brands,
    drafts,
    calendarPosts,
    socialAccounts,
    accountActivity,
  } = useAppState();

  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [metric, setMetric] = useState<'Reach' | 'Engagement' | 'Publishing'>('Reach');
  const [emptyPreview, setEmptyPreview] = useState(false);

  const scheduledCount = useMemo(
    () => calendarPosts.filter((p) => p.status === 'Scheduled').length,
    [calendarPosts]
  );
  const activeAccountsCount = useMemo(
    () => socialAccounts.filter((a) => a.status === 'Active').length,
    [socialAccounts]
  );

  const checklistItems = useMemo(
    () => [
      { label: 'Create workspace identity', done: true, route: '/settings/workspace' as const },
      { label: 'Configure first Brand Hub profile', done: brands.some((b) => b.status === 'Active'), route: '/brands' as const },
      { label: 'Connect social publishing channels', done: activeAccountsCount > 0, route: '/social-accounts' as const },
      { label: 'Generate draft in AI Content Studio', done: drafts.length > 0, route: '/content-studio' as const },
      { label: 'Schedule post on Content Calendar', done: scheduledCount > 0, route: '/calendar' as const },
    ],
    [activeAccountsCount, brands, drafts.length, scheduledCount]
  );

  const completedChecklist = checklistItems.filter((c) => c.done).length;
  const chartSeries = CHART_DATA[range][metric];

  return (
    <AppShell
      title="Dashboard"
      section={activeWorkspace.name}
      headerActions={
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setEmptyPreview((v) => !v)}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded border px-3 min-h-[38px] font-label text-label-sm whitespace-nowrap transition-colors ${
              emptyPreview
                ? 'border-primary bg-light-blue text-primary'
                : 'border-outline bg-surface-card text-on-surface-secondary hover:text-deep-navy'
            }`}
          >
            <span className="material-symbols-outlined text-body-md">visibility</span>
            <span>{emptyPreview ? 'Active Data' : 'Preview Empty State'}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/content-studio')}
            className="inline-flex items-center gap-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-body-md">add</span>
            <span>Create Content</span>
          </button>
        </div>
      }
    >
      {emptyPreview ? (
        <div className="bg-surface-card border border-outline rounded-lg p-gutter-xl text-center max-w-2xl mx-auto my-gutter-xl flex flex-col items-center gap-gutter-md">
          <div className="w-14 h-14 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md">dashboard_customize</span>
          </div>
          <h1 className="font-headline text-headline-md text-deep-navy">Your workspace is ready for its first campaign</h1>
          <p className="font-body text-body-md text-on-surface-secondary max-w-lg">
            Set up a Brand Hub voice profile, connect your Instagram, Facebook, or LinkedIn accounts, and generate your first AI-assisted post.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-2">
            <button
              type="button"
              onClick={() => navigate('/brands')}
              className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg min-h-[44px] font-label text-label-md"
            >
              Configure Brand Hub
            </button>
            <button
              type="button"
              onClick={() => navigate('/social-accounts')}
              className="rounded border border-outline bg-surface-card hover:bg-surface px-gutter-lg min-h-[44px] font-label text-label-md text-deep-navy"
            >
              Connect Social Account
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-lg">
          {/* Welcome + Date Range Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-md text-deep-navy">
                Welcome back, {user.fullName.split(' ')[0]}
              </h1>
              <p className="font-body text-body-sm text-on-surface-secondary">
                Workspace operations summary for {activeWorkspace.name} · {activeWorkspace.timezone}
              </p>
            </div>
            <div className="inline-flex items-center gap-1 rounded-md border border-outline bg-surface-card p-1 self-start">
              {(['7d', '30d', '90d'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`rounded px-3 py-1.5 font-label text-label-sm whitespace-nowrap transition-colors ${
                    range === r ? 'bg-light-blue text-primary' : 'text-on-surface-secondary hover:text-deep-navy'
                  }`}
                >
                  {r === '7d' ? 'Last 7 Days' : r === '30d' ? 'Last 30 Days' : 'Last 90 Days'}
                </button>
              ))}
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
            <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-1">
              <div className="flex items-center justify-between text-on-surface-secondary">
                <span className="font-label text-label-sm">Published & Queued</span>
                <span className="material-symbols-outlined text-title-md text-primary">article</span>
              </div>
              <div className="font-headline text-headline-md text-deep-navy tabular-nums">
                {range === '7d' ? 14 : range === '30d' ? 42 : 128}
              </div>
              <div className="font-body text-body-sm text-success tabular-nums">
                {chartSeries.delta} across active channels
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-1">
              <div className="flex items-center justify-between text-on-surface-secondary">
                <span className="font-label text-label-sm">Scheduled Posts</span>
                <span className="material-symbols-outlined text-title-md text-primary">calendar_month</span>
              </div>
              <div className="font-headline text-headline-md text-deep-navy tabular-nums">{scheduledCount}</div>
              <div className="font-body text-body-sm text-on-surface-secondary">
                {drafts.length} drafts in review
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-1">
              <div className="flex items-center justify-between text-on-surface-secondary">
                <span className="font-label text-label-sm">Connected Accounts</span>
                <span className="material-symbols-outlined text-title-md text-primary">share</span>
              </div>
              <div className="font-headline text-headline-md text-deep-navy tabular-nums">{socialAccounts.length}</div>
              <div className="font-body text-body-sm text-on-surface-secondary">
                {activeAccountsCount} active · {socialAccounts.length - activeAccountsCount} need attention
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-1">
              <div className="flex items-center justify-between text-on-surface-secondary">
                <span className="font-label text-label-sm">Engagement Rate</span>
                <span className="material-symbols-outlined text-title-md text-primary">trending_up</span>
              </div>
              <div className="font-headline text-headline-md text-deep-navy tabular-nums">
                {range === '7d' ? '5.1%' : range === '30d' ? '4.8%' : '4.6%'}
              </div>
              <div className="font-body text-body-sm text-success tabular-nums">Avg across LinkedIn & IG</div>
            </div>
          </div>

          {/* Main Grid: Performance Chart + Setup & AI Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
            <div className="lg:col-span-8 bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-title text-title-lg text-deep-navy">Performance Overview</h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    {metric}: <span className="font-label text-deep-navy tabular-nums">{chartSeries.value}</span>{' '}
                    <span className="text-success tabular-nums">({chartSeries.delta})</span>
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 rounded border border-outline bg-surface p-1">
                  {(['Reach', 'Engagement', 'Publishing'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setMetric(tab)}
                      className={`rounded px-3 py-1 font-label text-label-sm whitespace-nowrap transition-colors ${
                        metric === tab ? 'bg-surface-card text-primary shadow-sm' : 'text-on-surface-secondary'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full overflow-hidden">
                <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label={`${metric} performance chart`}>
                  <line x1="20" y1="25" x2="620" y2="25" stroke="#E5EAF2" strokeDasharray="4 4" />
                  <line x1="20" y1="75" x2="620" y2="75" stroke="#E5EAF2" strokeDasharray="4 4" />
                  <line x1="20" y1="125" x2="620" y2="125" stroke="#E5EAF2" strokeDasharray="4 4" />
                  <line x1="20" y1="168" x2="620" y2="168" stroke="#E5EAF2" />
                  <path d={`${chartSeries.path} L620 168 L20 168 Z`} fill="#EFF6FF" />
                  <path d={chartSeries.path} fill="none" stroke="#155EEF" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="620" cy={range === '90d' && metric === 'Reach' ? 20 : 28} r="4.5" fill="#155EEF" />
                </svg>
              </div>

              {/* Platform Overview Strip */}
              <div className="pt-gutter-sm border-t border-outline grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                {socialAccounts.slice(0, 3).map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => navigate('/social-accounts')}
                    className="p-gutter-sm rounded-md border border-outline bg-surface hover:border-primary text-left flex items-center justify-between gap-2 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <PlatformIcon platform={acc.platform} size={20} />
                      <div className="min-w-0">
                        <div className="font-label text-label-md text-deep-navy truncate">{acc.name}</div>
                        <div className="font-body text-label-sm text-on-surface-secondary truncate">{acc.handle}</div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 font-label text-label-sm shrink-0 ${
                        acc.status === 'Active'
                          ? 'bg-success-soft text-success'
                          : 'bg-warning-soft text-warning'
                      }`}
                    >
                      {acc.status === 'Active' ? 'Active' : 'Action'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Setup Checklist & AI Recommendations */}
            <div className="lg:col-span-4 flex flex-col gap-gutter-md">
              <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-md text-deep-navy">Workspace Checklist</h2>
                  <span className="font-label text-label-sm text-primary tabular-nums">
                    {completedChecklist} of {checklistItems.length}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-surface-secondary overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${(completedChecklist / checklistItems.length) * 100}%` }}
                  />
                </div>
                <div className="flex flex-col gap-1 pt-1">
                  {checklistItems.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => navigate(item.route)}
                      className="flex items-center justify-between gap-2 px-2 py-1.5 rounded hover:bg-surface text-left transition-colors"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className={`material-symbols-outlined text-body-md shrink-0 ${
                            item.done ? 'text-success' : 'text-on-surface-muted'
                          }`}
                        >
                          {item.done ? 'check_circle' : 'radio_button_unchecked'}
                        </span>
                        <span
                          className={`font-body text-body-sm truncate ${
                            item.done ? 'text-on-surface-secondary line-through' : 'text-deep-navy'
                          }`}
                        >
                          {item.label}
                        </span>
                      </span>
                      <span className="material-symbols-outlined text-body-sm text-on-surface-muted">chevron_right</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-title text-title-md text-deep-navy">AI Recommendations</h2>
                  <span className="material-symbols-outlined text-primary text-title-md">auto_awesome</span>
                </div>
                {[
                  {
                    ch: 'LinkedIn Carousel',
                    text: 'Publish a 5-step human-in-the-loop QA checklist based on rising B2B workflow trends.',
                    to: '/content-studio',
                  },
                  {
                    ch: 'Instagram Reel',
                    text: 'Repurpose Nordic Roast extraction tips into a 45-second vertical reel.',
                    to: '/trends',
                  },
                ].map((rec) => (
                  <button
                    key={rec.ch}
                    type="button"
                    onClick={() => navigate(rec.to)}
                    className="p-gutter-sm rounded border border-outline bg-surface hover:border-primary text-left flex flex-col gap-1 transition-colors"
                  >
                    <span className="font-label text-label-sm text-primary">{rec.ch}</span>
                    <p className="font-body text-body-sm text-deep-navy">{rec.text}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Row: Upcoming Content + Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-deep-navy">Upcoming Content</h2>
                <button
                  type="button"
                  onClick={() => navigate('/calendar')}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  View Calendar
                </button>
              </div>
              <div className="divide-y divide-outline">
                {calendarPosts.slice(0, 4).map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => navigate('/calendar')}
                    className="w-full py-gutter-sm flex items-center justify-between gap-gutter-sm text-left hover:bg-surface/60 rounded px-1"
                  >
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <PlatformIcon platform={post.platform} size={20} />
                      <div className="min-w-0">
                        <div className="font-label text-label-md text-deep-navy truncate">{post.title}</div>
                        <div className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                          {post.brand} · {post.date} · {post.timeLabel}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-sm shrink-0 ${
                        post.status === 'Scheduled'
                          ? 'bg-light-blue text-primary'
                          : post.status === 'Published'
                          ? 'bg-success-soft text-success'
                          : 'bg-surface-secondary text-on-surface-secondary'
                      }`}
                    >
                      {post.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-deep-navy">Recent Workspace Activity</h2>
                <button
                  type="button"
                  onClick={() => navigate('/notifications')}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  All Activity
                </button>
              </div>
              <div className="divide-y divide-outline">
                {accountActivity.slice(0, 4).map((act) => (
                  <div key={act.id} className="py-gutter-sm flex items-start justify-between gap-gutter-sm">
                    <div className="flex items-start gap-gutter-sm min-w-0">
                      <span className={`w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 ${act.tone}`}>
                        <span className="material-symbols-outlined text-body-md">{act.icon}</span>
                      </span>
                      <div className="min-w-0">
                        <div className="font-label text-label-md text-deep-navy truncate">{act.account}</div>
                        <div className="font-body text-body-sm text-on-surface-secondary">{act.desc}</div>
                      </div>
                    </div>
                    <span className="font-body text-label-sm text-on-surface-muted shrink-0 whitespace-nowrap">
                      {act.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
