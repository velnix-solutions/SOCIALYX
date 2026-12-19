import React, { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { MediaArtwork, PlatformIcon } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';
import { authorizedApiFetch } from '../../services/apiClient';

interface StudioVariation {
  label: string;
  hook: string;
  body: string;
  cta: string;
  hashtags: string;
}

const TONE_OPTIONS = ['Professional', 'Direct', 'Educational', 'Conversational', 'Analytical', 'Warm'];

export function ContentStudioPage() {
  const {
    activeWorkspace,
    brands,
    ideas,
    trends,
    drafts,
    mediaAssets,
    activeDraftId,
    setActiveDraftId,
    saveDraft,
    createDraft,
    routeParams,
    navigate,
    showToast,
  } = useAppState();

  const initialDraft = drafts.find((d) => d.id === activeDraftId) || drafts[0];

  const [mobilePane, setMobilePane] = useState<'config' | 'editor' | 'preview'>('editor');
  const [showPreview, setShowPreview] = useState(true);

  const [selectedBrandName, setSelectedBrandName] = useState(
    routeParams.brand || initialDraft?.brand || brands[0]?.name || 'Velnix Cloud'
  );
  const [sourceMode, setSourceMode] = useState<'idea' | 'trend' | 'custom'>(
    routeParams.ideaId ? 'idea' : 'custom'
  );
  const [selectedIdeaId, setSelectedIdeaId] = useState(routeParams.ideaId || ideas[0]?.id || '');
  const [selectedTrendId, setSelectedTrendId] = useState(trends[0]?.id || '');
  const [brief, setBrief] = useState(
    'Share how structured pre-publish QA checklists help B2B teams scale consistent social output without losing brand voice.'
  );
  const [platforms, setPlatforms] = useState<string[]>([initialDraft?.platform || 'LinkedIn']);
  const [format, setFormat] = useState(initialDraft?.format || 'Carousel');
  const [tones, setTones] = useState<string[]>(['Professional', 'Direct']);
  const [goal, setGoal] = useState('Educate & Build Authority');

  const [variations, setVariations] = useState<StudioVariation[]>([
    {
      label: 'Variation 1',
      hook: initialDraft?.hook || 'Most B2B teams do not have an AI problem—they have a workflow handoff problem.',
      body:
        initialDraft?.body ||
        'When ideation, drafting, and scheduling live in separate docs, brand voice drifts fast.\n\nHere is our 4-step workflow:\n1. Anchor every brief to Brand Hub guidelines\n2. Generate 3 hook variations side by side\n3. Run human review on claims and formatting\n4. Schedule straight to the campaign calendar',
      cta: initialDraft?.cta || 'Save this framework and share how your team handles editorial QA.',
      hashtags: initialDraft?.hashtags || '#B2BMarketing #ContentOperations #SOCIALYX',
    },
  ]);
  const [activeVarIdx, setActiveVarIdx] = useState(0);

  const [draftTitle, setDraftTitle] = useState(initialDraft?.title || 'AI Editorial QA Checklist');
  const [mediaName, setMediaName] = useState(initialDraft?.mediaName || mediaAssets[0]?.filename || '');
  const [mediaMeta, setMediaMeta] = useState(initialDraft?.mediaMeta || '1200 × 630 · PNG');
  const [previewPlatform, setPreviewPlatform] = useState('LinkedIn');

  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [assistLoading, setAssistLoading] = useState(false);
  const [proposal, setProposal] = useState<string | null>(null);

  const [draftsModal, setDraftsModal] = useState(false);
  const [mediaModal, setMediaModal] = useState(false);

  useEffect(() => {
    if (routeParams.ideaId) {
      const found = ideas.find((i) => i.id === routeParams.ideaId);
      if (found) {
        setSourceMode('idea');
        setSelectedIdeaId(found.id);
        setSelectedBrandName(found.brand);
        setPlatforms([found.platform]);
        setFormat(found.format);
        setDraftTitle(found.title);
        setBrief(`${found.description} Angle: ${found.angle}`);
      }
    }
  }, [ideas, routeParams.ideaId]);

  const activeBrand = useMemo(
    () => brands.find((b) => b.name === selectedBrandName) || brands[0],
    [brands, selectedBrandName]
  );

  const activeVar = variations[activeVarIdx] || variations[0];

  const updateCurrentVar = (patch: Partial<StudioVariation>) => {
    setVariations((prev) => prev.map((v, i) => (i === activeVarIdx ? { ...v, ...patch } : v)));
  };

  const togglePlatform = (p: string) => {
    setPlatforms((prev) =>
      prev.includes(p) ? (prev.length > 1 ? prev.filter((x) => x !== p) : prev) : [...prev, p]
    );
    setPreviewPlatform(p);
  };

  const toggleTone = (t: string) => {
    setTones((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const resolveTopic = () => {
    if (sourceMode === 'idea') {
      const item = ideas.find((i) => i.id === selectedIdeaId);
      if (item) return `${item.title}. ${item.description} Angle: ${item.angle}`;
    }
    if (sourceMode === 'trend') {
      const tr = trends.find((t) => t.id === selectedTrendId);
      if (tr) return `${tr.title}. ${tr.summary}`;
    }
    return brief;
  };

  const handleGenerate = async () => {
    setGenError('');
    setGenerating(true);
    try {
      const resp = await authorizedApiFetch('/api/ai/generate-content', {
        method: 'POST',
        workspaceId: activeWorkspace?.id,
        body: {
          brandName: activeBrand?.name || selectedBrandName,
          brandVoice: activeBrand?.voices.join(', ') || 'Professional',
          restrictedTerms: activeBrand?.restrictedTerms || '',
          topic: resolveTopic(),
          platforms,
          format,
          tones,
          goal,
        },
      });
      const data = (await resp.json()) as { error?: string; variations?: StudioVariation[] };
      if (!resp.ok) {
        throw new Error(data.error || 'Content generation failed.');
      }
      if (Array.isArray(data.variations) && data.variations.length > 0) {
        setVariations(data.variations);
        setActiveVarIdx(0);
        showToast(`Generated ${data.variations.length} tailored variations`);
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate content.');
    } finally {
      setGenerating(false);
    }
  };

  const handleAssist = async (action: string) => {
    setGenError('');
    setAssistLoading(true);
    try {
      const resp = await authorizedApiFetch('/api/ai/assist', {
        method: 'POST',
        workspaceId: activeWorkspace?.id,
        body: {
          action,
          brandName: activeBrand?.name || selectedBrandName,
          platform: previewPlatform,
          hook: activeVar.hook,
          body: activeVar.body,
          cta: activeVar.cta,
        },
      });
      const data = (await resp.json()) as { error?: string; suggestion?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'AI assist request failed.');
      }
      setProposal(data.suggestion || '');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'AI writing assist failed.');
    } finally {
      setAssistLoading(false);
    }
  };

  const handleSaveAndOpenEditor = async (openEditor: boolean) => {
    const existing = drafts.find((d) => d.id === activeDraftId);
    if (existing && existing.title === draftTitle) {
      await saveDraft({
        ...existing,
        title: draftTitle,
        brand: selectedBrandName,
        platform: platforms[0] || 'LinkedIn',
        format,
        hook: activeVar.hook,
        body: activeVar.body,
        cta: activeVar.cta,
        hashtags: activeVar.hashtags,
        mediaName,
        mediaMeta,
      });
      showToast('Draft saved to workspace');
    } else {
      const created = await createDraft({
        title: draftTitle.trim() || 'Untitled Studio Draft',
        brand: selectedBrandName,
        platform: platforms[0] || 'LinkedIn',
        format,
        status: 'Draft',
        hook: activeVar.hook,
        body: activeVar.body,
        cta: activeVar.cta,
        hashtags: activeVar.hashtags,
        mediaName,
        mediaMeta,
      });
      setActiveDraftId(created.id);
      showToast('Created new draft');
    }
    if (openEditor) {
      navigate('/content-editor');
    }
  };

  const restrictedHit = useMemo(() => {
    if (!activeBrand?.restrictedTerms) return false;
    const rawTerms = activeBrand.restrictedTerms
      .replace(/"/g, '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const fullText = `${activeVar.hook} ${activeVar.body} ${activeVar.cta}`.toLowerCase();
    return rawTerms.some((term) => fullText.includes(term));
  }, [activeBrand, activeVar]);

  const matchedAsset = mediaAssets.find((m) => m.filename === mediaName) || mediaAssets[0];

  return (
    <AppShell
      title="AI Content Studio"
      section="Content"
      headerActions={
        <div className="flex items-center gap-gutter-xs">
          <button
            type="button"
            onClick={() => setDraftsModal(true)}
            className="hidden sm:inline-flex items-center gap-1 rounded border border-outline bg-surface-card px-3 min-h-[38px] font-label text-label-sm text-deep-navy whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-body-md">folder_open</span>
            <span>My Drafts ({drafts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="hidden xl:inline-flex items-center gap-1 rounded border border-outline bg-surface-card px-3 min-h-[38px] font-label text-label-sm text-on-surface-secondary whitespace-nowrap"
          >
            <span>{showPreview ? 'Hide Preview' : 'Show Preview'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSaveAndOpenEditor(false)}
            className="rounded border border-outline bg-surface-card hover:bg-surface px-3 min-h-[38px] font-label text-label-sm text-deep-navy whitespace-nowrap"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => void handleSaveAndOpenEditor(true)}
            className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap"
          >
            Open in Editor
          </button>
        </div>
      }
    >
      {/* Mobile Pane Switcher */}
      <div className="xl:hidden mb-gutter-md flex rounded-md border border-outline bg-surface-card p-1">
        {(['config', 'editor', 'preview'] as const).map((pane) => (
          <button
            key={pane}
            type="button"
            onClick={() => setMobilePane(pane)}
            className={`flex-1 py-1.5 rounded font-label text-label-sm capitalize ${
              mobilePane === pane ? 'bg-light-blue text-primary' : 'text-on-surface-secondary'
            }`}
          >
            {pane === 'config' ? 'Brief & Config' : pane === 'editor' ? 'Draft Canvas' : 'Live Preview'}
          </button>
        ))}
      </div>

      {genError && (
        <div role="alert" className="mb-gutter-md rounded border border-error bg-error-soft px-gutter-md py-gutter-sm flex items-center justify-between gap-2">
          <span className="font-body text-body-sm text-on-surface">{genError}</span>
          <button type="button" onClick={() => setGenError('')} className="font-label text-label-sm text-error">
            Dismiss
          </button>
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-gutter-md items-start ${
          showPreview ? 'xl:grid-cols-[304px_minmax(0,1fr)_340px]' : 'xl:grid-cols-[304px_minmax(0,1fr)]'
        }`}
      >
        {/* Left: Config & Brief */}
        <section
          className={`bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-md ${
            mobilePane === 'config' ? 'flex' : 'hidden xl:flex'
          }`}
        >
          <div>
            <label className="font-label text-label-sm text-on-surface-secondary">Brand Hub Profile</label>
            <select
              value={selectedBrandName}
              onChange={(e) => setSelectedBrandName(e.target.value)}
              className="mt-1 w-full rounded border border-outline bg-surface px-3 min-h-[40px] text-body-sm text-deep-navy"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
            {activeBrand && (
              <div className="mt-2 rounded border border-soft-blue bg-light-blue p-2.5 text-label-sm text-deep-navy">
                <div className="font-label text-primary">Voice: {activeBrand.voices.join(', ')}</div>
                {activeBrand.restrictedTerms && (
                  <div className="text-on-surface-secondary mt-0.5">Avoid: {activeBrand.restrictedTerms}</div>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="font-label text-label-sm text-on-surface-secondary">Content Source</label>
            <div className="mt-1 grid grid-cols-3 gap-1 rounded border border-outline bg-surface p-1">
              {(['idea', 'trend', 'custom'] as const).map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSourceMode(src)}
                  className={`py-1 rounded font-label text-label-sm capitalize ${
                    sourceMode === src ? 'bg-surface-card text-primary shadow-sm' : 'text-on-surface-secondary'
                  }`}
                >
                  {src}
                </button>
              ))}
            </div>
            {sourceMode === 'idea' && (
              <select
                value={selectedIdeaId}
                onChange={(e) => setSelectedIdeaId(e.target.value)}
                className="mt-2 w-full rounded border border-outline bg-surface px-2.5 min-h-[38px] text-body-sm"
              >
                {ideas.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title}
                  </option>
                ))}
              </select>
            )}
            {sourceMode === 'trend' && (
              <select
                value={selectedTrendId}
                onChange={(e) => setSelectedTrendId(e.target.value)}
                className="mt-2 w-full rounded border border-outline bg-surface px-2.5 min-h-[38px] text-body-sm"
              >
                {trends.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            )}
            {sourceMode === 'custom' && (
              <textarea
                rows={3}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Describe what you want to post..."
                className="mt-2 w-full rounded border border-outline p-2.5 text-body-sm focus:border-primary focus:outline-none"
              />
            )}
          </div>

          <div>
            <label className="font-label text-label-sm text-on-surface-secondary">Target Platforms</label>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {['LinkedIn', 'Instagram', 'Facebook'].map((p) => {
                const on = platforms.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePlatform(p)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 border font-label text-label-sm ${
                      on ? 'border-primary bg-light-blue text-primary' : 'border-outline bg-surface text-on-surface-secondary'
                    }`}
                  >
                    <PlatformIcon platform={p} size={14} />
                    <span>{p}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-label text-label-sm text-on-surface-secondary">Format</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="mt-1 w-full rounded border border-outline bg-surface px-2.5 min-h-[38px] text-body-sm"
              >
                <option value="Carousel">Carousel</option>
                <option value="Single Post">Single Post</option>
                <option value="Reel Script">Reel Script</option>
                <option value="Thread">Thread</option>
              </select>
            </div>
            <div>
              <label className="font-label text-label-sm text-on-surface-secondary">Goal</label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="mt-1 w-full rounded border border-outline bg-surface px-2.5 min-h-[38px] text-body-sm"
              >
                <option value="Educate & Build Authority">Authority</option>
                <option value="Drive Product Signups">Conversion</option>
                <option value="Spark Discussion">Engagement</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-label text-label-sm text-on-surface-secondary">Tone Modifiers</label>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {TONE_OPTIONS.map((t) => {
                const on = tones.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTone(t)}
                    className={`rounded-full px-2.5 py-0.5 font-label text-label-sm border ${
                      on ? 'border-primary bg-light-blue text-primary' : 'border-outline bg-surface text-on-surface-secondary'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={generating}
            onClick={() => void handleGenerate()}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary min-h-[44px] font-label text-label-md disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-title-md">auto_awesome</span>
            <span>{generating ? 'Generating with Gemini...' : 'Generate Content (3 Variants)'}</span>
          </button>
        </section>

        {/* Center: Draft Canvas & AI Assist */}
        <section
          className={`bg-surface-card border border-outline rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md ${
            mobilePane === 'editor' ? 'flex' : 'hidden xl:flex'
          }`}
        >
          {/* Variation Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-gutter-sm">
            <div className="flex items-center gap-1.5">
              {variations.map((v, i) => (
                <button
                  key={`${v.label}-${i}`}
                  type="button"
                  onClick={() => setActiveVarIdx(i)}
                  className={`rounded-md px-3 py-1.5 font-label text-label-sm whitespace-nowrap ${
                    activeVarIdx === i
                      ? 'bg-light-blue text-primary border border-soft-blue'
                      : 'bg-surface text-on-surface-secondary border border-outline'
                  }`}
                >
                  {v.label || `Variation ${i + 1}`}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMediaModal(true)}
              className="inline-flex items-center gap-1 rounded border border-outline bg-surface px-2.5 py-1 font-label text-label-sm text-deep-navy hover:border-primary"
            >
              <span className="material-symbols-outlined text-body-md">perm_media</span>
              <span>{mediaName ? 'Change Media' : 'Attach Media'}</span>
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-label text-label-sm text-on-surface-secondary">Draft Title</label>
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              className="rounded border border-outline px-3 min-h-[42px] font-title text-title-md text-deep-navy focus:border-primary focus:outline-none"
            />
          </div>

          {/* AI Assist Toolbar */}
          <div className="rounded-md border border-outline bg-surface p-2 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2 font-label text-label-sm text-primary">
              <span className="material-symbols-outlined text-body-md">auto_awesome</span>
              <span>AI Assist:</span>
            </span>
            {[
              ['improve', 'Improve'],
              ['shorter', 'Shorter'],
              ['expand', 'Expand'],
              ['hooks', '3 Hooks'],
              ['cta', 'Sharpen CTA'],
              ['hashtags', 'Hashtags'],
            ].map(([act, lbl]) => (
              <button
                key={act}
                type="button"
                disabled={assistLoading}
                onClick={() => void handleAssist(act)}
                className="rounded border border-outline bg-surface-card hover:border-primary px-2.5 py-1 font-label text-label-sm text-deep-navy disabled:opacity-50"
              >
                {lbl}
              </button>
            ))}
          </div>

          {proposal !== null && (
            <div className="rounded-md border border-primary bg-light-blue p-gutter-md flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-primary">AI Writing Proposal</span>
                <button type="button" onClick={() => setProposal(null)} className="font-label text-label-sm text-on-surface-secondary">
                  Dismiss
                </button>
              </div>
              <p className="font-body text-body-sm text-deep-navy whitespace-pre-wrap">{proposal}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    updateCurrentVar({ body: proposal });
                    setProposal(null);
                    showToast('Replaced body copy');
                  }}
                  className="rounded bg-primary text-on-primary px-3 py-1 font-label text-label-sm"
                >
                  Replace Body
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateCurrentVar({ body: `${activeVar.body}\n\n${proposal}` });
                    setProposal(null);
                    showToast('Inserted below body');
                  }}
                  className="rounded border border-outline bg-surface-card px-3 py-1 font-label text-label-sm text-deep-navy"
                >
                  Insert Below
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="font-label text-label-sm text-on-surface-secondary">Opening Hook</label>
            <textarea
              rows={2}
              value={activeVar.hook}
              onChange={(e) => updateCurrentVar({ hook: e.target.value })}
              className="rounded border border-outline p-3 text-body-md text-deep-navy focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label className="font-label text-label-sm text-on-surface-secondary">Body Copy</label>
              <span className="font-label text-label-sm text-on-surface-muted tabular-nums">
                {activeVar.body.length} chars
              </span>
            </div>
            <textarea
              rows={7}
              value={activeVar.body}
              onChange={(e) => updateCurrentVar({ body: e.target.value })}
              className="rounded border border-outline p-3 text-body-md text-deep-navy focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm text-on-surface-secondary">Call to Action</label>
              <input
                type="text"
                value={activeVar.cta}
                onChange={(e) => updateCurrentVar({ cta: e.target.value })}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="font-label text-label-sm text-on-surface-secondary">Hashtags</label>
              <input
                type="text"
                value={activeVar.hashtags}
                onChange={(e) => updateCurrentVar({ hashtags: e.target.value })}
                className="rounded border border-outline px-3 min-h-[40px] text-body-sm"
              />
            </div>
          </div>
        </section>

        {/* Right: Live Preview & Quality */}
        {(showPreview || mobilePane === 'preview') && (
          <aside
            className={`flex flex-col gap-gutter-md ${
              mobilePane === 'preview' ? 'flex' : 'hidden xl:flex'
            }`}
          >
            <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md text-deep-navy">Live Preview</span>
                <div className="flex gap-1">
                  {platforms.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPreviewPlatform(p)}
                      className={`p-1.5 rounded border ${
                        previewPlatform === p ? 'border-primary bg-light-blue' : 'border-outline'
                      }`}
                    >
                      <PlatformIcon platform={p} size={16} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-md border border-outline bg-surface p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary text-on-primary font-label text-label-sm inline-flex items-center justify-center">
                    {activeBrand?.initials || 'BR'}
                  </span>
                  <div>
                    <div className="font-label text-label-md text-deep-navy">{selectedBrandName}</div>
                    <div className="font-body text-label-sm text-on-surface-secondary">{previewPlatform} · {format}</div>
                  </div>
                </div>
                <p className="font-label text-body-sm text-deep-navy">{activeVar.hook}</p>
                <p className="font-body text-body-sm text-on-surface-secondary whitespace-pre-wrap">{activeVar.body}</p>
                {matchedAsset && mediaName && (
                  <div className="rounded overflow-hidden border border-outline aspect-[16/10]">
                    <MediaArtwork
                      kind={matchedAsset.artwork}
                      accent={matchedAsset.accent}
                      previewDataUrl={matchedAsset.previewDataUrl}
                      alt={matchedAsset.alt}
                    />
                  </div>
                )}
                <p className="font-body text-body-sm text-deep-navy">{activeVar.cta}</p>
                <p className="font-body text-label-sm text-primary">{activeVar.hashtags}</p>
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-col gap-2">
              <span className="font-title text-title-md text-deep-navy">Brand & Quality Check</span>
              {[
                ['Opening hook present', activeVar.hook.trim().length > 10],
                ['Clear call to action', activeVar.cta.trim().length > 5],
                ['No restricted brand terms', !restrictedHit],
              ].map(([label, ok]) => (
                <div key={String(label)} className="flex items-center gap-2 text-body-sm">
                  <span className={`material-symbols-outlined text-body-md ${ok ? 'text-success' : 'text-warning'}`}>
                    {ok ? 'check_circle' : 'warning'}
                  </span>
                  <span className="text-deep-navy">{label}</span>
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* My Drafts Modal */}
      {draftsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-lg bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-outline pb-2">
              <h2 className="font-title text-title-lg text-deep-navy">Load Saved Draft</h2>
              <button type="button" onClick={() => setDraftsModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="divide-y divide-outline max-h-80 overflow-y-auto">
              {drafts.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setActiveDraftId(d.id);
                    setDraftTitle(d.title);
                    setSelectedBrandName(d.brand);
                    setPlatforms([d.platform]);
                    setFormat(d.format);
                    setVariations([
                      {
                        label: 'Variation 1',
                        hook: d.hook,
                        body: d.body,
                        cta: d.cta,
                        hashtags: d.hashtags,
                      },
                    ]);
                    setActiveVarIdx(0);
                    setMediaName(d.mediaName);
                    setMediaMeta(d.mediaMeta);
                    setDraftsModal(false);
                  }}
                  className="w-full text-left py-3 px-2 hover:bg-light-blue rounded flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-label text-label-md text-deep-navy">{d.title}</div>
                    <div className="font-body text-label-sm text-on-surface-secondary">
                      {d.brand} · {d.platform} · {d.status}
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-primary">Load</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Attach Media Modal */}
      {mediaModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-2xl bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-outline pb-2">
              <h2 className="font-title text-title-lg text-deep-navy">Select Media Asset</h2>
              <button type="button" onClick={() => setMediaModal(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm max-h-80 overflow-y-auto">
              {mediaAssets.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMediaName(m.filename);
                    setMediaMeta(`${m.dimensions} · ${m.format}`);
                    setMediaModal(false);
                    showToast(`Attached ${m.filename}`);
                  }}
                  className="text-left rounded border border-outline hover:border-primary overflow-hidden bg-surface"
                >
                  <div className="aspect-[16/10]">
                    <MediaArtwork kind={m.artwork} accent={m.accent} previewDataUrl={m.previewDataUrl} alt={m.alt} />
                  </div>
                  <div className="p-2">
                    <div className="font-label text-label-sm text-deep-navy truncate">{m.filename}</div>
                    <div className="font-body text-label-sm text-on-surface-secondary">{m.format}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
