import React, { useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { PlatformIcon } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';
import { authorizedApiFetch } from '../../services/apiClient';
import type { ContentIdea } from '../../types';

const STATUS_TABS: Array<'All' | ContentIdea['status']> = [
  'All',
  'Inbox',
  'In Progress',
  'Ready to Create',
  'Archived',
];

export function ContentIdeasPage() {
  const { activeWorkspace, ideas, addIdea, updateIdea, brands, navigate, showToast } = useAppState();

  const [statusTab, setStatusTab] = useState<'All' | ContentIdea['status']>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'kanban'>('grid');
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('All');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const [drawerIdea, setDrawerIdea] = useState<ContentIdea | null>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);

  // New Idea form
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newAngle, setNewAngle] = useState('');
  const [newBrand, setNewBrand] = useState(brands[0]?.name || 'Velnix Cloud');
  const [newPlatform, setNewPlatform] = useState('LinkedIn');
  const [newPriority, setNewPriority] = useState<ContentIdea['priority']>('Medium');
  const [newFormat, setNewFormat] = useState('Carousel');

  // AI Idea generator modal
  const [aiTopic, setAiTopic] = useState('');
  const [aiBrand, setAiBrand] = useState(brands[0]?.name || 'Velnix Cloud');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiSuggestions, setAiSuggestions] = useState<
    Array<{ title: string; description: string; angle: string; category: string; platform: string; format: string }>
  >([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ideas.filter((i) => {
      if (statusTab !== 'All' && i.status !== statusTab) return false;
      if (brandFilter !== 'All' && i.brand !== brandFilter) return false;
      if (platformFilter !== 'All' && i.platform !== platformFilter) return false;
      if (priorityFilter !== 'All' && i.priority !== priorityFilter) return false;
      if (q && !i.title.toLowerCase().includes(q) && !i.description.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [brandFilter, ideas, platformFilter, priorityFilter, search, statusTab]);

  const handleCreateIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await addIdea({
      title: newTitle.trim(),
      description: newDesc.trim() || 'Editorial concept added to workspace.',
      angle: newAngle.trim() || 'Actionable breakdown with practical takeaways.',
      brand: newBrand,
      category: 'Educational',
      priority: newPriority,
      status: 'Inbox',
      platform: newPlatform,
      format: newFormat,
      source: 'Manual',
      relatedTrend: '',
    });
    showToast(`Added idea "${newTitle.trim()}"`);
    setNewTitle('');
    setNewDesc('');
    setNewAngle('');
    setNewModalOpen(false);
  };

  const handleGenerateIdeas = async () => {
    setAiLoading(true);
    setAiError('');
    try {
      const brandObj = brands.find((b) => b.name === aiBrand);
      const resp = await authorizedApiFetch('/api/ai/generate-ideas', {
        method: 'POST',
        workspaceId: activeWorkspace?.id,
        body: {
          brand: aiBrand,
          audience: brandObj?.audience || 'Marketing teams and founders',
          topic: aiTopic.trim() || 'AI-powered workflow clarity and campaign planning',
          platforms: ['LinkedIn', 'Instagram'],
          count: 3,
        },
      });
      const data = (await resp.json()) as {
        error?: string;
        ideas?: Array<{ title: string; description: string; angle: string; category: string; platform: string; format: string }>;
      };
      if (!resp.ok) {
        throw new Error(data.error || 'Failed to generate AI ideas.');
      }
      setAiSuggestions(Array.isArray(data.ideas) ? data.ideas : []);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI ideas.');
    } finally {
      setAiLoading(false);
    }
  };

  const saveAiIdea = async (item: (typeof aiSuggestions)[number]) => {
    await addIdea({
      title: item.title,
      description: item.description,
      angle: item.angle,
      brand: aiBrand,
      category: item.category || 'Educational',
      priority: 'High',
      status: 'Inbox',
      platform: item.platform || 'LinkedIn',
      format: item.format || 'Carousel',
      source: 'AI Generator',
      relatedTrend: aiTopic.trim() || 'AI Topic Ideation',
    });
    setAiSuggestions((prev) => prev.filter((x) => x.title !== item.title));
    showToast(`Saved idea "${item.title}"`);
  };

  return (
    <AppShell
      title="Content Ideas"
      section="Content"
      headerActions={
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setAiModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded border border-primary bg-light-blue hover:bg-soft-blue text-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-body-md">auto_awesome</span>
            <span>Generate AI Ideas</span>
          </button>
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-body-md">add</span>
            <span>New Idea</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-gutter-lg">
        {/* Status Tabs + View Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const count = tab === 'All' ? ideas.length : ideas.filter((i) => i.status === tab).length;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusTab(tab)}
                  className={`rounded-full px-3 py-1.5 font-label text-label-sm border whitespace-nowrap transition-colors ${
                    statusTab === tab
                      ? 'border-primary bg-light-blue text-primary'
                      : 'border-outline bg-surface-card text-on-surface-secondary hover:text-deep-navy'
                  }`}
                >
                  {tab} ({count})
                </button>
              );
            })}
          </div>

          <div className="inline-flex items-center rounded border border-outline bg-surface-card p-0.5">
            {(['grid', 'list', 'kanban'] as const).map((vm) => (
              <button
                key={vm}
                type="button"
                onClick={() => setViewMode(vm)}
                className={`px-3 py-1 rounded font-label text-label-sm capitalize ${
                  viewMode === vm ? 'bg-light-blue text-primary' : 'text-on-surface-secondary'
                }`}
              >
                {vm}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-wrap items-center gap-gutter-sm">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ideas..."
            className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm w-56"
          />
          <select
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
            className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm"
          >
            <option value="All">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm"
          >
            <option value="All">All Platforms</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Instagram">Instagram</option>
            <option value="Facebook">Facebook</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        {/* Kanban View */}
        {viewMode === 'kanban' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-start">
            {(['Inbox', 'In Progress', 'Ready to Create'] as const).map((col) => {
              const colItems = filtered.filter((i) => i.status === col);
              return (
                <div
                  key={col}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const id = e.dataTransfer.getData('text/plain');
                    if (id) void updateIdea(id, { status: col });
                  }}
                  className="bg-surface-secondary border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm min-h-[320px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-title text-title-md text-deep-navy">{col}</span>
                    <span className="rounded-full bg-surface-card border border-outline px-2 py-0.5 font-label text-label-sm tabular-nums">
                      {colItems.length}
                    </span>
                  </div>
                  {colItems.map((idea) => (
                    <div
                      key={idea.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', idea.id)}
                      className="bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs cursor-grab"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-primary">{idea.brand}</span>
                        <span className="font-label text-label-sm text-on-surface-secondary">{idea.priority}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDrawerIdea(idea)}
                        className="text-left font-title text-title-md text-deep-navy hover:text-primary"
                      >
                        {idea.title}
                      </button>
                      <div className="flex items-center justify-between pt-2">
                        <span className="inline-flex items-center gap-1 font-body text-label-sm text-on-surface-secondary">
                          <PlatformIcon platform={idea.platform} size={14} />
                          <span>{idea.format}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate(`/content-studio?ideaId=${idea.id}`)}
                          className="font-label text-label-sm text-primary hover:underline"
                        >
                          Create →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ) : viewMode === 'list' ? (
          <div className="bg-surface-card border border-outline rounded-lg divide-y divide-outline">
            {filtered.map((idea) => (
              <div key={idea.id} className="p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md min-w-0">
                  <PlatformIcon platform={idea.platform} size={20} />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setDrawerIdea(idea)}
                      className="font-title text-title-md text-deep-navy hover:text-primary text-left truncate block"
                    >
                      {idea.title}
                    </button>
                    <div className="font-body text-body-sm text-on-surface-secondary">
                      {idea.brand} · {idea.format} · {idea.priority} Priority
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <select
                    value={idea.status}
                    onChange={(e) => void updateIdea(idea.id, { status: e.target.value as ContentIdea['status'] })}
                    className="rounded border border-outline bg-surface px-2.5 py-1 font-label text-label-sm"
                  >
                    <option value="Inbox">Inbox</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Ready to Create">Ready to Create</option>
                    <option value="Archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => navigate(`/content-studio?ideaId=${idea.id}`)}
                    className="rounded bg-primary text-on-primary px-3 py-1.5 font-label text-label-sm whitespace-nowrap"
                  >
                    Create Content
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
            {filtered.map((idea) => (
              <article
                key={idea.id}
                className="bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-light-blue text-primary px-2.5 py-0.5 font-label text-label-sm">
                      {idea.status}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                        idea.priority === 'High'
                          ? 'bg-error-soft text-error'
                          : idea.priority === 'Medium'
                          ? 'bg-warning-soft text-warning'
                          : 'bg-surface-secondary text-on-surface-secondary'
                      }`}
                    >
                      {idea.priority}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDrawerIdea(idea)}
                    className="text-left font-title text-title-md text-deep-navy hover:text-primary"
                  >
                    {idea.title}
                  </button>
                  <p className="font-body text-body-sm text-on-surface-secondary line-clamp-2">{idea.description}</p>
                </div>

                <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-secondary">
                    <PlatformIcon platform={idea.platform} size={16} />
                    <span>{idea.brand}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/content-studio?ideaId=${idea.id}`)}
                    className="rounded bg-primary hover:bg-primary-hover text-on-primary px-3 py-1.5 font-label text-label-sm whitespace-nowrap"
                  >
                    Create Content
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Idea Detail Drawer */}
      {drawerIdea && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end">
          <div className="w-full max-w-lg bg-surface-card h-full shadow-2xl border-l border-outline flex flex-col justify-between overflow-y-auto">
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-2 border-b border-outline pb-gutter-md">
                <div>
                  <span className="font-label text-label-sm text-primary">{drawerIdea.brand} · {drawerIdea.platform}</span>
                  <h2 className="font-headline text-headline-md text-deep-navy mt-1">{drawerIdea.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerIdea(null)}
                  className="w-8 h-8 rounded border border-outline inline-flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-title-md">close</span>
                </button>
              </div>
              <div>
                <div className="font-label text-label-sm text-on-surface-secondary">Brief</div>
                <p className="font-body text-body-md text-deep-navy mt-1">{drawerIdea.description}</p>
              </div>
              <div className="rounded border border-soft-blue bg-light-blue p-gutter-md">
                <div className="font-label text-label-sm text-primary">Recommended Angle</div>
                <p className="font-body text-body-sm text-deep-navy mt-1">{drawerIdea.angle}</p>
              </div>
              <div>
                <div className="font-label text-label-sm text-on-surface-secondary mb-1">Workflow Stage</div>
                <select
                  value={drawerIdea.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as ContentIdea['status'];
                    void updateIdea(drawerIdea.id, { status: nextStatus });
                    setDrawerIdea({ ...drawerIdea, status: nextStatus });
                  }}
                  className="w-full rounded border border-outline px-3 min-h-[40px] text-body-sm"
                >
                  <option value="Inbox">Inbox</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Ready to Create">Ready to Create</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            </div>
            <div className="p-gutter-lg border-t border-outline bg-surface flex justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => setDrawerIdea(null)}
                className="rounded border border-outline bg-surface-card px-gutter-md min-h-[42px] font-label text-label-md"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => navigate(`/content-studio?ideaId=${drawerIdea.id}`)}
                className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg min-h-[42px] font-label text-label-md"
              >
                Open in AI Content Studio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Idea Modal */}
      {newModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <form
            onSubmit={(e) => void handleCreateIdea(e)}
            className="w-full max-w-lg bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between border-b border-outline pb-2">
              <h2 className="font-title text-title-lg text-deep-navy">New Content Idea</h2>
              <button type="button" onClick={() => setNewModalOpen(false)} className="text-on-surface-secondary">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Idea title..."
              className="rounded border border-outline px-3 min-h-[42px] text-body-md"
            />
            <textarea
              rows={3}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Description or summary..."
              className="rounded border border-outline px-3 py-2 text-body-sm"
            />
            <input
              type="text"
              value={newAngle}
              onChange={(e) => setNewAngle(e.target.value)}
              placeholder="Editorial angle or hook direction..."
              className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
            />
            <div className="grid grid-cols-2 gap-gutter-sm">
              <select
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
              <select
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value)}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              >
                <option value="LinkedIn">LinkedIn</option>
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
              </select>
              <select
                value={newFormat}
                onChange={(e) => setNewFormat(e.target.value)}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              >
                <option value="Carousel">Carousel</option>
                <option value="Reel">Reel</option>
                <option value="Post">Post</option>
              </select>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as ContentIdea['priority'])}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewModalOpen(false)}
                className="rounded border border-outline px-4 min-h-[40px] font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-primary text-on-primary px-5 min-h-[40px] font-label text-label-md"
              >
                Save Idea
              </button>
            </div>
          </form>
        </div>
      )}

      {/* AI Ideas Generator Modal */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-2xl bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-outline pb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">auto_awesome</span>
                <h2 className="font-title text-title-lg text-deep-navy">Generate AI Content Ideas</h2>
              </div>
              <button type="button" onClick={() => setAiModalOpen(false)} className="text-on-surface-secondary">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <select
                value={aiBrand}
                onChange={(e) => setAiBrand(e.target.value)}
                className="rounded border border-outline px-3 min-h-[42px] text-body-sm"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Topic or campaign focus..."
                className="sm:col-span-2 rounded border border-outline px-3 min-h-[42px] text-body-sm"
              />
            </div>

            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleGenerateIdeas()}
              className="rounded bg-primary hover:bg-primary-hover text-on-primary min-h-[42px] font-label text-label-md disabled:opacity-60"
            >
              {aiLoading ? 'Generating Ideas with Gemini...' : 'Generate 3 Content Ideas'}
            </button>

            {aiError && (
              <div role="alert" className="rounded border border-error bg-error-soft px-3 py-2 text-body-sm text-on-surface">
                {aiError}
              </div>
            )}

            {aiSuggestions.length > 0 && (
              <div className="flex flex-col gap-gutter-sm">
                {aiSuggestions.map((s) => (
                  <div key={s.title} className="rounded border border-outline bg-surface p-gutter-md flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-label text-label-sm text-primary">
                          {s.platform} · {s.format}
                        </span>
                        <h3 className="font-title text-title-md text-deep-navy">{s.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => void saveAiIdea(s)}
                        className="rounded bg-primary text-on-primary px-3 py-1 font-label text-label-sm shrink-0"
                      >
                        Save Idea
                      </button>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-secondary">{s.description}</p>
                    <p className="font-body text-label-sm text-deep-navy">Angle: {s.angle}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
