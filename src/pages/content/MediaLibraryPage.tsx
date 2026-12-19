import React, { useMemo, useRef, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { MediaArtwork } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';
import type { MediaAsset } from '../../types';

export function MediaLibraryPage() {
  const { mediaAssets, addMediaAsset, updateMediaAsset, deleteMediaAssets, brands, drafts, saveDraft, showToast } =
    useAppState();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<'all' | 'image' | 'video'>('all');
  const [brandFilter, setBrandFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [drawerAsset, setDrawerAsset] = useState<MediaAsset | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [deleteConfirmIds, setDeleteConfirmIds] = useState<string[] | null>(null);

  const [editName, setEditName] = useState('');
  const [editAlt, setEditAlt] = useState('');
  const [editBrand, setEditBrand] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mediaAssets.filter((m) => {
      if (tab !== 'all' && m.type !== tab) return false;
      if (brandFilter !== 'All' && m.brand !== brandFilter) return false;
      if (q && !m.filename.toLowerCase().includes(q) && !m.tags.some((t) => t.toLowerCase().includes(q))) {
        return false;
      }
      return true;
    });
  }, [brandFilter, mediaAssets, search, tab]);

  const totalStorageMB = useMemo(
    () => mediaAssets.reduce((acc, m) => acc + m.sizeMB, 0).toFixed(1),
    [mediaAssets]
  );

  const openDrawer = (asset: MediaAsset) => {
    setDrawerAsset(asset);
    setEditName(asset.filename);
    setEditAlt(asset.alt);
    setEditBrand(asset.brand);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const isVideo = file.type.startsWith('video/');
      const reader = new FileReader();
      reader.onload = () => {
        void addMediaAsset({
          filename: file.name,
          type: isVideo ? 'video' : 'image',
          format: file.name.split('.').pop()?.toUpperCase() || 'PNG',
          dimensions: isVideo ? '1080 × 1920' : '1200 × 630',
          sizeMB: Number((file.size / (1024 * 1024)).toFixed(2)) || 0.8,
          daysAgo: 0,
          uploadedLabel: 'Just now',
          author: 'Alex Morgan',
          brand: brands[0]?.name || 'Velnix Cloud',
          tags: ['uploaded'],
          alt: `Uploaded asset ${file.name}`,
          artwork: isVideo ? 'video-reel' : 'dashboard-ui',
          accent: isVideo ? 'navy' : 'light',
          previewDataUrl: !isVideo && typeof reader.result === 'string' ? reader.result : undefined,
          usedIn: [],
        });
      };
      reader.readAsDataURL(file);
    });
    showToast(`Uploaded ${files.length} asset(s) to Media Library`);
    setUploadOpen(false);
  };

  const addSampleAsset = async () => {
    await addMediaAsset({
      filename: `campaign-carousel-${Math.floor(Math.random() * 90 + 10)}.png`,
      type: 'image',
      format: 'PNG',
      dimensions: '1080 × 1350',
      sizeMB: 2.1,
      daysAgo: 0,
      uploadedLabel: 'Just now',
      author: 'Alex Morgan',
      brand: brands[0]?.name || 'Velnix Cloud',
      tags: ['carousel', 'campaign'],
      alt: 'Brand carousel graphic sample',
      artwork: 'carousel-slide',
      accent: 'light',
      usedIn: [],
    });
    showToast('Added sample campaign asset');
    setUploadOpen(false);
  };

  return (
    <AppShell
      title="Media Library"
      section="Content"
      headerActions={
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center gap-1.5 rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-body-md">cloud_upload</span>
          <span>Upload Media</span>
        </button>
      }
    >
      <div className="flex flex-col gap-gutter-lg">
        {/* 4 KPIs + Storage Meter */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-surface-card border border-outline rounded-lg p-gutter-md">
            <div className="font-label text-label-sm text-on-surface-secondary">Total Assets</div>
            <div className="font-headline text-headline-md text-deep-navy tabular-nums mt-1">{mediaAssets.length}</div>
          </div>
          <div className="bg-surface-card border border-outline rounded-lg p-gutter-md">
            <div className="font-label text-label-sm text-on-surface-secondary">Images</div>
            <div className="font-headline text-headline-md text-deep-navy tabular-nums mt-1">
              {mediaAssets.filter((m) => m.type === 'image').length}
            </div>
          </div>
          <div className="bg-surface-card border border-outline rounded-lg p-gutter-md">
            <div className="font-label text-label-sm text-on-surface-secondary">Videos</div>
            <div className="font-headline text-headline-md text-deep-navy tabular-nums mt-1">
              {mediaAssets.filter((m) => m.type === 'video').length}
            </div>
          </div>
          <div className="bg-surface-card border border-outline rounded-lg p-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm text-on-surface-secondary">Storage Used</span>
              <span className="font-label text-label-sm text-primary tabular-nums">{totalStorageMB} MB / 5 GB</span>
            </div>
            <div className="mt-3 w-full h-2 rounded-full bg-surface-secondary overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: '18%' }} />
            </div>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="bg-surface-card border border-outline rounded-lg p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'image', 'video'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-full px-3 py-1 font-label text-label-sm capitalize border ${
                  tab === t ? 'border-primary bg-light-blue text-primary' : 'border-outline bg-surface text-on-surface-secondary'
                }`}
              >
                {t === 'all' ? 'All Media' : `${t}s`}
              </button>
            ))}
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search filename or tag..."
              className="rounded border border-outline bg-surface px-3 min-h-[36px] text-body-sm w-52"
            />
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="rounded border border-outline bg-surface px-3 min-h-[36px] text-body-sm"
            >
              <option value="All">All Brands</option>
              {brands.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 pr-2 border-r border-outline">
                <span className="font-label text-label-sm text-primary tabular-nums">{selectedIds.length} selected</span>
                <button
                  type="button"
                  onClick={() => setAttachOpen(true)}
                  className="rounded border border-primary bg-light-blue px-2.5 py-1 font-label text-label-sm text-primary"
                >
                  Attach
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteConfirmIds(selectedIds)}
                  className="rounded border border-error bg-error-soft px-2.5 py-1 font-label text-label-sm text-error"
                >
                  Delete
                </button>
              </div>
            )}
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
        </div>

        {/* Grid or List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-md">
            {filtered.map((asset) => {
              const checked = selectedIds.includes(asset.id);
              return (
                <article
                  key={asset.id}
                  className={`bg-surface-card border rounded-lg overflow-hidden flex flex-col ${
                    checked ? 'border-primary ring-2 ring-soft-blue' : 'border-outline'
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-surface">
                    <MediaArtwork
                      kind={asset.artwork}
                      accent={asset.accent}
                      previewDataUrl={asset.previewDataUrl}
                      alt={asset.alt}
                    />
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSelect(asset.id)}
                      aria-label={`Select ${asset.filename}`}
                      className="absolute top-2 left-2 rounded border-outline text-primary bg-surface-card"
                    />
                    <span className="absolute top-2 right-2 rounded bg-slate-950/80 text-white px-2 py-0.5 font-mono text-label-sm">
                      {asset.format}
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-1 flex-1 justify-between">
                    <div>
                      <button
                        type="button"
                        onClick={() => openDrawer(asset)}
                        className="font-label text-label-md text-deep-navy hover:text-primary text-left truncate block w-full"
                      >
                        {asset.filename}
                      </button>
                      <div className="font-body text-label-sm text-on-surface-secondary tabular-nums">
                        {asset.dimensions} · {asset.sizeMB} MB
                      </div>
                    </div>
                    <div className="pt-2 flex items-center justify-between text-label-sm">
                      <span className="text-primary font-label">{asset.brand}</span>
                      <button
                        type="button"
                        onClick={() => openDrawer(asset)}
                        className="text-on-surface-secondary hover:text-deep-navy font-label"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-surface-card border border-outline rounded-lg divide-y divide-outline">
            {filtered.map((asset) => (
              <div key={asset.id} className="p-gutter-md flex items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-md min-w-0">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(asset.id)}
                    onChange={() => toggleSelect(asset.id)}
                    className="rounded border-outline text-primary"
                  />
                  <div className="w-16 h-10 rounded overflow-hidden border border-outline shrink-0">
                    <MediaArtwork kind={asset.artwork} accent={asset.accent} previewDataUrl={asset.previewDataUrl} />
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => openDrawer(asset)}
                      className="font-label text-label-md text-deep-navy hover:text-primary truncate block"
                    >
                      {asset.filename}
                    </button>
                    <div className="font-body text-label-sm text-on-surface-secondary">
                      {asset.brand} · {asset.format} · {asset.dimensions} · {asset.sizeMB} MB
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openDrawer(asset)}
                  className="rounded border border-outline px-3 py-1 font-label text-label-sm text-deep-navy"
                >
                  Inspect
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Asset Detail Drawer */}
      {drawerAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end">
          <div className="w-full max-w-md bg-surface-card h-full shadow-2xl border-l border-outline flex flex-col justify-between overflow-y-auto">
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between border-b border-outline pb-2">
                <h2 className="font-title text-title-lg text-deep-navy">Asset Details</h2>
                <button type="button" onClick={() => setDrawerAsset(null)}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="aspect-[16/10] rounded-md overflow-hidden border border-outline">
                <MediaArtwork
                  kind={drawerAsset.artwork}
                  accent={drawerAsset.accent}
                  previewDataUrl={drawerAsset.previewDataUrl}
                  alt={drawerAsset.alt}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-on-surface-secondary">Filename</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="rounded border border-outline px-3 min-h-[38px] text-body-sm"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-on-surface-secondary">Brand</label>
                <select
                  value={editBrand}
                  onChange={(e) => setEditBrand(e.target.value)}
                  className="rounded border border-outline px-3 min-h-[38px] text-body-sm"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label text-label-sm text-on-surface-secondary">Alt Text</label>
                <textarea
                  rows={2}
                  value={editAlt}
                  onChange={(e) => setEditAlt(e.target.value)}
                  className="rounded border border-outline px-3 py-2 text-body-sm"
                />
              </div>
            </div>
            <div className="p-gutter-lg border-t border-outline bg-surface flex justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmIds([drawerAsset.id]);
                  setDrawerAsset(null);
                }}
                className="rounded border border-error bg-error-soft text-error px-3 min-h-[40px] font-label text-label-sm"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  void updateMediaAsset(drawerAsset.id, { filename: editName, alt: editAlt, brand: editBrand });
                  showToast('Saved asset metadata');
                  setDrawerAsset(null);
                }}
                className="rounded bg-primary text-on-primary px-4 min-h-[40px] font-label text-label-md"
              >
                Save Metadata
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-md bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-outline pb-2">
              <h2 className="font-title text-title-lg text-deep-navy">Upload Media</h2>
              <button type="button" onClick={() => setUploadOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="rounded-md border border-dashed border-primary bg-light-blue/40 p-gutter-xl text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-headline-md text-primary">cloud_upload</span>
              <p className="font-body text-body-sm text-deep-navy">Choose PNG, JPG, SVG, or MP4 files from your device.</p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*"
                className="sr-only"
                onChange={(e) => handleFileUpload(e.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 rounded bg-primary text-on-primary px-4 min-h-[40px] font-label text-label-md"
              >
                Select Files
              </button>
            </div>
            <button
              type="button"
              onClick={() => void addSampleAsset()}
              className="rounded border border-outline bg-surface hover:bg-surface-secondary min-h-[40px] font-label text-label-sm text-deep-navy"
            >
              Or Add Sample Campaign Graphic
            </button>
          </div>
        </div>
      )}

      {/* Attach Modal */}
      {attachOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-md bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between border-b border-outline pb-2">
              <h2 className="font-title text-title-lg text-deep-navy">Attach to Content Draft</h2>
              <button type="button" onClick={() => setAttachOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="divide-y divide-outline">
              {drafts.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    const firstAsset = mediaAssets.find((m) => m.id === selectedIds[0]);
                    if (firstAsset) {
                      void saveDraft({
                        ...d,
                        mediaName: firstAsset.filename,
                        mediaMeta: `${firstAsset.dimensions} · ${firstAsset.format}`,
                      });
                      showToast(`Attached ${firstAsset.filename} to "${d.title}"`);
                    }
                    setAttachOpen(false);
                    setSelectedIds([]);
                  }}
                  className="w-full text-left py-2.5 px-2 hover:bg-light-blue rounded"
                >
                  <div className="font-label text-label-md text-deep-navy">{d.title}</div>
                  <div className="font-body text-label-sm text-on-surface-secondary">{d.brand} · {d.platform}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteConfirmIds && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md">
          <div className="w-full max-w-sm bg-surface-card border border-outline rounded-lg shadow-xl p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-deep-navy">Delete {deleteConfirmIds.length} asset(s)?</h2>
            <p className="font-body text-body-sm text-on-surface-secondary">
              This removes the selected assets from your Media Library permanently.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmIds(null)}
                className="rounded border border-outline px-4 min-h-[38px] font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void deleteMediaAssets(deleteConfirmIds);
                  showToast('Deleted selected media');
                  setDeleteConfirmIds(null);
                  setSelectedIds([]);
                }}
                className="rounded bg-error text-on-primary px-4 min-h-[38px] font-label text-label-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
