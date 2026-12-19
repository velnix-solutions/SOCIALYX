import type { InterfaceDensity, ThemePreference } from '../../types';
import { MotionButton, MotionDrawer } from '../motion/MotionPrimitives';

interface TokenInspectorDrawerProps {
  open: boolean;
  onClose: () => void;
  resolvedTheme: 'light' | 'dark';
  themePreference: ThemePreference;
  accentPrimary: string;
  canvas: string;
  card: string;
  interfaceDensity: InterfaceDensity;
  isReduced: boolean;
  onCopyTokens: () => void;
}

export function TokenInspectorDrawer({
  open,
  onClose,
  resolvedTheme,
  themePreference,
  accentPrimary,
  canvas,
  card,
  interfaceDensity,
  isReduced,
  onCopyTokens,
}: TokenInspectorDrawerProps) {
  return (
    <MotionDrawer
      open={open}
      onClose={onClose}
      ariaLabel="Theme token inspector"
      side="right"
    >
      <div className="h-16 px-gutter-lg border-b border-outline flex items-center justify-between gap-2 shrink-0">
        <div>
          <h3 className="font-title text-title-md text-deep-navy">Active Appearance Tokens</h3>
          <p className="font-body text-label-sm text-on-surface-secondary">
            Live CSS custom properties applied to your workspace
          </p>
        </div>
        <MotionButton
          variant="icon"
          onClick={onClose}
          aria-label="Close token inspector"
        >
          <span className="material-symbols-outlined text-title-md">close</span>
        </MotionButton>
      </div>

      <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col divide-y divide-outline border border-outline rounded-xl bg-surface overflow-hidden">
          {[
            { token: '--socialyx-theme', value: `${resolvedTheme} (${themePreference})` },
            { token: '--color-primary', value: accentPrimary },
            { token: '--color-surface', value: canvas },
            { token: '--color-surface-card', value: card },
            { token: '--socialyx-density', value: interfaceDensity },
            {
              token: '--socialyx-motion',
              value: isReduced ? 'reduced' : 'enhanced',
            },
          ].map((item) => (
            <div
              key={item.token}
              className="px-gutter-md py-3 flex items-center justify-between gap-3 text-body-sm"
            >
              <span className="font-mono text-label-sm text-deep-navy">{item.token}</span>
              <div className="flex items-center gap-2">
                {item.value.startsWith('#') && (
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-outline shrink-0"
                    style={{ backgroundColor: item.value }}
                    aria-hidden="true"
                  />
                )}
                <span className="font-mono text-label-sm text-on-surface-secondary tabular-nums">
                  {item.value}
                </span>
              </div>
            </div>
          ))}
        </div>

        <p className="font-body text-body-sm text-on-surface-secondary">
          Changing theme polarity or accent colors updates these root CSS custom properties
          atomically so cards, charts, inputs, and navigation transition together without
          layout shifts.
        </p>
      </div>

      <div className="p-gutter-lg border-t border-outline bg-surface flex items-center justify-end gap-gutter-sm shrink-0">
        <MotionButton variant="secondary" onClick={onClose}>
          Close
        </MotionButton>
        <MotionButton variant="primary" onClick={onCopyTokens}>
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            content_copy
          </span>
          <span>Copy CSS Tokens</span>
        </MotionButton>
      </div>
    </MotionDrawer>
  );
}
