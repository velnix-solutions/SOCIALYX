import React, { useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { useAppState } from '../../context/AppStateContext';
import type { BrandItem } from '../../types';

const VOICE_OPTIONS = [
  'Authoritative',
  'Clear',
  'Practical',
  'Warm',
  'Conversational',
  'Editorial',
  'Empathetic',
  'Educational',
  'Analytical',
  'Professional',
];

const INDUSTRY_OPTIONS = [
  'SaaS / Technology',
  'E-Commerce / Retail',
  'Healthcare & Wellness',
  'Finance & Fintech',
  'Creative Studio',
  'Marketing & Advertising',
];

export function BrandHubPage() {
  const { brands, addBrand, updateBrand, toggleBrandStatus, navigate, showToast } = useAppState();

  const [mode, setMode] = useState<'overview' | 'form' | 'detail'>('overview');
  const [selectedBrand, setSelectedBrand] = useState<BrandItem | null>(null);
  const [viewLayout, setViewLayout] = useState<'grid' | 'list'>('grid');
  const [emptyPreview, setEmptyPreview] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Archived'>('All');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'updated' | 'name'>('updated');

  const [confirmBrand, setConfirmBrand] = useState<BrandItem | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState(INDUSTRY_OPTIONS[0]);
  const [description, setDescription] = useState('');
  const [audience, setAudience] = useState('');
  const [voices, setVoices] = useState<string[]>(['Clear', 'Professional']);
  const [language, setLanguage] = useState('EN-US');
  const [restrictedTerms, setRestrictedTerms] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return brands
      .filter((b) => {
        if (statusFilter !== 'All' && b.status !== statusFilter) return false;
        if (industryFilter !== 'All' && b.industry !== industryFilter) return false;
        if (q && !b.name.toLowerCase().includes(q) && !b.description.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => (sortBy === 'name' ? a.name.localeCompare(b.name) : 0));
  }, [brands, industryFilter, search, sortBy, statusFilter]);

  const activeCount = brands.filter((b) => b.status === 'Active').length;
  const archivedCount = brands.filter((b) => b.status === 'Archived').length;

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setIndustry(INDUSTRY_OPTIONS[0]);
    setDescription('');
    setAudience('');
    setVoices(['Clear', 'Professional']);
    setLanguage('EN-US');
    setRestrictedTerms('');
    setFormError('');
    setMode('form');
  };

  const openEdit = (b: BrandItem) => {
    setEditingId(b.id);
    setName(b.name);
    setIndustry(b.industry);
    setDescription(b.description);
    setAudience(b.audience);
    setVoices(b.voices);
    setLanguage(b.language);
    setRestrictedTerms(b.restrictedTerms);
    setFormError('');
    setMode('form');
  };

  const toggleVoice = (v: string) => {
    setVoices((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('Brand name is required.');
      return;
    }
    if (!description.trim()) {
      setFormError('Add a short brand description so AI drafts stay aligned.');
      return;
    }
    const initials =
      name
        .trim()
        .split(/\s+/)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'BR';

    if (editingId) {
      await updateBrand(editingId, {
        name: name.trim(),
        initials,
        industry,
        description: description.trim(),
        audience: audience.trim() || 'Digital marketing leaders',
        voices: voices.length ? voices : ['Professional'],
        language,
        restrictedTerms: restrictedTerms.trim(),
      });
      showToast(`Updated brand profile "${name.trim()}"`);
    } else {
      await addBrand({
        name: name.trim(),
        initials,
        industry,
        description: description.trim(),
        audience: audience.trim() || 'Digital marketing leaders',
        voices: voices.length ? voices : ['Professional'],
        language,
        restrictedTerms: restrictedTerms.trim(),
        status: 'Active',
      });
      showToast(`Created brand "${name.trim()}"`);
    }
    setMode('overview');
  };

  return (
    <AppShell
      title="Brand Hub"
      section="Content"
      headerActions={
        <div className="flex items-center gap-gutter-sm">
          {mode === 'overview' && (
            <button
              type="button"
              onClick={() => setEmptyPreview((v) => !v)}
              className="hidden sm:inline-flex items-center gap-1 rounded border border-outline bg-surface-card px-3 min-h-[38px] font-label text-label-sm text-on-surface-secondary"
            >
              <span>{emptyPreview ? 'Show Brands' : 'Preview Empty State'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-body-md">add</span>
            <span>New Brand</span>
          </button>
        </div>
      }
    >
      {mode === 'form' && (
        <div className="max-w-3xl mx-auto bg-surface-card border border-outline rounded-lg p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between border-b border-outline pb-gutter-md">
            <div>
              <h1 className="font-headline text-headline-md text-deep-navy">
                {editingId ? 'Edit Brand Profile' : 'Create Brand Profile'}
              </h1>
              <p className="font-body text-body-sm text-on-surface-secondary">
                Define voice, target audience, and guardrails used by AI Content Studio.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode('overview')}
              className="rounded border border-outline px-3 py-1.5 font-label text-label-sm text-on-surface-secondary hover:text-deep-navy"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div role="alert" className="rounded border border-error bg-error-soft px-gutter-md py-gutter-sm text-body-sm text-on-surface">
              {formError}
            </div>
          )}

          <form onSubmit={(e) => void handleSave(e)} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-md text-deep-navy">Brand Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Velnix Cloud"
                  className="rounded border border-outline px-3 min-h-[44px] text-body-md focus:border-primary focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-md text-deep-navy">Industry</label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="rounded border border-outline px-3 min-h-[44px] text-body-md focus:border-primary focus:outline-none"
                >
                  {INDUSTRY_OPTIONS.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label text-label-md text-deep-navy">Brand Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what the brand offers and its positioning..."
                className="rounded border border-outline px-3 py-2 text-body-md focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-label text-label-md text-deep-navy">Target Audience</label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g. B2B marketing leads, agency operators"
                className="rounded border border-outline px-3 min-h-[44px] text-body-md focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-label text-label-md text-deep-navy">Brand Voice Attributes</label>
              <div className="flex flex-wrap gap-2">
                {VOICE_OPTIONS.map((v) => {
                  const selected = voices.includes(v);
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => toggleVoice(v)}
                      className={`rounded-full px-3 py-1 font-label text-label-sm border transition-colors ${
                        selected
                          ? 'border-primary bg-light-blue text-primary'
                          : 'border-outline bg-surface text-on-surface-secondary hover:border-secondary-blue'
                      }`}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-md text-deep-navy">Primary Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded border border-outline px-3 min-h-[44px] text-body-md"
                >
                  <option value="EN-US">English (US)</option>
                  <option value="EN-GB">English (UK)</option>
                  <option value="ES">Spanish</option>
                  <option value="FR">French</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-md text-deep-navy">Restricted Terms (Comma-separated)</label>
                <input
                  type="text"
                  value={restrictedTerms}
                  onChange={(e) => setRestrictedTerms(e.target.value)}
                  placeholder='e.g. "guaranteed 10x", "miracle"'
                  className="rounded border border-outline px-3 min-h-[44px] text-body-md"
                />
              </div>
            </div>

            <div className="pt-gutter-md border-t border-outline flex justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => setMode('overview')}
                className="rounded border border-outline px-gutter-lg min-h-[44px] font-label text-label-md text-deep-navy"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-xl min-h-[44px] font-label text-label-md"
              >
                {editingId ? 'Save Changes' : 'Create Brand'}
              </button>
            </div>
          </form>
        </div>
      )}

      {mode === 'detail' && selectedBrand && (
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <button
              type="button"
              onClick={() => setMode('overview')}
              className="inline-flex items-center gap-1 text-primary hover:underline font-label text-label-md"
            >
              <span className="material-symbols-outlined text-title-md">arrow_back</span>
              <span>Back to Brand Hub</span>
            </button>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => openEdit(selectedBrand)}
                className="rounded border border-outline bg-surface-card px-gutter-md min-h-[40px] font-label text-label-md text-deep-navy"
              >
                Edit Brand
              </button>
              <button
                type="button"
                onClick={() => navigate(`/content-studio?brand=${encodeURIComponent(selectedBrand.name)}`)}
                className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[40px] font-label text-label-md"
              >
                Open in AI Studio
              </button>
            </div>
          </div>

          <div className="bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <div className="w-14 h-14 rounded-lg bg-light-blue border border-soft-blue text-primary font-title text-title-lg inline-flex items-center justify-center shrink-0">
                {selectedBrand.initials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-headline text-headline-md text-deep-navy">{selectedBrand.name}</h1>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                      selectedBrand.status === 'Active' ? 'bg-success-soft text-success' : 'bg-surface-secondary text-on-surface-secondary'
                    }`}
                  >
                    {selectedBrand.status}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  {selectedBrand.industry} · {selectedBrand.language} · {selectedBrand.updated}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg pt-gutter-md border-t border-outline">
              <div>
                <div className="font-label text-label-sm text-on-surface-secondary">Positioning & Description</div>
                <p className="font-body text-body-md text-deep-navy mt-1">{selectedBrand.description}</p>
              </div>
              <div>
                <div className="font-label text-label-sm text-on-surface-secondary">Target Audience</div>
                <p className="font-body text-body-md text-deep-navy mt-1">{selectedBrand.audience}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg pt-gutter-md border-t border-outline">
              <div>
                <div className="font-label text-label-sm text-on-surface-secondary mb-2">Voice & Tone Profile</div>
                <div className="flex flex-wrap gap-2">
                  {selectedBrand.voices.map((v) => (
                    <span key={v} className="rounded-full bg-light-blue text-primary px-3 py-1 font-label text-label-sm">
                      {v}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-label text-label-sm text-on-surface-secondary mb-2">Restricted Terms Guardrails</div>
                <div className="rounded border border-outline bg-surface px-3 py-2 font-body text-body-sm text-on-surface-secondary">
                  {selectedBrand.restrictedTerms || 'None configured'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {mode === 'overview' && (
        <div className="flex flex-col gap-gutter-lg">
          {/* Stats Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {[
              ['Total Brands', brands.length, 'branding_watermark'],
              ['Active Brands', activeCount, 'check_circle'],
              ['Archived Brands', archivedCount, 'inventory_2'],
              ['Voice Profiles', brands.reduce((acc, b) => acc + b.voices.length, 0), 'record_voice_over'],
            ].map(([label, val, icon]) => (
              <div key={String(label)} className="bg-surface-card border border-outline rounded-lg p-gutter-md flex items-center justify-between">
                <div>
                  <div className="font-label text-label-sm text-on-surface-secondary">{label}</div>
                  <div className="font-headline text-headline-md text-deep-navy tabular-nums mt-0.5">{val}</div>
                </div>
                <span className="w-10 h-10 rounded bg-light-blue text-primary inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md">{icon}</span>
                </span>
              </div>
            ))}
          </div>

          {/* Filter Toolbar */}
          <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-gutter-sm flex-1">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search brands..."
                className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm w-56"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | 'Active' | 'Archived')}
                className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Archived">Archived</option>
              </select>
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm"
              >
                <option value="All">All Industries</option>
                {INDUSTRY_OPTIONS.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'updated' | 'name')}
                className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm"
              >
                <option value="updated">Sort: Recently Updated</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>
            </div>

            <div className="inline-flex items-center rounded border border-outline bg-surface p-0.5">
              <button
                type="button"
                onClick={() => setViewLayout('grid')}
                className={`px-2.5 py-1 rounded text-body-sm inline-flex items-center gap-1 ${
                  viewLayout === 'grid' ? 'bg-surface-card text-primary shadow-sm' : 'text-on-surface-secondary'
                }`}
              >
                <span className="material-symbols-outlined text-body-md">grid_view</span>
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('list')}
                className={`px-2.5 py-1 rounded text-body-sm inline-flex items-center gap-1 ${
                  viewLayout === 'list' ? 'bg-surface-card text-primary shadow-sm' : 'text-on-surface-secondary'
                }`}
              >
                <span className="material-symbols-outlined text-body-md">view_list</span>
                <span>List</span>
              </button>
            </div>
          </div>

          {emptyPreview || filtered.length === 0 ? (
            <div className="bg-surface-card border border-outline rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-headline-md text-primary">branding_watermark</span>
              <h2 className="font-title text-title-lg text-deep-navy">No matching brand profiles</h2>
              <p className="font-body text-body-sm text-on-surface-secondary max-w-md">
                Create a Brand Hub profile to configure voice guidelines, audience targeting, and content guardrails.
              </p>
              <button
                type="button"
                onClick={openCreate}
                className="mt-2 rounded bg-primary text-on-primary px-gutter-lg min-h-[42px] font-label text-label-md"
              >
                Create First Brand
              </button>
            </div>
          ) : viewLayout === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
              {filtered.map((b) => (
                <article
                  key={b.id}
                  className="bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-secondary-blue transition-colors"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <span className="w-11 h-11 rounded-md bg-light-blue text-primary font-title text-title-md inline-flex items-center justify-center shrink-0">
                          {b.initials}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-title text-title-md text-deep-navy truncate">{b.name}</h3>
                          <div className="font-body text-body-sm text-on-surface-secondary truncate">{b.industry}</div>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-label text-label-sm shrink-0 ${
                          b.status === 'Active' ? 'bg-success-soft text-success' : 'bg-surface-secondary text-on-surface-secondary'
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>

                    <p className="font-body text-body-sm text-on-surface-secondary line-clamp-2">{b.description}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {b.voices.map((v) => (
                        <span key={v} className="rounded-full bg-surface border border-outline px-2.5 py-0.5 font-label text-label-sm text-deep-navy">
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBrand(b);
                        setMode('detail');
                      }}
                      className="font-label text-label-md text-primary hover:underline"
                    >
                      View Profile
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        className="rounded border border-outline px-2.5 py-1 font-label text-label-sm text-deep-navy hover:bg-surface"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmBrand(b)}
                        className="rounded border border-outline px-2.5 py-1 font-label text-label-sm text-on-surface-secondary hover:bg-surface"
                      >
                        {b.status === 'Active' ? 'Archive' : 'Restore'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-surface-card border border-outline rounded-lg overflow-hidden divide-y divide-outline">
              {filtered.map((b) => (
                <div key={b.id} className="p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <span className="w-10 h-10 rounded-md bg-light-blue text-primary font-title text-title-md inline-flex items-center justify-center shrink-0">
                      {b.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="font-title text-title-md text-deep-navy truncate">{b.name}</div>
                      <div className="font-body text-body-sm text-on-surface-secondary truncate">
                        {b.industry} · {b.voices.join(', ')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-sm">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                        b.status === 'Active' ? 'bg-success-soft text-success' : 'bg-surface-secondary text-on-surface-secondary'
                      }`}
                    >
                      {b.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBrand(b);
                        setMode('detail');
                      }}
                      className="rounded border border-outline px-3 py-1 font-label text-label-sm text-primary"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      className="rounded border border-outline px-3 py-1 font-label text-label-sm text-deep-navy"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmBrand(b)}
                      className="rounded border border-outline px-3 py-1 font-label text-label-sm text-on-surface-secondary"
                    >
                      {b.status === 'Active' ? 'Archive' : 'Restore'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Archive / Restore Modal */}
      {confirmBrand && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-md bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-deep-navy">
              {confirmBrand.status === 'Active' ? `Archive ${confirmBrand.name}?` : `Restore ${confirmBrand.name}?`}
            </h2>
            <p className="font-body text-body-sm text-on-surface-secondary">
              {confirmBrand.status === 'Active'
                ? 'Archived brands remain available for reference but are hidden from active campaign defaults.'
                : 'Restoring this brand makes its voice profile active across AI Content Studio and Content Ideas.'}
            </p>
            <div className="flex justify-end gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => setConfirmBrand(null)}
                className="rounded border border-outline px-gutter-md min-h-[40px] font-label text-label-md text-deep-navy"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void toggleBrandStatus(confirmBrand.id);
                  showToast(
                    confirmBrand.status === 'Active'
                      ? `Archived ${confirmBrand.name}`
                      : `Restored ${confirmBrand.name}`
                  );
                  setConfirmBrand(null);
                }}
                className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[40px] font-label text-label-md"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
