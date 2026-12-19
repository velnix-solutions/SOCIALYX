import React, { useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { PlatformIcon } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';
import type { SocialAccount } from '../../types';

const CONNECT_OPTIONS = [
  { platform: 'Instagram', desc: 'Business & Creator accounts via Meta Graph API' },
  { platform: 'Facebook', desc: 'Business Pages & Publishing Queues' },
  { platform: 'LinkedIn', desc: 'Company Pages & Member Profiles' },
];

const UPCOMING_PLATFORMS = [
  { platform: 'TikTok', desc: 'Short-form video publishing & insights' },
  { platform: 'YouTube', desc: 'Shorts & channel analytics' },
  { platform: 'Pinterest', desc: 'Visual pins & board scheduling' },
  { platform: 'X', desc: 'Real-time updates & thread scheduling' },
];

export function SocialAccountsPage() {
  const {
    socialAccounts,
    addSocialAccount,
    updateSocialAccount,
    deleteSocialAccount,
    accountActivity,
    user,
    showToast,
  } = useAppState();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [drawerAccount, setDrawerAccount] = useState<SocialAccount | null>(null);
  const [disconnectTarget, setDisconnectTarget] = useState<SocialAccount | null>(null);

  // 5-step Connect Account wizard
  const [connectOpen, setConnectOpen] = useState(false);
  const [connectStep, setConnectStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedPlatform, setSelectedPlatform] = useState('Instagram');
  const [accountNameInput, setAccountNameInput] = useState('');
  const [handleInput, setHandleInput] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return socialAccounts.filter((a) => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (q && !a.name.toLowerCase().includes(q) && !a.handle.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [search, socialAccounts, statusFilter]);

  const attentionAccounts = socialAccounts.filter((a) => a.status !== 'Active');
  const activeCount = socialAccounts.filter((a) => a.status === 'Active').length;

  const startConnect = (platform = 'Instagram') => {
    setSelectedPlatform(platform);
    setAccountNameInput(`${platform} Brand Channel`);
    setHandleInput(`@${platform.toLowerCase()}_brand`);
    setConnectStep(1);
    setConnectOpen(true);
  };

  const finishConnect = async () => {
    const cleanName = accountNameInput.trim() || `${selectedPlatform} Page`;
    const initials = cleanName
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    await addSocialAccount({
      platform: selectedPlatform,
      name: cleanName,
      handle: handleInput.trim() || `@${cleanName.toLowerCase().replace(/\s+/g, '')}`,
      initials: initials || 'AC',
      accountType: selectedPlatform === 'LinkedIn' ? 'Company Page' : 'Business Account',
      platformId: `id-${Math.floor(Math.random() * 900000 + 100000)}`,
      status: 'Active',
      eligibility: 'Eligible',
      connectedBy: user.fullName,
      connectedDate: 'Dec 18, 2026',
      lastSync: 'Just now',
      permissionsSummary: 'Publish posts, read analytics, and manage scheduled media',
      permissions: ['Read profile info', 'Publish supported content', 'Retrieve analytics'],
      capabilities: [
        { label: 'Publish text', state: 'Supported' },
        { label: 'Publish images', state: 'Supported' },
        { label: 'Publish videos', state: 'Supported' },
        { label: 'Publish carousels', state: 'Supported' },
        { label: 'Retrieve publishing status', state: 'Supported' },
        { label: 'Retrieve analytics', state: 'Supported' },
      ],
    });
    setConnectStep(5);
    showToast(`Connected ${cleanName} (${selectedPlatform})`);
  };

  return (
    <AppShell
      title="Social Accounts"
      section="Publishing"
      headerActions={
        <button
          type="button"
          onClick={() => startConnect('Instagram')}
          className="inline-flex items-center gap-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-body-md">add_link</span>
          <span>Connect Account</span>
        </button>
      }
    >
      <div className="flex flex-col gap-gutter-lg">
        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {[
            ['Connected Accounts', socialAccounts.length, 'text-deep-navy'],
            ['Active Channels', activeCount, 'text-success'],
            ['Needs Attention', attentionAccounts.length, 'text-warning'],
            ['Supported Integrations', 3, 'text-primary'],
          ].map(([lbl, val, cls]) => (
            <div key={String(lbl)} className="bg-surface-card border border-outline rounded-lg p-gutter-md">
              <div className="font-label text-label-sm text-on-surface-secondary">{lbl}</div>
              <div className={`font-headline text-headline-md tabular-nums mt-1 ${cls}`}>{val}</div>
            </div>
          ))}
        </div>

        {/* Reauth Banner */}
        {attentionAccounts.length > 0 && (
          <div className="rounded-lg border border-warning bg-warning-soft p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md text-warning shrink-0 mt-0.5">warning</span>
              <div>
                <div className="font-title text-title-md text-deep-navy">
                  {attentionAccounts.length} account(s) require attention
                </div>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  {attentionAccounts[0].name} ({attentionAccounts[0].platform}) — {attentionAccounts[0].status}. Reauthorize to prevent publishing interruptions.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                void updateSocialAccount(attentionAccounts[0].id, {
                  status: 'Active',
                  eligibility: 'Eligible',
                  lastSync: 'Just now',
                });
                showToast(`Reauthorized ${attentionAccounts[0].name}`);
              }}
              className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-sm whitespace-nowrap"
            >
              Reauthorize Now
            </button>
          </div>
        )}

        {/* Supported Platforms Connect Strip */}
        <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-deep-navy">Supported Platforms</h2>
            <span className="font-label text-label-sm text-on-surface-secondary">Official OAuth Connections</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {CONNECT_OPTIONS.map((opt) => (
              <div
                key={opt.platform}
                className="p-gutter-md rounded-md border border-outline bg-surface flex items-center justify-between gap-gutter-sm"
              >
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <PlatformIcon platform={opt.platform} size={24} />
                  <div className="min-w-0">
                    <div className="font-label text-label-md text-deep-navy">{opt.platform}</div>
                    <div className="font-body text-label-sm text-on-surface-secondary truncate">{opt.desc}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => startConnect(opt.platform)}
                  className="rounded border border-primary bg-surface-card hover:bg-light-blue text-primary px-3 py-1 font-label text-label-sm shrink-0"
                >
                  Connect
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Bar + Accounts List */}
        <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search connected accounts..."
              className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm w-56"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Reauthorization Required">Reauthorization Required</option>
              <option value="Expiring Soon">Expiring Soon</option>
            </select>
          </div>
          <div className="inline-flex rounded border border-outline bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 rounded font-label text-label-sm ${viewMode === 'grid' ? 'bg-surface-card text-primary' : 'text-on-surface-secondary'}`}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-2.5 py-1 rounded font-label text-label-sm ${viewMode === 'list' ? 'bg-surface-card text-primary' : 'text-on-surface-secondary'}`}
            >
              List
            </button>
          </div>
        </div>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
            {filtered.map((acc) => (
              <article
                key={acc.id}
                className="bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <div className="w-11 h-11 rounded-md bg-surface border border-outline flex items-center justify-center shrink-0">
                        <PlatformIcon platform={acc.platform} size={22} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-title text-title-md text-deep-navy truncate">{acc.name}</h3>
                        <div className="font-body text-body-sm text-on-surface-secondary truncate">
                          {acc.handle} · {acc.accountType}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-sm shrink-0 ${
                        acc.status === 'Active'
                          ? 'bg-success-soft text-success'
                          : 'bg-warning-soft text-warning'
                      }`}
                    >
                      {acc.status === 'Active' ? 'Active' : 'Needs Action'}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-secondary">{acc.permissionsSummary}</p>
                  <div className="font-label text-label-sm text-on-surface-muted">Last sync: {acc.lastSync}</div>
                </div>

                <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setDrawerAccount(acc)}
                    className="font-label text-label-md text-primary hover:underline"
                  >
                    Permissions & Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void updateSocialAccount(acc.id, { status: 'Active', eligibility: 'Eligible', lastSync: 'Just now' });
                      showToast(`Synced ${acc.name}`);
                    }}
                    className="rounded border border-outline px-3 py-1 font-label text-label-sm text-deep-navy hover:bg-surface"
                  >
                    Refresh
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-surface-card border border-outline rounded-lg divide-y divide-outline">
            {filtered.map((acc) => (
              <div key={acc.id} className="p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md min-w-0">
                  <PlatformIcon platform={acc.platform} size={22} />
                  <div className="min-w-0">
                    <div className="font-title text-title-md text-deep-navy truncate">{acc.name}</div>
                    <div className="font-body text-body-sm text-on-surface-secondary">
                      {acc.platform} · {acc.handle} · Synced {acc.lastSync}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDrawerAccount(acc)}
                    className="rounded border border-outline px-3 py-1 font-label text-label-sm text-primary"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => setDisconnectTarget(acc)}
                    className="rounded border border-outline px-3 py-1 font-label text-label-sm text-error"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upcoming Platforms + Audit Log */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-deep-navy">Upcoming Platform Integrations</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {UPCOMING_PLATFORMS.map((u) => (
                <div key={u.platform} className="p-gutter-sm rounded border border-outline bg-surface flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <PlatformIcon platform={u.platform} size={20} />
                    <div className="min-w-0">
                      <div className="font-label text-label-md text-deep-navy">{u.platform}</div>
                      <div className="font-body text-label-sm text-on-surface-secondary truncate">{u.desc}</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-surface-secondary px-2 py-0.5 font-label text-label-sm text-on-surface-secondary shrink-0">
                    Soon
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-deep-navy">Integration Activity Log</h2>
            <div className="divide-y divide-outline">
              {accountActivity.slice(0, 4).map((act) => (
                <div key={act.id} className="py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-label text-label-sm text-deep-navy truncate">{act.account}</div>
                    <div className="font-body text-label-sm text-on-surface-secondary truncate">{act.desc}</div>
                  </div>
                  <span className="font-body text-label-sm text-on-surface-muted shrink-0">{act.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Account Detail Drawer */}
      {drawerAccount && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end">
          <div className="w-full max-w-md bg-surface-card h-full shadow-2xl border-l border-outline p-gutter-lg flex flex-col justify-between overflow-y-auto">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-outline pb-2">
                <div className="flex items-center gap-2">
                  <PlatformIcon platform={drawerAccount.platform} size={22} />
                  <h2 className="font-title text-title-lg text-deep-navy">{drawerAccount.name}</h2>
                </div>
                <button type="button" onClick={() => setDrawerAccount(null)}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="font-body text-body-sm text-on-surface-secondary">
                {drawerAccount.handle} · Connected {drawerAccount.connectedDate} by {drawerAccount.connectedBy}
              </div>
              <div>
                <div className="font-label text-label-sm text-on-surface-secondary mb-1">Authorized OAuth Scopes</div>
                <div className="flex flex-wrap gap-1.5">
                  {drawerAccount.permissions.map((p) => (
                    <span key={p} className="rounded-full bg-light-blue text-primary px-2.5 py-0.5 font-label text-label-sm">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-label text-label-sm text-on-surface-secondary mb-2">Publishing Capabilities</div>
                <div className="flex flex-col gap-1.5">
                  {drawerAccount.capabilities.map((cap) => (
                    <div key={cap.label} className="flex items-center justify-between rounded border border-outline bg-surface px-3 py-1.5 text-body-sm">
                      <span className="text-deep-navy">{cap.label}</span>
                      <span
                        className={`font-label text-label-sm ${
                          cap.state === 'Supported' ? 'text-success' : 'text-warning'
                        }`}
                      >
                        {cap.state}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="pt-gutter-md border-t border-outline flex justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setDisconnectTarget(drawerAccount);
                  setDrawerAccount(null);
                }}
                className="rounded border border-error bg-error-soft text-error px-4 min-h-[40px] font-label text-label-sm"
              >
                Disconnect
              </button>
              <button
                type="button"
                onClick={() => setDrawerAccount(null)}
                className="rounded bg-primary text-on-primary px-4 min-h-[40px] font-label text-label-md"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5-Step Connect Account Modal */}
      {connectOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-md bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-outline pb-2">
              <span className="font-label text-label-sm text-primary">Step {connectStep} of 5 · Connect Account</span>
              <button type="button" onClick={() => setConnectOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {connectStep === 1 && (
              <div className="flex flex-col gap-2">
                <h2 className="font-title text-title-lg text-deep-navy">Select Platform</h2>
                {CONNECT_OPTIONS.map((opt) => (
                  <button
                    key={opt.platform}
                    type="button"
                    onClick={() => {
                      setSelectedPlatform(opt.platform);
                      setConnectStep(2);
                    }}
                    className="p-3 rounded border border-outline hover:border-primary flex items-center gap-3 text-left"
                  >
                    <PlatformIcon platform={opt.platform} size={22} />
                    <div>
                      <div className="font-label text-label-md text-deep-navy">{opt.platform}</div>
                      <div className="font-body text-label-sm text-on-surface-secondary">{opt.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {connectStep === 2 && (
              <div className="flex flex-col gap-gutter-md">
                <h2 className="font-title text-title-lg text-deep-navy">Review {selectedPlatform} Permissions</h2>
                <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface-secondary">
                  <li>• Read basic profile and page metadata</li>
                  <li>• Publish scheduled posts, images, and carousels</li>
                  <li>• Retrieve engagement analytics</li>
                </ul>
                <button
                  type="button"
                  onClick={() => setConnectStep(3)}
                  className="rounded bg-primary text-on-primary min-h-[42px] font-label text-label-md"
                >
                  Authorize with {selectedPlatform}
                </button>
              </div>
            )}

            {connectStep === 3 && (
              <div className="flex flex-col items-center text-center gap-gutter-md py-4">
                <span className="material-symbols-outlined text-headline-lg text-primary">verified_user</span>
                <h2 className="font-title text-title-lg text-deep-navy">OAuth Callback Verified</h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  {selectedPlatform} returned a valid publishing grant for this workspace.
                </p>
                <button
                  type="button"
                  onClick={() => setConnectStep(4)}
                  className="w-full rounded bg-primary text-on-primary min-h-[42px] font-label text-label-md"
                >
                  Select Account to Link
                </button>
              </div>
            )}

            {connectStep === 4 && (
              <div className="flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-lg text-deep-navy">Confirm Account Details</h2>
                <input
                  type="text"
                  value={accountNameInput}
                  onChange={(e) => setAccountNameInput(e.target.value)}
                  placeholder="Page or Account Name"
                  className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
                />
                <input
                  type="text"
                  value={handleInput}
                  onChange={(e) => setHandleInput(e.target.value)}
                  placeholder="@handle"
                  className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
                />
                <button
                  type="button"
                  onClick={() => void finishConnect()}
                  className="mt-2 rounded bg-primary text-on-primary min-h-[42px] font-label text-label-md"
                >
                  Complete Connection
                </button>
              </div>
            )}

            {connectStep === 5 && (
              <div className="flex flex-col items-center text-center gap-gutter-md py-4">
                <span className="material-symbols-outlined text-headline-lg text-success">check_circle</span>
                <h2 className="font-title text-title-lg text-deep-navy">Account Connected</h2>
                <button
                  type="button"
                  onClick={() => setConnectOpen(false)}
                  className="w-full rounded bg-primary text-on-primary min-h-[42px] font-label text-label-md"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Disconnect Modal */}
      {disconnectTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-sm bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-deep-navy">Disconnect {disconnectTarget.name}?</h2>
            <p className="font-body text-body-sm text-on-surface-secondary">
              Scheduled posts targeting this {disconnectTarget.platform} account will pause until reconnected.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDisconnectTarget(null)}
                className="rounded border border-outline px-4 min-h-[38px] font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void deleteSocialAccount(disconnectTarget.id);
                  showToast(`Disconnected ${disconnectTarget.name}`);
                  setDisconnectTarget(null);
                }}
                className="rounded bg-error text-on-primary px-4 min-h-[38px] font-label text-label-md"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
