import React, { useMemo, useRef, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { SocialyxLogo } from '../../components/layout/BrandMark';

function isPermissionDeniedError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return message.includes('Missing or insufficient permissions');
}

const WORKSPACE_TYPES = [
  { id: 'Business', icon: 'work', desc: 'For managing one business or organization.' },
  { id: 'Marketing Agency', icon: 'apartment', desc: 'For managing multiple client brands.' },
  { id: 'Creator', icon: 'movie', desc: 'For individual creators and personal brands.' },
  { id: 'Marketing Team', icon: 'group', desc: 'For internal marketing departments.' },
  { id: 'Other', icon: 'layers', desc: 'For other professional use cases.' },
];

const TIMEZONES = [
  'America/New_York',
  'America/Los_Angeles',
  'America/Chicago',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Karachi',
  'Asia/Singapore',
  'Australia/Sydney',
  'UTC',
];

export function WorkspaceSetupPage() {
  const { navigate, createWorkspace, showToast } = useAppState();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState('');
  const [wsType, setWsType] = useState('Business');
  const [description, setDescription] = useState('');
  const [timezone, setTimezone] = useState('America/New_York');
  const [tzOpen, setTzOpen] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | undefined>(undefined);
  const [logoName, setLogoName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(false);

  const filteredTimezones = useMemo(() => {
    const q = timezone.trim().toLowerCase();
    return TIMEZONES.filter((t) => t.toLowerCase().includes(q));
  }, [timezone]);

  const initials = useMemo(() => {
    const clean = name.trim();
    if (!clean) return 'AM';
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }, [name]);

  const slug = useMemo(() => {
    return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'acme-marketing';
  }, [name]);

  const handleFile = (file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Workspace logo must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoPreview(reader.result);
        setLogoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Enter a valid workspace name.');
      return;
    }
    setSaving(true);
    try {
      await createWorkspace({
        name: name.trim(),
        industry: wsType,
        timezone: TIMEZONES.includes(timezone) ? timezone : 'America/New_York',
        description: description.trim() || `${wsType} workspace created in SOCIALYX.`,
        logoPreview,
      });
      showToast(`Workspace "${name.trim()}" created`);
      setCreated(true);
    } catch (err) {
      if (isPermissionDeniedError(err)) {
        setError('');
        return;
      }
      setError(err instanceof Error ? err.message : 'Unable to create workspace.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface via-light-blue to-light-blue text-on-surface flex flex-col">
      <header className="sticky top-0 z-30 bg-surface-card border-b border-outline">
        <div className="max-w-[1280px] mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <button type="button" onClick={() => navigate('/')}>
            <SocialyxLogo size={32} />
          </button>

          <nav aria-label="Setup progress" className="hidden md:flex items-center gap-gutter-md">
            <div className="flex items-center gap-gutter-xs">
              <span className="w-7 h-7 rounded-full bg-light-blue border border-primary text-primary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-body-md">check</span>
              </span>
              <span className="font-label text-label-md text-deep-navy">Account</span>
            </div>
            <div className="w-8 h-0.5 bg-primary rounded-full" />
            <div className="flex items-center gap-gutter-xs">
              <span className="w-7 h-7 rounded-full bg-light-blue border border-primary text-primary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-body-md">check</span>
              </span>
              <span className="font-label text-label-md text-deep-navy">Preferences</span>
            </div>
            <div className="w-8 h-0.5 bg-primary rounded-full" />
            <div className="flex items-center gap-gutter-xs">
              <span className="w-7 h-7 rounded-full bg-primary text-on-primary inline-flex items-center justify-center font-label text-label-sm">
                3
              </span>
              <span className="font-label text-label-md text-deep-navy">Workspace</span>
            </div>
          </nav>

          <button
            type="button"
            onClick={() => navigate('/help')}
            className="inline-flex items-center gap-gutter-xs text-on-surface-secondary hover:text-deep-navy font-label text-label-md"
          >
            <span className="material-symbols-outlined text-title-md">help</span>
            <span>Help</span>
          </button>
        </div>
      </header>

      <main className="flex-1 px-gutter-md py-gutter-xl md:px-gutter-xl">
        {created ? (
          <div className="w-full max-w-[480px] mx-auto my-gutter-xl bg-surface-card border border-outline rounded-lg shadow-sm p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md">check_circle</span>
            </div>
            <h2 className="font-headline text-headline-lg text-deep-navy">Your workspace is ready.</h2>
            <p className="font-body text-body-md text-on-surface-secondary">
              Your SOCIALYX workspace "{name.trim()}" has been created and activated.
            </p>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-full inline-flex items-center justify-center gap-gutter-xs rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg min-h-[48px] font-label text-label-lg"
            >
              <span>Go to Dashboard</span>
              <span className="material-symbols-outlined text-title-md">arrow_forward</span>
            </button>
          </div>
        ) : (
          <div className="w-full max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-[1.28fr_0.92fr] gap-gutter-xl items-start">
            <section className="bg-surface-card border border-outline rounded-lg shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="self-start rounded-full bg-light-blue border border-soft-blue px-gutter-sm py-gutter-xs font-label text-label-sm text-primary">
                  STEP 3 OF 3
                </span>
                <h1 className="font-headline text-headline-lg text-deep-navy">Create your workspace</h1>
                <p className="font-body text-body-md text-on-surface-secondary">
                  Your workspace is where your social media operations come together. Give it an identity and configure the basics to get started.
                </p>
              </div>

              {error && (
                <div role="alert" className="rounded border border-error bg-error-soft px-gutter-md py-gutter-sm flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-md text-error shrink-0">error</span>
                  <p className="font-body text-body-sm text-on-surface">{error}</p>
                </div>
              )}

              <form onSubmit={(e) => void handleSubmit(e)} noValidate className="flex flex-col gap-gutter-lg">
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="ws-name" className="font-label text-label-md text-deep-navy">Workspace Name</label>
                  <input
                    id="ws-name"
                    type="text"
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Acme Marketing"
                    className="w-full rounded border border-outline px-gutter-md min-h-[48px] text-body-md focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                  />
                  <div className="flex items-center justify-between text-on-surface-secondary">
                    <span className="font-body text-body-sm">Choose a name your team will recognize.</span>
                    <span className="font-label text-label-sm tabular-nums">{name.length} / 80</span>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-deep-navy">What best describes your workspace?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    {WORKSPACE_TYPES.map((t, i) => {
                      const selected = wsType === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setWsType(t.id)}
                          className={`text-left p-gutter-md rounded-md border transition-colors flex items-start gap-gutter-sm ${
                            i === 4 ? 'sm:col-span-2' : ''
                          } ${selected ? 'border-primary bg-light-blue' : 'border-outline bg-surface-card hover:border-secondary-blue'}`}
                        >
                          <span className="w-9 h-9 rounded bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-title-md">{t.icon}</span>
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="font-label text-label-md text-deep-navy">{t.id}</div>
                            <div className="font-body text-body-sm text-on-surface-secondary">{t.desc}</div>
                          </div>
                          {selected && <span className="material-symbols-outlined text-title-md text-primary shrink-0">check_circle</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label className="font-label text-label-md text-deep-navy">Workspace Logo (Optional)</label>
                  <div className="rounded-md border border-dashed border-outline bg-surface p-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
                    <div className="flex items-center gap-gutter-md">
                      <div className="w-12 h-12 rounded-md bg-light-blue border border-soft-blue text-primary inline-flex items-center justify-center overflow-hidden shrink-0">
                        {logoPreview ? (
                          <img src={logoPreview} alt="Logo preview" className="w-full h-full object-cover" />
                        ) : (
                          <span className="material-symbols-outlined text-title-lg">cloud_upload</span>
                        )}
                      </div>
                      <div>
                        <div className="font-label text-label-md text-deep-navy">{logoName || 'Browse image files'}</div>
                        <div className="font-body text-body-sm text-on-surface-secondary">PNG, JPG, WebP, or SVG · Max 5 MB</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handleFile(e.target.files?.[0])}
                      />
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="rounded border border-outline bg-surface-card hover:bg-light-blue px-gutter-md min-h-[36px] font-label text-label-sm text-deep-navy"
                      >
                        Browse files
                      </button>
                      {logoPreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setLogoPreview(undefined);
                            setLogoName('');
                          }}
                          className="rounded border border-outline bg-surface-card hover:bg-error-soft px-gutter-md min-h-[36px] font-label text-label-sm text-error"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs relative">
                  <label htmlFor="ws-tz" className="font-label text-label-md text-deep-navy">Workspace Time Zone</label>
                  <div className="relative">
                    <span className="material-symbols-outlined text-on-surface-secondary text-title-md absolute left-3 top-1/2 -translate-y-1/2">
                      schedule
                    </span>
                    <input
                      id="ws-tz"
                      type="text"
                      value={timezone}
                      onFocus={() => setTzOpen(true)}
                      onBlur={() => setTimeout(() => setTzOpen(false), 180)}
                      onChange={(e) => {
                        setTimezone(e.target.value);
                        setTzOpen(true);
                      }}
                      className="w-full rounded border border-outline pl-10 pr-10 min-h-[48px] text-body-md focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                    />
                  </div>
                  {tzOpen && (
                    <ul className="absolute z-20 left-0 right-0 top-full mt-1 max-h-48 overflow-y-auto rounded-md border border-outline bg-surface-card shadow-md py-1">
                      {filteredTimezones.map((tz) => (
                        <li key={tz}>
                          <button
                            type="button"
                            onMouseDown={() => {
                              setTimezone(tz);
                              setTzOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 text-body-sm hover:bg-light-blue text-deep-navy"
                          >
                            {tz}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="ws-desc" className="font-label text-label-md text-deep-navy">Workspace Description (Optional)</label>
                  <textarea
                    id="ws-desc"
                    rows={3}
                    maxLength={300}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Briefly describe what this workspace is used for..."
                    className="w-full rounded border border-outline px-gutter-md py-gutter-sm text-body-md focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none resize-none"
                  />
                  <div className="text-right font-label text-label-sm text-on-surface-secondary tabular-nums">
                    {description.length} / 300
                  </div>
                </div>

                <div className="pt-gutter-md border-t border-outline flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => navigate('/onboarding')}
                    className="inline-flex items-center justify-center gap-gutter-xs rounded border border-outline bg-surface-card hover:bg-surface text-deep-navy px-gutter-lg min-h-[48px] font-label text-label-lg"
                  >
                    <span className="material-symbols-outlined text-title-md">arrow_back</span>
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 inline-flex items-center justify-center gap-gutter-sm rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-xl min-h-[48px] font-label text-label-lg disabled:opacity-60"
                  >
                    <span>{saving ? 'Creating Workspace...' : 'Create Workspace'}</span>
                  </button>
                </div>
              </form>
            </section>

            {/* Live Preview */}
            <aside className="lg:sticky lg:top-24 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-deep-navy">Your workspace preview</h2>
                <span className="font-label text-label-sm text-on-surface-secondary">Live Preview</span>
              </div>

              <div className="bg-surface-card border border-outline rounded-lg shadow-sm overflow-hidden">
                <div className="px-gutter-lg py-gutter-md bg-light-blue border-b border-soft-blue flex items-center gap-gutter-md">
                  <div className="w-12 h-12 rounded-md bg-primary text-on-primary inline-flex items-center justify-center overflow-hidden shrink-0">
                    {logoPreview ? (
                      <img src={logoPreview} alt="Preview logo" className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-title text-title-md">{initials}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-title text-title-lg text-deep-navy truncate">{name.trim() || 'Acme Marketing'}</div>
                    <div className="font-label text-label-sm text-primary truncate">{wsType}</div>
                  </div>
                </div>
                <div className="p-gutter-lg flex flex-col gap-gutter-md">
                  <div>
                    <span className="font-label text-label-sm text-on-surface-secondary">Description</span>
                    <p className="font-body text-body-sm text-on-surface mt-1">
                      {description.trim() || 'Add an optional description to clarify how your team uses this workspace.'}
                    </p>
                  </div>
                  <div className="pt-gutter-sm border-t border-outline flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-sm text-on-surface-secondary">Time Zone</span>
                      <span className="font-label text-label-sm text-deep-navy">{timezone || 'America/New_York'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-sm text-on-surface-secondary">Workspace ID</span>
                      <span className="font-label text-label-sm text-primary truncate">{slug}</span>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
