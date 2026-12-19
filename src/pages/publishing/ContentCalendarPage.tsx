import React, { useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { CalendarThumb, PlatformIcon } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';
import type { CalendarPost } from '../../types';

const DAYS_IN_DEC = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1;
  return `2026-12-${String(day).padStart(2, '0')}`;
});

export function ContentCalendarPage() {
  const { calendarPosts, addCalendarPost, updateCalendarPost, deleteCalendarPost, brands, showToast } =
    useAppState();

  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [panelOpen, setPanelOpen] = useState(true);
  const [selectedPost, setSelectedPost] = useState<CalendarPost | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const [postTitle, setPostTitle] = useState('');
  const [postDate, setPostDate] = useState('2026-12-22');
  const [postTime, setPostTime] = useState('10:00');
  const [postPlatform, setPostPlatform] = useState('LinkedIn');
  const [postBrand, setPostBrand] = useState(brands[0]?.name || 'Velnix Cloud');
  const [postCopy, setPostCopy] = useState('');
  const [scheduleError, setScheduleError] = useState('');

  const filtered = useMemo(
    () => calendarPosts.filter((p) => platformFilter === 'All' || p.platform === platformFilter),
    [calendarPosts, platformFilter]
  );

  const scheduledCount = filtered.filter((p) => p.status === 'Scheduled').length;
  const publishedCount = filtered.filter((p) => p.status === 'Published').length;
  const draftCount = filtered.filter((p) => p.status === 'Draft').length;

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setScheduleError('');
    if (!postTitle.trim()) {
      setScheduleError('Enter a post title.');
      return;
    }
    if (postDate < '2026-12-18') {
      setScheduleError('Cannot schedule posts in the past (before Dec 18, 2026).');
      return;
    }
    await addCalendarPost({
      date: postDate,
      time: postTime,
      timeLabel: `${postTime} EST`,
      title: postTitle.trim(),
      platform: postPlatform,
      brand: postBrand,
      type: 'Post',
      status: 'Scheduled',
      version: 'v1',
      thumb: 'card',
      copy: postCopy.trim() || postTitle.trim(),
      timezone: 'America/New_York',
      history: ['Scheduled on Content Calendar'],
    });
    showToast(`Scheduled "${postTitle.trim()}" for ${postDate}`);
    setPostTitle('');
    setPostCopy('');
    setScheduleOpen(false);
  };

  return (
    <AppShell
      title="Content Calendar"
      section="Publishing"
      headerActions={
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setPanelOpen((p) => !p)}
            className="hidden xl:inline-flex items-center gap-1 rounded border border-outline bg-surface-card px-3 min-h-[38px] font-label text-label-sm text-on-surface-secondary"
          >
            <span>{panelOpen ? 'Hide Planning Panel' : 'Show Planning Panel'}</span>
          </button>
          <button
            type="button"
            onClick={() => setScheduleOpen(true)}
            className="inline-flex items-center gap-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-body-md">add</span>
            <span>Schedule Post</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-gutter-lg">
        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          {[
            ['Scheduled', scheduledCount, 'text-primary'],
            ['Drafts', draftCount, 'text-deep-navy'],
            ['Published', publishedCount, 'text-success'],
            ['Total in Dec 2026', filtered.length, 'text-deep-navy'],
          ].map(([lbl, val, cls]) => (
            <div key={String(lbl)} className="bg-surface-card border border-outline rounded-lg p-gutter-md">
              <div className="font-label text-label-sm text-on-surface-secondary">{lbl}</div>
              <div className={`font-headline text-headline-md tabular-nums mt-1 ${cls}`}>{val}</div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <h2 className="font-title text-title-lg text-deep-navy">December 2026</h2>
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="rounded border border-outline bg-surface px-3 min-h-[36px] text-body-sm"
            >
              <option value="All">All Platforms</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
            </select>
          </div>
          <div className="inline-flex rounded border border-outline bg-surface p-0.5">
            {(['month', 'week', 'day'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`px-3 py-1 rounded font-label text-label-sm capitalize ${
                  view === v ? 'bg-surface-card text-primary shadow-sm' : 'text-on-surface-secondary'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid grid-cols-1 gap-gutter-md items-start ${panelOpen ? 'xl:grid-cols-[minmax(0,1fr)_310px]' : ''}`}>
          {/* Calendar View */}
          {view === 'month' ? (
            <div className="bg-surface-card border border-outline rounded-lg overflow-hidden">
              <div className="grid grid-cols-7 border-b border-outline bg-surface">
                {['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'].map((d) => (
                  <div key={d} className="p-2 text-center font-label text-label-sm text-on-surface-secondary">
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 divide-x divide-y divide-outline">
                {DAYS_IN_DEC.map((dateStr) => {
                  const dayNum = Number(dateStr.slice(-2));
                  const isToday = dateStr === '2026-12-18';
                  const dayPosts = filtered.filter((p) => p.date === dateStr);
                  return (
                    <div
                      key={dateStr}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        const id = e.dataTransfer.getData('text/plain');
                        if (id && dateStr >= '2026-12-18') {
                          void updateCalendarPost(id, { date: dateStr });
                          showToast(`Rescheduled post to Dec ${dayNum}`);
                        }
                      }}
                      className={`min-h-[116px] p-1.5 flex flex-col gap-1 ${isToday ? 'bg-light-blue/50' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-label text-label-sm tabular-nums ${
                            isToday ? 'bg-primary text-on-primary' : 'text-on-surface-secondary'
                          }`}
                        >
                          {dayNum}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPostDate(dateStr);
                            setScheduleOpen(true);
                          }}
                          title="Schedule on this date"
                          className="text-on-surface-muted hover:text-primary text-body-sm"
                        >
                          +
                        </button>
                      </div>
                      {dayPosts.map((post) => (
                        <button
                          key={post.id}
                          type="button"
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData('text/plain', post.id)}
                          onClick={() => setSelectedPost(post)}
                          className="w-full text-left rounded border border-outline bg-surface-card hover:border-primary p-1.5 shadow-xs flex flex-col gap-0.5"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <PlatformIcon platform={post.platform} size={12} />
                            <span className="font-mono text-[10px] text-on-surface-muted">{post.time}</span>
                          </div>
                          <span className="font-label text-label-sm text-deep-navy truncate">{post.title}</span>
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-surface-card border border-outline rounded-lg divide-y divide-outline">
              {(view === 'day' ? filtered.filter((p) => p.date === '2026-12-18') : filtered).map((post) => (
                <div key={post.id} className="p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div className="w-16 h-10 rounded overflow-hidden border border-outline shrink-0">
                      <CalendarThumb kind={post.thumb} />
                    </div>
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        className="font-title text-title-md text-deep-navy hover:text-primary truncate block"
                      >
                        {post.title}
                      </button>
                      <div className="font-body text-body-sm text-on-surface-secondary tabular-nums">
                        {post.date} · {post.timeLabel} · {post.platform} · {post.brand}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-light-blue text-primary px-3 py-1 font-label text-label-sm">
                    {post.status}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Planning Panel */}
          {panelOpen && (
            <aside className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-md">
              <h3 className="font-title text-title-md text-deep-navy">Upcoming Queue</h3>
              <div className="flex flex-col gap-2">
                {filtered
                  .filter((p) => p.status === 'Scheduled')
                  .slice(0, 5)
                  .map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPost(p)}
                      className="text-left p-2.5 rounded border border-outline bg-surface hover:border-primary flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 font-label text-label-sm text-primary">
                          <PlatformIcon platform={p.platform} size={14} />
                          <span>{p.date}</span>
                        </span>
                        <span className="font-mono text-label-sm text-on-surface-secondary">{p.time}</span>
                      </div>
                      <div className="font-label text-label-md text-deep-navy truncate">{p.title}</div>
                    </button>
                  ))}
              </div>
              <div className="rounded border border-soft-blue bg-light-blue p-gutter-sm">
                <div className="font-label text-label-sm text-primary">Optimal Cadence Tip</div>
                <p className="font-body text-body-sm text-deep-navy mt-0.5">
                  Tue–Thu 10:00 AM slots currently achieve the highest B2B LinkedIn reach across your workspace.
                </p>
              </div>
            </aside>
          )}
        </div>
      </div>

      {/* Post Detail Drawer */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end">
          <div className="w-full max-w-md bg-surface-card h-full shadow-2xl border-l border-outline p-gutter-lg flex flex-col justify-between overflow-y-auto">
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-outline pb-2">
                <div className="flex items-center gap-2">
                  <PlatformIcon platform={selectedPost.platform} size={20} />
                  <h2 className="font-title text-title-lg text-deep-navy">{selectedPost.title}</h2>
                </div>
                <button type="button" onClick={() => setSelectedPost(null)}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="font-body text-body-sm text-on-surface-secondary">
                {selectedPost.brand} · {selectedPost.date} at {selectedPost.timeLabel}
              </div>
              <div className="rounded border border-outline bg-surface p-gutter-md font-body text-body-sm text-deep-navy whitespace-pre-wrap">
                {selectedPost.copy}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void updateCalendarPost(selectedPost.id, { status: 'Published' });
                    showToast('Marked as published');
                    setSelectedPost(null);
                  }}
                  className="rounded bg-success text-on-primary px-3 py-1.5 font-label text-label-sm"
                >
                  Publish Now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void addCalendarPost({
                      ...selectedPost,
                      date: '2026-12-23',
                      title: `${selectedPost.title} (Copy)`,
                      status: 'Draft',
                    });
                    showToast('Duplicated post to Dec 23');
                    setSelectedPost(null);
                  }}
                  className="rounded border border-outline px-3 py-1.5 font-label text-label-sm text-deep-navy"
                >
                  Duplicate
                </button>
              </div>
            </div>
            <div className="pt-gutter-md border-t border-outline flex justify-between">
              <button
                type="button"
                onClick={() => {
                  void deleteCalendarPost(selectedPost.id);
                  showToast('Removed post from calendar');
                  setSelectedPost(null);
                }}
                className="rounded border border-error bg-error-soft text-error px-4 min-h-[40px] font-label text-label-sm"
              >
                Remove Post
              </button>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="rounded bg-primary text-on-primary px-4 min-h-[40px] font-label text-label-md"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {scheduleOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <form
            onSubmit={(e) => void handleScheduleSubmit(e)}
            className="w-full max-w-md bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between border-b border-outline pb-2">
              <h2 className="font-title text-title-lg text-deep-navy">Schedule Content</h2>
              <button type="button" onClick={() => setScheduleOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {scheduleError && (
              <div className="rounded border border-error bg-error-soft px-3 py-2 text-body-sm text-on-surface">
                {scheduleError}
              </div>
            )}
            <input
              type="text"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="Post title..."
              className="rounded border border-outline px-3 min-h-[42px] text-body-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={postDate}
                onChange={(e) => setPostDate(e.target.value)}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              />
              <input
                type="time"
                value={postTime}
                onChange={(e) => setPostTime(e.target.value)}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              />
              <select
                value={postPlatform}
                onChange={(e) => setPostPlatform(e.target.value)}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              >
                <option value="LinkedIn">LinkedIn</option>
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
              </select>
              <select
                value={postBrand}
                onChange={(e) => setPostBrand(e.target.value)}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              value={postCopy}
              onChange={(e) => setPostCopy(e.target.value)}
              placeholder="Caption or post copy..."
              className="rounded border border-outline px-3 py-2 text-body-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setScheduleOpen(false)}
                className="rounded border border-outline px-4 min-h-[40px] font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-primary text-on-primary px-5 min-h-[40px] font-label text-label-md"
              >
                Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
