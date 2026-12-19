import { useAppState } from '../../context/AppStateContext';
import { SocialyxLogo } from '../../components/layout/BrandMark';

export function AuthBrandPanel({ headline, subtitle }: { headline: string; subtitle: string }) {
  const { navigate } = useAppState();
  return (
    <aside className="hidden lg:flex flex-col justify-between relative overflow-hidden bg-gradient-to-b from-surface-card via-light-blue to-light-blue border-r border-outline p-gutter-xl xl:p-section-sm">
      <div className="relative z-10 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-gutter-sm rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <SocialyxLogo size={34} />
        </button>
        <span className="inline-flex items-center rounded-full bg-surface-card border border-outline px-gutter-sm py-gutter-xs font-label text-label-sm text-primary">
          Velnix Solutions
        </span>
      </div>

      <div className="relative z-10 flex flex-col gap-gutter-lg my-auto py-gutter-lg max-w-[640px]">
        <div className="flex flex-col gap-gutter-sm">
          <h1 className="font-display text-display-md text-deep-navy text-balance">{headline}</h1>
          <p className="font-body text-body-md text-on-surface-secondary max-w-xl text-pretty">{subtitle}</p>
        </div>

        <div className="bg-surface-card border border-outline rounded-lg shadow-md overflow-hidden">
          <div className="px-gutter-md py-gutter-sm border-b border-outline bg-surface flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-secondary">Workspace Preview · Illustrative Data</span>
            <div className="flex items-center gap-gutter-xs">
              {['IG', 'FB', 'IN'].map((c) => (
                <span key={c} className="rounded-full bg-light-blue px-2 py-0.5 font-label text-label-sm text-primary">
                  {c}
                </span>
              ))}
            </div>
          </div>
          <div className="p-gutter-md bg-surface-card flex flex-col gap-gutter-md">
            <div className="grid grid-cols-3 gap-gutter-sm">
              {[
                ['Total Posts', '128', 'text-deep-navy'],
                ['Scheduled', '24', 'text-deep-navy'],
                ['Engagement', '4.8%', 'text-primary'],
              ].map(([l, v, cls]) => (
                <div key={l} className="p-gutter-sm rounded border border-outline bg-surface">
                  <div className="font-label text-label-sm text-on-surface-secondary">{l}</div>
                  <div className={`font-title text-title-lg tabular-nums ${cls}`}>{v}</div>
                </div>
              ))}
            </div>
            <div className="p-gutter-sm rounded border border-outline bg-surface flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-deep-navy">Content Performance</span>
                <span className="font-label text-label-sm text-success tabular-nums">+14.2%</span>
              </div>
              <svg viewBox="0 0 360 72" className="w-full h-auto" role="img" aria-label="Performance preview">
                <line x1="0" y1="64" x2="360" y2="64" stroke="#E5EAF2" />
                <path d="M0 54 C55 48, 95 36, 150 38 C210 40, 255 18, 360 10 L360 64 L0 64 Z" fill="#EFF6FF" />
                <path d="M0 54 C55 48, 95 36, 150 38 C210 40, 255 18, 360 10" fill="none" stroke="#155EEF" strokeWidth="2" strokeLinecap="round" />
                <circle cx="150" cy="38" r="3" fill="#FFFFFF" stroke="#155EEF" strokeWidth="2" />
                <circle cx="360" cy="10" r="3" fill="#155EEF" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between pt-gutter-sm border-t border-soft-blue">
        <span className="font-label text-label-sm text-on-surface-secondary">Discover → Create → Review → Plan → Publish → Analyze</span>
        <span className="font-label text-label-sm text-deep-navy">SOCIALYX Platform</span>
      </div>
    </aside>
  );
}
