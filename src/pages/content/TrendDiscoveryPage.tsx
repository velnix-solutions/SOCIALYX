import React, { useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { PlatformIcon } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';
import { authorizedApiFetch } from '../../services/apiClient';
import type { TrendItem } from '../../types';

const CATEGORIES = ['All Trends', 'Marketing & AI', 'Product & SaaS', 'Leadership & Ops', 'E-Commerce', 'Creator Economy', 'Saved Only'];

export function TrendDiscoveryPage() {
  const { activeWorkspace, trends, toggleSaveTrend, brands, addIdea, navigate, showToast } = useAppState();

  const [category, setCategory] = useState('All Trends');
  const [platform, setPlatform] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(brands[0]?.name || 'Velnix Cloud');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drawerTrend, setDrawerTrend] = useState<TrendItem | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [analysisResult, setAnalysisResult] = useState<{
    headline: string;
    synthesis: string;
    recommendedAngle: string;
    bestFormat: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trends.filter((t) => {
      if (category === 'Saved Only' && !t.saved) return false;
      if (category !== 'All Trends' && category !== 'Saved Only' && t.category !== category) return false;
      if (platform !== 'All' && t.platform !== platform) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.summary.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, platform, search, trends]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAnalyze = async () => {
    const chosen = trends.filter((t) => selectedIds.includes(t.id)).map((t) => `${t.title}: ${t.summary}`);
    if (chosen.length === 0) return;
    setAnalyzing(true);
    setAnalysisError('');
    try {
      const resp = await authorizedApiFetch('/api/ai/analyze-trends', {
        method: 'POST',
        workspaceId: activeWorkspace?.id,
        body: { brand: selectedBrand, trends: chosen },
      });
      const data = (await resp.json()) as {
        error?: string;
        headline?: string;
        synthesis?: string;
        recommendedAngle?: string;
        bestFormat?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || 'Unable to analyze selected trends.');
      }
      setAnalysisResult({
        headline: data.headline || 'AI Trend Intelligence Synthesis',
        synthesis: data.synthesis || '',
        recommendedAngle: data.recommendedAngle || '',
        bestFormat: data.bestFormat || 'LinkedIn Carousel',
      });
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Trend analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const convertToIdea = async (t: TrendItem, angle?: string) => {
    await addIdea({
      title: t.title,
      description: t.summary,
      angle: angle || t.angles[0] || t.whyTrending,
      brand: selectedBrand,
      category: t.category,
      priority: t.momentum === 'Peak' || t.momentum === 'Rising' ? 'High' : 'Medium',
      status: 'Ready to Create',
      platform: t.platform,
      format: t.platform === 'Instagram' ? 'Reel' : 'Carousel',
      source: 'Trend Discovery',
      relatedTrend: t.title,
    });
    showToast(`Converted "${t.title}" into Content Idea`);
    setDrawerTrend(null);
  };

  return (
    <AppShell
      title="Trend Discovery"
      section="Content"
      headerActions={
        <div className="flex items-center gap-gutter-sm">
          {selectedIds.length > 0 && (
            <button
              type="button"
              disabled={analyzing}
              onClick={() => void handleAnalyze()}
              className="inline-flex items-center gap-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-body-md">auto_awesome</span>
              <span>{analyzing ? 'Analyzing...' : `Analyze Selected (${selectedIds.length})`}</span>
            </button>
          )}
        </div>
      }
    >
      <div className="flex flex-col gap-gutter-lg">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-gutter-xs">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-gutter-md py-1.5 font-label text-label-sm whitespace-nowrap border transition-colors ${
                category === cat
                  ? 'border-primary bg-light-blue text-primary'
                  : 'border-outline bg-surface-card text-on-surface-secondary hover:text-deep-navy'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search trends or topics..."
              className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm w-60"
            />
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm"
            >
              <option value="All">All Platforms</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="Instagram">Instagram</option>
              <option value="Facebook">Facebook</option>
            </select>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="rounded border border-outline bg-surface px-3 min-h-[38px] text-body-sm"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.name}>
                  Brand: {b.name}
                </option>
              ))}
            </select>
          </div>
          <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
            Showing {filtered.length} trends
          </span>
        </div>

        {analysisError && (
          <div role="alert" className="rounded border border-error bg-error-soft px-gutter-md py-gutter-sm flex items-center justify-between gap-2">
            <span className="font-body text-body-sm text-on-surface">{analysisError}</span>
            <button type="button" onClick={() => setAnalysisError('')} className="font-label text-label-sm text-error">
              Dismiss
            </button>
          </div>
        )}

        {analysisResult && (
          <div className="bg-light-blue border border-soft-blue rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-title-md">auto_awesome</span>
                <span className="font-title text-title-md text-deep-navy">{analysisResult.headline}</span>
              </div>
              <button
                type="button"
                onClick={() => setAnalysisResult(null)}
                className="font-label text-label-sm text-on-surface-secondary hover:text-deep-navy"
              >
                Close
              </button>
            </div>
            <p className="font-body text-body-md text-deep-navy">{analysisResult.synthesis}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-2">
              <div className="bg-surface-card border border-outline rounded p-gutter-sm">
                <div className="font-label text-label-sm text-primary">Recommended Editorial Angle</div>
                <p className="font-body text-body-sm text-deep-navy mt-0.5">{analysisResult.recommendedAngle}</p>
              </div>
              <div className="bg-surface-card border border-outline rounded p-gutter-sm flex items-center justify-between gap-2">
                <div>
                  <div className="font-label text-label-sm text-primary">Suggested Format</div>
                  <div className="font-body text-body-sm text-deep-navy mt-0.5">{analysisResult.bestFormat}</div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/content-studio')}
                  className="rounded bg-primary text-on-primary px-3 py-1.5 font-label text-label-sm whitespace-nowrap"
                >
                  Open in Studio
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Trend Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
          {filtered.map((t) => {
            const checked = selectedIds.includes(t.id);
            return (
              <article
                key={t.id}
                className={`bg-surface-card rounded-lg p-gutter-lg border flex flex-col justify-between gap-gutter-md transition-colors ${
                  checked ? 'border-primary bg-light-blue/30' : 'border-outline'
                }`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-start justify-between gap-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(t.id)}
                        className="rounded border-outline text-primary"
                      />
                      <span className="font-label text-label-sm text-on-surface-secondary">{t.category}</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-label text-label-sm ${
                          t.momentum === 'Peak'
                            ? 'bg-success-soft text-success'
                            : t.momentum === 'Rising'
                            ? 'bg-light-blue text-primary'
                            : 'bg-surface-secondary text-on-surface-secondary'
                        }`}
                      >
                        {t.momentum}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaveTrend(t.id)}
                        aria-label={t.saved ? 'Remove bookmark' : 'Bookmark trend'}
                        className={`w-7 h-7 rounded inline-flex items-center justify-center ${
                          t.saved ? 'text-primary bg-light-blue' : 'text-on-surface-muted hover:text-deep-navy'
                        }`}
                      >
                        <span className="material-symbols-outlined text-body-md">
                          {t.saved ? 'bookmark' : 'bookmark_border'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <h3 className="font-title text-title-md text-deep-navy">{t.title}</h3>
                  <p className="font-body text-body-sm text-on-surface-secondary line-clamp-3">{t.summary}</p>
                </div>

                <div className="pt-gutter-sm border-t border-outline flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-surface-secondary">
                    <PlatformIcon platform={t.platform} size={16} />
                    <span>{t.platform}</span>
                    <span>· {t.timeframe}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDrawerTrend(t)}
                      className="font-label text-label-sm text-primary hover:underline whitespace-nowrap"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => void convertToIdea(t)}
                      className="rounded border border-outline bg-surface hover:bg-light-blue px-2.5 py-1 font-label text-label-sm text-deep-navy whitespace-nowrap"
                    >
                      + Idea
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Trend Detail Drawer */}
      {drawerTrend && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end">
          <div className="w-full max-w-lg bg-surface-card h-full shadow-2xl border-l border-outline flex flex-col justify-between overflow-y-auto">
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-2 border-b border-outline pb-gutter-md">
                <div>
                  <span className="font-label text-label-sm text-primary">{drawerTrend.category} · {drawerTrend.momentum}</span>
                  <h2 className="font-headline text-headline-md text-deep-navy mt-1">{drawerTrend.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerTrend(null)}
                  className="w-8 h-8 rounded border border-outline inline-flex items-center justify-center text-on-surface-secondary"
                >
                  <span className="material-symbols-outlined text-title-md">close</span>
                </button>
              </div>

              <div>
                <h3 className="font-label text-label-md text-deep-navy">Trend Overview</h3>
                <p className="font-body text-body-md text-on-surface-secondary mt-1">{drawerTrend.summary}</p>
              </div>

              <div className="rounded-md border border-soft-blue bg-light-blue p-gutter-md">
                <div className="font-label text-label-sm text-primary">Why It’s Trending</div>
                <p className="font-body text-body-sm text-deep-navy mt-1">{drawerTrend.whyTrending}</p>
              </div>

              <div>
                <h3 className="font-label text-label-md text-deep-navy mb-2">Suggested Content Angles for {selectedBrand}</h3>
                <div className="flex flex-col gap-2">
                  {drawerTrend.angles.map((angle) => (
                    <div key={angle} className="p-gutter-sm rounded border border-outline bg-surface flex items-center justify-between gap-2">
                      <span className="font-body text-body-sm text-deep-navy">{angle}</span>
                      <button
                        type="button"
                        onClick={() => void convertToIdea(drawerTrend, angle)}
                        className="rounded bg-surface-card border border-outline px-2.5 py-1 font-label text-label-sm text-primary shrink-0"
                      >
                        Use Angle
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-gutter-lg border-t border-outline bg-surface flex items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('/content-ideas')}
                className="rounded border border-outline bg-surface-card px-gutter-md min-h-[42px] font-label text-label-md text-deep-navy"
              >
                Open Content Ideas
              </button>
              <button
                type="button"
                onClick={() => void convertToIdea(drawerTrend)}
                className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg min-h-[42px] font-label text-label-md"
              >
                Convert to Idea
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
