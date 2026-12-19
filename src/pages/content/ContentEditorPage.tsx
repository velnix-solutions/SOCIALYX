import React, { useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { MediaArtwork, PlatformIcon } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';
import { authorizedApiFetch } from '../../services/apiClient';
import type { ContentDraft } from '../../types';

const PLATFORM_LIMITS: Record<string, number> = {
  LinkedIn: 3000,
  Instagram: 2200,
  X: 280,
};

interface VersionSnapshot {
  id: string;
  label: string;
  time: string;
  hook: string;
  body: string;
  cta: string;
}

export function ContentEditorPage() {
  const {
    activeWorkspace,
    drafts,
    activeDraftId,
    setActiveDraftId,
    saveDraft,
    mediaAssets,
    addCalendarPost,
    navigate,
    showToast,
  } = useAppState();

  const current = drafts.find((d) => d.id === activeDraftId) || drafts[0];

  const [title, setTitle] = useState(current?.title || '');
  const [status, setStatus] = useState<ContentDraft['status']>(current?.status || 'Draft');
  const [platformTab, setPlatformTab] = useState<'LinkedIn' | 'Instagram' | 'X'>('LinkedIn');
  const [hook, setHook] = useState(current?.hook || '');
  const [body, setBody] = useState(current?.body || '');
  const [cta, setCta] = useState(current?.cta || '');
  const [hashtags, setHashtags] = useState(current?.hashtags || '');

  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);

  const [customInstruction, setCustomInstruction] = useState('');
  const [assistLoading, setAssistLoading] = useState(false);
  const [assistError, setAssistError] = useState('');
  const [diffSuggestion, setDiffSuggestion] = useState<string | null>(null);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [versions, setVersions] = useState<VersionSnapshot[]>([
    {
      id: 'v1',
      label: 'Initial Studio Export',
      time: 'Earlier today',
      hook: current?.hook || '',
      body: current?.body || '',
      cta: current?.cta || '',
    },
  ]);

  const [unsavedDialog, setUnsavedDialog] = useState(false);

  const loadDraftIntoEditor = (d: ContentDraft) => {
    setActiveDraftId(d.id);
    setTitle(d.title);
    setStatus(d.status);
    setHook(d.hook);
    setBody(d.body);
    setCta(d.cta);
    setHashtags(d.hashtags);
    setDirty(false);
  };

  const applyBodyEdit = (nextBody: string) => {
    setUndoStack((prev) => [...prev.slice(-15), body]);
    setBody(nextBody);
    setDirty(true);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setBody(prev);
  };

  const handleSave = async () => {
    if (!current) return;
    await saveDraft({
      ...current,
      title,
      status,
      hook,
      body,
      cta,
      hashtags,
    });
    setVersions((prev) => [
      {
        id: `v-${Date.now()}`,
        label: `Snapshot v${prev.length + 1}`,
        time: 'Just now',
        hook,
        body,
        cta,
      },
      ...prev,
    ]);
    setDirty(false);
    showToast('Draft changes saved');
  };

  const runAssist = async (action: string) => {
    setAssistError('');
    setAssistLoading(true);
    try {
      const resp = await authorizedApiFetch('/api/ai/assist', {
        method: 'POST',
        workspaceId: activeWorkspace?.id,
        body: {
          action,
          instruction: customInstruction,
          brandName: current?.brand || 'Brand',
          platform: platformTab,
          hook,
          body,
          cta,
        },
      });
      const data = (await resp.json()) as { error?: string; suggestion?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'AI assist failed.');
      }
      setDiffSuggestion(data.suggestion || '');
    } catch (err) {
      setAssistError(err instanceof Error ? err.message : 'Failed to run AI assist.');
    } finally {
      setAssistLoading(false);
    }
  };

  const charTotal = useMemo(
    () => `${hook}\n\n${body}\n\n${cta}\n${hashtags}`.length,
    [body, cta, hashtags, hook]
  );
  const charLimit = PLATFORM_LIMITS[platformTab] || 3000;
  const matchedAsset = mediaAssets.find((m) => m.filename === current?.mediaName);

  const scheduleAndGo = async () => {
    await addCalendarPost({
      date: '2026-12-22',
      time: '10:00',
      timeLabel: '10:00 AM',
      title: title || 'Scheduled Draft',
      platform: platformTab === 'X' ? 'LinkedIn' : platformTab,
      brand: current?.brand || 'Velnix Cloud',
      type: current?.format || 'Post',
      status: 'Scheduled',
      version: 'v1',
      thumb: 'card',
      copy: `${hook}\n\n${body}`,
      timezone: 'America/New_York',
      history: ['Scheduled from Content Editor'],
    });
    showToast('Draft scheduled on calendar');
    navigate('/calendar');
  };

  return (
    <AppShell
      title="Content Editor & Preview"
      section="Content"
      headerActions={
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="hidden sm:inline-flex items-center gap-1 rounded border border-outline bg-surface-card px-3 min-h-[38px] font-label text-label-sm text-deep-navy whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-body-md">history</span>
            <span>Versions ({versions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            className="rounded border border-outline bg-surface-card hover:bg-surface px-3 min-h-[38px] font-label text-label-sm text-deep-navy whitespace-nowrap"
          >
            {dirty ? 'Save Changes*' : 'Saved'}
          </button>
          <button
            type="button"
            onClick={() => (dirty ? setUnsavedDialog(true) : void scheduleAndGo())}
            className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap"
          >
            Schedule to Calendar
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-[260px_minmax(0,1fr)_340px] gap-gutter-md items-start">
        {/* Left: Draft Selector, Platform Variations & Checklist */}
        <aside className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-md">
          <div>
            <label className="font-label text-label-sm text-on-surface-secondary">Active Draft</label>
            <select
              value={current?.id}
              onChange={(e) => {
                const d = drafts.find((x) => x.id === e.target.value);
                if (d) loadDraftIntoEditor(d);
              }}
              className="mt-1 w-full rounded border border-outline bg-surface px-2.5 min-h-[38px] text-body-sm"
            >
              {drafts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-label text-label-sm text-on-surface-secondary">Review Status</label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as ContentDraft['status']);
                setDirty(true);
              }}
              className="mt-1 w-full rounded border border-outline bg-surface px-2.5 min-h-[38px] text-body-sm"
            >
              <option value="Draft">Draft</option>
              <option value="In Review">In Review</option>
              <option value="Approved">Approved</option>
              <option value="Scheduled">Scheduled</option>
            </select>
          </div>

          <div>
            <div className="font-label text-label-sm text-on-surface-secondary mb-1">Platform Limits</div>
            <div className="flex flex-col gap-1">
              {(['LinkedIn', 'Instagram', 'X'] as const).map((pl) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => setPlatformTab(pl)}
                  className={`flex items-center justify-between px-3 py-2 rounded border text-left transition-colors ${
                    platformTab === pl ? 'border-primary bg-light-blue text-primary' : 'border-outline bg-surface text-deep-navy'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 font-label text-label-sm">
                    <PlatformIcon platform={pl} size={16} />
                    <span>{pl}</span>
                  </span>
                  <span className="font-mono text-label-sm tabular-nums">{PLATFORM_LIMITS[pl]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-outline flex flex-col gap-1.5">
            <div className="font-label text-label-sm text-on-surface-secondary">Editorial Checklist</div>
            {[
              ['Hook concise (<160 chars)', hook.length > 0 && hook.length <= 160],
              ['Within platform limit', charTotal <= charLimit],
              ['Includes CTA', cta.trim().length > 4],
            ].map(([lbl, ok]) => (
              <div key={String(lbl)} className="flex items-center gap-1.5 text-body-sm">
                <span className={`material-symbols-outlined text-body-md ${ok ? 'text-success' : 'text-error'}`}>
                  {ok ? 'check_circle' : 'error'}
                </span>
                <span className="text-deep-navy">{lbl}</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Center: Editor Canvas & AI Diff */}
        <section className="bg-surface-card border border-outline rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-2">
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setDirty(true);
              }}
              className="font-title text-title-lg text-deep-navy bg-transparent border-0 focus:outline-none flex-1 min-w-[200px]"
            />
            <span
              className={`font-mono text-label-sm tabular-nums ${
                charTotal > charLimit ? 'text-error' : 'text-on-surface-secondary'
              }`}
            >
              {charTotal} / {charLimit} chars
            </span>
          </div>

          {/* Formatting & Undo Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-outline bg-surface p-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="rounded border border-outline bg-surface-card px-2.5 py-1 font-label text-label-sm text-deep-navy disabled:opacity-40"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={() => applyBodyEdit(`${body}\n• `)}
                className="rounded border border-outline bg-surface-card px-2.5 py-1 font-label text-label-sm text-deep-navy"
              >
                + Bullet
              </button>
              <button
                type="button"
                onClick={() => applyBodyEdit(`${body}\n\n—\n`)}
                className="rounded border border-outline bg-surface-card px-2.5 py-1 font-label text-label-sm text-deep-navy"
              >
                Divider
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {['Polish Tone', 'Trim 20%', 'Clarify Value'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  disabled={assistLoading}
                  onClick={() => void runAssist(chip)}
                  className="rounded border border-soft-blue bg-light-blue px-2.5 py-1 font-label text-label-sm text-primary"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Custom AI Instruction */}
          <div className="flex gap-2">
            <input
              type="text"
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              placeholder="Ask AI Editor (e.g. Make the middle section more concrete for agency leads)..."
              className="flex-1 rounded border border-outline px-3 min-h-[38px] text-body-sm"
            />
            <button
              type="button"
              disabled={assistLoading}
              onClick={() => void runAssist('custom')}
              className="rounded bg-primary text-on-primary px-4 min-h-[38px] font-label text-label-sm whitespace-nowrap disabled:opacity-60"
            >
              {assistLoading ? 'Revising...' : 'Apply AI'}
            </button>
          </div>

          {assistError && (
            <div role="alert" className="rounded border border-error bg-error-soft px-3 py-2 text-body-sm text-on-surface">
              {assistError}
            </div>
          )}

          {diffSuggestion !== null && (
            <div className="rounded-md border border-primary bg-light-blue p-gutter-md flex flex-col gap-2">
              <div className="font-label text-label-sm text-primary">Original vs. Suggested Revision</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="rounded border border-outline bg-surface-card p-2.5 text-body-sm text-on-surface-secondary whitespace-pre-wrap max-h-40 overflow-y-auto">
                  {body}
                </div>
                <div className="rounded border border-success bg-success-soft p-2.5 text-body-sm text-deep-navy whitespace-pre-wrap max-h-40 overflow-y-auto">
                  {diffSuggestion}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    applyBodyEdit(diffSuggestion);
                    setDiffSuggestion(null);
                    showToast('Accepted AI revision');
                  }}
                  className="rounded bg-primary text-on-primary px-3 py-1 font-label text-label-sm"
                >
                  Accept
                </button>
                <button
                  type="button"
                  onClick={() => setDiffSuggestion(null)}
                  className="rounded border border-outline bg-surface-card px-3 py-1 font-label text-label-sm"
                >
                  Reject
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="font-label text-label-sm text-on-surface-secondary">Hook</label>
            <textarea
              rows={2}
              value={hook}
              onChange={(e) => {
                setHook(e.target.value);
                setDirty(true);
              }}
              className="rounded border border-outline p-3 text-body-md text-deep-navy"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-label text-label-sm text-on-surface-secondary">Main Copy</label>
            <textarea
              rows={8}
              value={body}
              onChange={(e) => applyBodyEdit(e.target.value)}
              className="rounded border border-outline p-3 text-body-md text-deep-navy"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm text-on-surface-secondary">Call to Action</label>
              <input
                type="text"
                value={cta}
                onChange={(e) => {
                  setCta(e.target.value);
                  setDirty(true);
                }}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm text-on-surface-secondary">Hashtags</label>
              <input
                type="text"
                value={hashtags}
                onChange={(e) => {
                  setHashtags(e.target.value);
                  setDirty(true);
                }}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              />
            </div>
          </div>
        </section>

        {/* Right: Platform Preview */}
        <aside className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-title text-title-md text-deep-navy">{platformTab} Feed Preview</span>
            <PlatformIcon platform={platformTab} size={20} />
          </div>

          <div className="rounded-md border border-outline bg-surface p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-label text-label-sm inline-flex items-center justify-center">
                VC
              </span>
              <div>
                <div className="font-label text-label-md text-deep-navy">{current?.brand || 'Velnix Cloud'}</div>
                <div className="font-body text-label-sm text-on-surface-secondary">Sponsored · Just now</div>
              </div>
            </div>
            <p className="font-label text-body-sm text-deep-navy">{hook}</p>
            <p className="font-body text-body-sm text-on-surface-secondary whitespace-pre-wrap">{body}</p>
            {matchedAsset && (
              <div className="rounded overflow-hidden border border-outline aspect-[16/10]">
                <MediaArtwork
                  kind={matchedAsset.artwork}
                  accent={matchedAsset.accent}
                  previewDataUrl={matchedAsset.previewDataUrl}
                  alt={matchedAsset.alt}
                />
              </div>
            )}
            <p className="font-body text-body-sm text-deep-navy">{cta}</p>
            <p className="font-body text-label-sm text-primary">{hashtags}</p>
          </div>
        </aside>
      </div>

      {/* Version History Drawer */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end">
          <div className="w-full max-w-md bg-surface-card h-full shadow-2xl border-l border-outline p-gutter-lg flex flex-col gap-gutter-md overflow-y-auto">
            <div className="flex items-center justify-between border-b border-outline pb-2">
              <h2 className="font-title text-title-lg text-deep-navy">Version History</h2>
              <button type="button" onClick={() => setHistoryOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {versions.map((v) => (
              <div key={v.id} className="rounded border border-outline bg-surface p-gutter-md flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-deep-navy">{v.label}</span>
                  <span className="font-body text-label-sm text-on-surface-muted">{v.time}</span>
                </div>
                <p className="font-body text-body-sm text-on-surface-secondary line-clamp-3">{v.body}</p>
                <button
                  type="button"
                  onClick={() => {
                    setHook(v.hook);
                    setBody(v.body);
                    setCta(v.cta);
                    setHistoryOpen(false);
                    showToast(`Restored ${v.label}`);
                  }}
                  className="self-start font-label text-label-sm text-primary hover:underline"
                >
                  Restore Version
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Unsaved Changes Dialog */}
      {unsavedDialog && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-md bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-deep-navy">Save changes before scheduling?</h2>
            <p className="font-body text-body-sm text-on-surface-secondary">
              You have unsaved edits in your draft. Save them before adding this post to the Content Calendar.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUnsavedDialog(false)}
                className="rounded border border-outline px-4 min-h-[40px] font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setUnsavedDialog(false);
                  void handleSave().then(() => scheduleAndGo());
                }}
                className="rounded bg-primary text-on-primary px-4 min-h-[40px] font-label text-label-md"
              >
                Save & Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
