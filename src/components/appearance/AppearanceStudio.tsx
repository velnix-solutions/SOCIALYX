import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppState } from '../../context/AppStateContext';
import {
  ACCENT_PALETTE,
  DENSITY_OPTIONS,
  MOTION_OPTIONS,
  getAccentSpec,
} from '../../lib/appearanceTokens';
import type {
  AccentColorId,
  InterfaceDensity,
  MotionPreference,
  ThemePreference,
} from '../../types';
import {
  EASE_ENTER,
  EASE_STANDARD,
  MOTION_DURATION,
  MotionButton,
  MotionDropdown,
  useEffectiveReducedMotion,
} from '../motion/MotionPrimitives';
import { PREVIEW_DATA, type PreviewChannel } from './constants';
import { ResetAppearanceModal } from './ResetAppearanceModal';
import { TokenInspectorDrawer } from './TokenInspectorDrawer';

export function AppearanceStudio({ ownerEmail }: { ownerEmail: string }) {
  const {
    activeWorkspace,
    themePreference,
    resolvedTheme,
    setThemePreference,
    accentColor,
    setAccentColor,
    interfaceDensity,
    setInterfaceDensity,
    motionPreference,
    setMotionPreference,
    osPrefersReducedMotion,
    resetAppearancePreferences,
    showToast,
  } = useAppState();

  const systemReduced = useEffectiveReducedMotion();
  const isReduced = systemReduced || motionPreference === 'reduced';

  const [savingTheme, setSavingTheme] = useState(false);
  const [themeError, setThemeError] = useState<string | null>(null);
  const [hoveredSwatch, setHoveredSwatch] = useState<AccentColorId | null>(null);
  const [previewChannel, setPreviewChannel] = useState<PreviewChannel>('All Channels');
  const [previewChannelOpen, setPreviewChannelOpen] = useState(false);
  const [tokenDrawerOpen, setTokenDrawerOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const activeAccentSpec = useMemo(() => getAccentSpec(accentColor), [accentColor]);
  const previewPalette = useMemo(() => {
    const dark = resolvedTheme === 'dark';
    const accent = dark ? activeAccentSpec.dark : activeAccentSpec.light;
    return {
      isDark: dark,
      canvas: dark ? '#070E1B' : '#F7F9FC',
      card: dark ? '#0D182E' : '#FFFFFF',
      secondary: dark ? '#142340' : '#F1F5F9',
      border: dark ? '#1F3356' : '#E5EAF2',
      textPrimary: dark ? '#F8FAFC' : '#102A56',
      textBody: dark ? '#F1F5F9' : '#14233B',
      textMuted: dark ? '#94A3B8' : '#627188',
      gridLine: dark ? '#192B4D' : '#E9EFF7',
      accentPrimary: accent.primary,
      accentLight: accent.lightBg,
      accentSoft: accent.softBorder,
      successText: dark ? '#34D399' : '#12843D',
      warningText: dark ? '#FBBF24' : '#AD5F05',
    };
  }, [resolvedTheme, activeAccentSpec]);

  const densityGeometry = useMemo(() => {
    if (interfaceDensity === 'comfortable') {
      return { outerPad: 'p-4', gap: 'gap-3.5', cardPad: 'p-3', rowPad: 'py-2', sidebarGap: 'gap-2' };
    }
    if (interfaceDensity === 'compact') {
      return { outerPad: 'p-2.5', gap: 'gap-2', cardPad: 'p-2', rowPad: 'py-1', sidebarGap: 'gap-1' };
    }
    return { outerPad: 'p-3', gap: 'gap-2.5', cardPad: 'p-2.5', rowPad: 'py-1.5', sidebarGap: 'gap-1.5' };
  }, [interfaceDensity]);

  const previewData = PREVIEW_DATA[previewChannel];

  const handleSelectTheme = async (mode: ThemePreference) => {
    setThemeError(null);
    setSavingTheme(true);
    try {
      await setThemePreference(mode);
      const toastText =
        mode === 'light'
          ? 'Theme switched to Light Mode'
          : mode === 'dark'
            ? 'Theme switched to Dark Mode'
            : 'Theme set to follow System preference';
      showToast(toastText);
    } catch (err) {
      setThemeError(
        err instanceof Error ? err.message : 'Unable to save theme preference. Please try again.'
      );
    } finally {
      setSavingTheme(false);
    }
  };

  const handleThemeKeyDown = (e: React.KeyboardEvent, index: number) => {
    const order: ThemePreference[] = ['light', 'dark', 'system'];
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      void handleSelectTheme(order[(index + 1) % order.length]);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      void handleSelectTheme(order[(index - 1 + order.length) % order.length]);
    }
  };

  const handleSelectAccent = (id: AccentColorId, name: string) => {
    setAccentColor(id);
    showToast(`Accent color updated to ${name}`);
  };

  const handleSelectDensity = (id: InterfaceDensity, label: string) => {
    setInterfaceDensity(id);
    showToast(`Interface density set to ${label}`);
  };

  const handleSelectMotion = (id: MotionPreference, label: string) => {
    setMotionPreference(id);
    showToast(`Motion mode set to ${label}`);
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetAppearancePreferences();
      setResetModalOpen(false);
      showToast('Appearance preferences restored to defaults');
    } finally {
      setResetting(false);
    }
  };

  const handleCopyTokens = () => {
    const css = `:root {\n  --socialyx-theme: ${resolvedTheme};\n  --color-primary: ${previewPalette.accentPrimary};\n  --color-surface: ${previewPalette.canvas};\n  --color-surface-card: ${previewPalette.card};\n  --socialyx-density: ${interfaceDensity};\n  --socialyx-motion: ${isReduced ? 'reduced' : 'enhanced'};\n}`;
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(css);
      showToast('CSS appearance tokens copied to clipboard');
    }
  };

  // Hero entrance animation variants (7-step orchestrated reveal)
  const heroStep = (stepIndex: number) => {
    if (isReduced) {
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.14, delay: stepIndex * 0.02, ease: EASE_STANDARD },
      };
    }
    const delays = [0, 0.04, 0.09, 0.14, 0.24, 0.3, 0.38];
    const yOffsets = [0, 10, 8, 10, 10, 8, 6];
    return {
      initial: {
        opacity: 0,
        y: yOffsets[stepIndex] ?? 8,
        scale: stepIndex === 5 ? 0.985 : 1,
      },
      animate: { opacity: 1, y: 0, scale: 1 },
      transition: {
        duration: stepIndex === 5 ? 0.34 : 0.28,
        delay: delays[stepIndex] ?? 0.2,
        ease: EASE_ENTER,
      },
    };
  };

  const themeOptions: {
    value: ThemePreference;
    title: string;
    icon: string;
    desc: string;
  }[] = [
    {
      value: 'light',
      title: 'Light Mode',
      icon: 'light_mode',
      desc: 'Crisp studio surfaces and balanced daytime contrast.',
    },
    {
      value: 'dark',
      title: 'Dark Mode',
      icon: 'dark_mode',
      desc: 'Layered deep navy surfaces with calibrated dark typography.',
    },
    {
      value: 'system',
      title: 'System Mode',
      icon: 'desktop_windows',
      desc: 'Syncs automatically with your operating system preference.',
    },
  ];

  const isDefaultAppearance =
    themePreference === 'light' &&
    accentColor === 'socialyx-blue' &&
    interfaceDensity === 'standard' &&
    motionPreference === 'enhanced';

  return (
    <motion.section
      id="section-appearance"
      {...heroStep(0)}
      className="relative overflow-hidden bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-lg scroll-mt-24"
    >
      {/* 12. Premium Background Detail: Soft blue radial ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-[440px] h-[440px] rounded-full opacity-50 dark:opacity-30"
        style={{
          background: `radial-gradient(circle, ${previewPalette.accentLight} 0%, transparent 70%)`,
          transition: isReduced ? 'none' : 'background 300ms cubic-bezier(0.2, 0, 0, 1)',
        }}
      />

      {/* Step 2 & 3: Main Heading & Supporting Description */}
      <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-gutter-md pb-gutter-md border-b border-outline">
        <div className="flex flex-col gap-1.5 min-w-0">
          <motion.div {...heroStep(1)} className="flex flex-wrap items-center gap-2.5">
            <h2
              id="appearance-heading"
              className="font-headline text-headline-md text-deep-navy tracking-tight"
            >
              Appearance Studio
            </h2>
            <span className="text-body-sm text-on-surface-muted" aria-hidden="true">
              ·
            </span>
            <span className="font-label text-label-sm text-primary whitespace-nowrap">
              {resolvedTheme === 'dark' ? 'Dark Canvas' : 'Light Canvas'}
            </span>
          </motion.div>

          <motion.p
            {...heroStep(2)}
            className="font-body text-body-sm text-on-surface-secondary max-w-2xl"
          >
            Calibrate surface polarity, accent identity, spatial density, and motion cadence across
            your SOCIALYX workspace with real-time live preview.
          </motion.p>
        </div>

        {/* Step 7: Small status indicators & utility actions appear last */}
        <motion.div
          {...heroStep(6)}
          className="flex flex-wrap items-center gap-2 shrink-0"
        >
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface border border-outline font-label text-label-sm text-on-surface-secondary whitespace-nowrap">
            {savingTheme ? (
              <>
                <span
                  className="material-symbols-outlined text-body-md text-primary animate-spin"
                  aria-hidden="true"
                >
                  progress_activity
                </span>
                <span>Syncing theme...</span>
              </>
            ) : (
              <>
                <span
                  className="material-symbols-outlined text-body-md text-primary"
                  aria-hidden="true"
                >
                  {themePreference === 'light'
                    ? 'light_mode'
                    : themePreference === 'dark'
                      ? 'dark_mode'
                      : 'desktop_windows'}
                </span>
                <span>
                  {themePreference === 'system'
                    ? `System (${resolvedTheme === 'dark' ? 'Dark' : 'Light'})`
                    : themePreference === 'dark'
                      ? 'Dark Mode'
                      : 'Light Mode'}
                </span>
              </>
            )}
          </div>

          <MotionButton
            variant="secondary"
            onClick={() => setTokenDrawerOpen(true)}
            className="min-h-[36px] px-3 text-label-sm"
          >
            <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
              tune
            </span>
            <span>Inspect Tokens</span>
          </MotionButton>

          {!isDefaultAppearance && (
            <MotionButton
              variant="ghost"
              onClick={() => setResetModalOpen(true)}
              className="min-h-[36px] px-3 text-label-sm"
            >
              Reset Defaults
            </MotionButton>
          )}
        </motion.div>
      </div>

      {themeError && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-error-soft border border-error/30 flex items-center gap-2 text-error font-label text-label-sm"
        >
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
            error
          </span>
          <span>{themeError}</span>
        </div>
      )}

      {/* Step 4: Theme Selection Cards with Staggered Entrance */}
      <div className="relative flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-md text-deep-navy">Surface Theme</span>
          <span className="font-body text-label-sm text-on-surface-secondary">
            Arrow keys or click to switch immediately
          </span>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="appearance-heading"
          className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md"
        >
          {themeOptions.map((option, idx) => {
            const selected = themePreference === option.value;
            const miniAccent =
              option.value === 'dark'
                ? activeAccentSpec.dark.primary
                : activeAccentSpec.light.primary;
            const miniAccentSoft =
              option.value === 'dark'
                ? activeAccentSpec.dark.lightBg
                : activeAccentSpec.light.lightBg;

            return (
              <motion.button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => void handleSelectTheme(option.value)}
                onKeyDown={(e) => handleThemeKeyDown(e, idx)}
                initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={
                  isReduced
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scale: selected ? 1 : 1 }
                }
                whileHover={
                  isReduced
                    ? undefined
                    : {
                        y: -2,
                        transition: { duration: MOTION_DURATION.button, ease: EASE_STANDARD },
                      }
                }
                whileTap={isReduced ? undefined : { scale: 0.99 }}
                transition={{
                  duration: 0.28,
                  delay: isReduced ? 0 : 0.14 + idx * 0.055,
                  ease: EASE_ENTER,
                }}
                className={`group relative text-left rounded-xl border p-gutter-md flex flex-col gap-gutter-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer transition-[border-color,background-color,box-shadow] duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] ${
                  selected
                    ? 'border-primary ring-2 ring-soft-blue bg-light-blue/50 shadow-sm'
                    : 'border-outline bg-surface hover:border-primary/50 hover:bg-surface-secondary/50 hover:shadow-md'
                }`}
              >
                {/* Miniature Dashboard Preview inside Theme Card */}
                <div
                  aria-hidden="true"
                  className="transition-transform duration-[200ms] ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.015] origin-center"
                >
                  {option.value === 'light' && (
                    <div className="h-28 w-full rounded-lg border border-[#E5EAF2] bg-[#F7F9FC] p-2.5 flex gap-2 overflow-hidden">
                      <div className="w-9 rounded bg-[#FFFFFF] border border-[#E5EAF2] p-1.5 flex flex-col gap-1.5 shrink-0">
                        <div
                          className="h-2 w-full rounded transition-colors duration-200"
                          style={{ backgroundColor: miniAccent }}
                        />
                        <div className="h-1.5 w-4/5 rounded bg-[#CBD5E1]" />
                        <div className="h-1.5 w-3/5 rounded bg-[#E2E8F0]" />
                      </div>
                      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                        <div className="h-4 rounded bg-[#FFFFFF] border border-[#E5EAF2] px-1.5 flex items-center justify-between">
                          <div className="h-1.5 w-10 rounded bg-[#102A56]" />
                          <div
                            className="h-2 w-4 rounded transition-colors duration-200"
                            style={{ backgroundColor: miniAccent }}
                          />
                        </div>
                        <div className="flex-1 rounded bg-[#FFFFFF] border border-[#E5EAF2] p-2 flex flex-col justify-between">
                          <div className="h-2 w-3/4 rounded bg-[#102A56]" />
                          <div className="h-1.5 w-1/2 rounded bg-[#627188]" />
                          <div className="flex gap-1.5">
                            <div
                              className="h-4 flex-1 rounded border transition-colors duration-200"
                              style={{ backgroundColor: miniAccentSoft, borderColor: miniAccent }}
                            />
                            <div className="h-4 flex-1 rounded bg-[#F1F5F9]" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {option.value === 'dark' && (
                    <div className="h-28 w-full rounded-lg border border-[#1F3356] bg-[#070E1B] p-2.5 flex gap-2 overflow-hidden">
                      <div className="w-9 rounded bg-[#0D182E] border border-[#1F3356] p-1.5 flex flex-col gap-1.5 shrink-0">
                        <div
                          className="h-2 w-full rounded transition-colors duration-200"
                          style={{ backgroundColor: miniAccent }}
                        />
                        <div className="h-1.5 w-4/5 rounded bg-[#334155]" />
                        <div className="h-1.5 w-3/5 rounded bg-[#1E293B]" />
                      </div>
                      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                        <div className="h-4 rounded bg-[#0D182E] border border-[#1F3356] px-1.5 flex items-center justify-between">
                          <div className="h-1.5 w-10 rounded bg-[#F8FAFC]" />
                          <div
                            className="h-2 w-4 rounded transition-colors duration-200"
                            style={{ backgroundColor: miniAccent }}
                          />
                        </div>
                        <div className="flex-1 rounded bg-[#0D182E] border border-[#1F3356] p-2 flex flex-col justify-between">
                          <div className="h-2 w-3/4 rounded bg-[#F1F5F9]" />
                          <div className="h-1.5 w-1/2 rounded bg-[#94A3B8]" />
                          <div className="flex gap-1.5">
                            <div
                              className="h-4 flex-1 rounded border transition-colors duration-200"
                              style={{ backgroundColor: miniAccentSoft, borderColor: miniAccent }}
                            />
                            <div className="h-4 flex-1 rounded bg-[#142340]" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {option.value === 'system' && (
                    <div className="h-28 w-full rounded-lg border border-outline overflow-hidden grid grid-cols-2">
                      <div className="bg-[#F7F9FC] p-2 flex flex-col gap-1.5 border-r border-[#CBD5E1]">
                        <div className="h-3.5 rounded bg-[#FFFFFF] border border-[#E5EAF2] px-1.5 flex items-center">
                          <div
                            className="h-1.5 w-6 rounded transition-colors duration-200"
                            style={{ backgroundColor: activeAccentSpec.light.primary }}
                          />
                        </div>
                        <div className="flex-1 rounded bg-[#FFFFFF] border border-[#E5EAF2] p-1.5 flex flex-col justify-between">
                          <div className="h-2 w-4/5 rounded bg-[#102A56]" />
                          <div className="h-1.5 w-3/5 rounded bg-[#627188]" />
                          <div
                            className="h-3 w-full rounded transition-colors duration-200"
                            style={{ backgroundColor: activeAccentSpec.light.lightBg }}
                          />
                        </div>
                      </div>
                      <div className="bg-[#070E1B] p-2 flex flex-col gap-1.5">
                        <div className="h-3.5 rounded bg-[#0D182E] border border-[#1F3356] px-1.5 flex items-center">
                          <div
                            className="h-1.5 w-6 rounded transition-colors duration-200"
                            style={{ backgroundColor: activeAccentSpec.dark.primary }}
                          />
                        </div>
                        <div className="flex-1 rounded bg-[#0D182E] border border-[#1F3356] p-1.5 flex flex-col justify-between">
                          <div className="h-2 w-4/5 rounded bg-[#F1F5F9]" />
                          <div className="h-1.5 w-3/5 rounded bg-[#94A3B8]" />
                          <div
                            className="h-3 w-full rounded transition-colors duration-200"
                            style={{ backgroundColor: activeAccentSpec.dark.lightBg }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Label & Animated Selected Checkmark */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`material-symbols-outlined text-title-md shrink-0 transition-colors duration-200 ${
                        selected ? 'text-primary' : 'text-on-surface-secondary'
                      }`}
                      aria-hidden="true"
                    >
                      {option.icon}
                    </span>
                    <span className="font-title text-title-md text-deep-navy truncate">
                      {option.title}
                    </span>
                  </div>
                  <div className="relative w-5 h-5 shrink-0 flex items-center justify-center">
                    <AnimatePresence mode="wait" initial={false}>
                      {selected ? (
                        <motion.span
                          key="checked"
                          initial={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.2, ease: EASE_ENTER }}
                          className="material-symbols-outlined text-title-md text-primary"
                          aria-hidden="true"
                        >
                          check_circle
                        </motion.span>
                      ) : (
                        <motion.span
                          key="unchecked"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                          className="w-4 h-4 rounded-full border border-outline bg-surface-card group-hover:border-primary/50 transition-colors"
                          aria-hidden="true"
                        />
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <p className="font-body text-body-sm text-on-surface-secondary leading-relaxed">
                  {option.desc}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Step 5 & 6: Customization Controls (Left) + Live Dashboard Preview Centerpiece (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        {/* Step 5: Customization Controls */}
        <motion.div
          {...heroStep(4)}
          className="xl:col-span-5 flex flex-col gap-gutter-md"
        >
          {/* 6. Accent Color Micro-Interactions */}
          <div className="rounded-xl border border-outline bg-surface p-gutter-md flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <span className="font-label text-label-md text-deep-navy">Accent Color</span>
                <span className="font-body text-label-sm text-on-surface-secondary">
                  Applies to active navigation, focus rings, and chart highlights
                </span>
              </div>
              <span className="font-label text-label-sm text-primary whitespace-nowrap shrink-0">
                {activeAccentSpec.name}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Accent color"
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              {ACCENT_PALETTE.map((swatch, idx) => {
                const selected = accentColor === swatch.id;
                const displayHex =
                  resolvedTheme === 'dark' ? swatch.dark.primary : swatch.light.primary;
                const isHovered = hoveredSwatch === swatch.id;

                return (
                  <div key={swatch.id} className="relative flex flex-col items-center">
                    {/* Tooltip on hover */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          initial={isReduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={isReduced ? { opacity: 0 } : { opacity: 0, y: 2 }}
                          transition={{ duration: MOTION_DURATION.tooltip, ease: EASE_ENTER }}
                          role="tooltip"
                          className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-20 px-2.5 py-1 rounded-md bg-[#102A56] text-white font-label text-label-sm whitespace-nowrap shadow-md"
                        >
                          {swatch.name}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.button
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={`${swatch.name} — ${swatch.description}`}
                      onClick={() => handleSelectAccent(swatch.id, swatch.name)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                          e.preventDefault();
                          const next = ACCENT_PALETTE[(idx + 1) % ACCENT_PALETTE.length];
                          handleSelectAccent(next.id, next.name);
                        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                          e.preventDefault();
                          const prev =
                            ACCENT_PALETTE[(idx - 1 + ACCENT_PALETTE.length) % ACCENT_PALETTE.length];
                          handleSelectAccent(prev.id, prev.name);
                        }
                      }}
                      onMouseEnter={() => setHoveredSwatch(swatch.id)}
                      onMouseLeave={() => setHoveredSwatch(null)}
                      onFocus={() => setHoveredSwatch(swatch.id)}
                      onBlur={() => setHoveredSwatch(null)}
                      whileHover={isReduced ? undefined : { scale: 1.09 }}
                      whileTap={isReduced ? undefined : { scale: 0.96 }}
                      transition={{ duration: MOTION_DURATION.icon, ease: EASE_STANDARD }}
                      className="relative w-10 h-10 rounded-full flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                      style={{
                        backgroundColor: displayHex,
                        boxShadow: isHovered
                          ? `0 0 0 4px ${resolvedTheme === 'dark' ? swatch.dark.softBorder : swatch.light.softBorder}`
                          : undefined,
                      }}
                    >
                      {selected && (
                        <motion.span
                          layoutId="accent-selected-ring"
                          transition={{ duration: 0.22, ease: EASE_STANDARD }}
                          className="absolute -inset-1 rounded-full border-2"
                          style={{ borderColor: displayHex }}
                          aria-hidden="true"
                        />
                      )}
                      <AnimatePresence initial={false}>
                        {selected && (
                          <motion.span
                            key="swatch-check"
                            initial={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={isReduced ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                            transition={{ duration: 0.18, ease: EASE_ENTER }}
                            className="material-symbols-outlined text-title-md text-white"
                            aria-hidden="true"
                          >
                            check
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 7. Interface Density Transitions */}
          <div className="rounded-xl border border-outline bg-surface p-gutter-md flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <span className="font-label text-label-md text-deep-navy">Interface Density</span>
                <span className="font-body text-label-sm text-on-surface-secondary">
                  Adjusts card padding, table row height, and workspace rhythm
                </span>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Interface density"
              className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-surface-secondary border border-outline"
            >
              {DENSITY_OPTIONS.map((opt, idx) => {
                const selected = interfaceDensity === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectDensity(opt.id, opt.label)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        const next = DENSITY_OPTIONS[(idx + 1) % DENSITY_OPTIONS.length];
                        handleSelectDensity(next.id, next.label);
                      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        const prev =
                          DENSITY_OPTIONS[
                            (idx - 1 + DENSITY_OPTIONS.length) % DENSITY_OPTIONS.length
                          ];
                        handleSelectDensity(prev.id, prev.label);
                      }
                    }}
                    className={`relative min-h-[38px] px-2.5 py-1.5 rounded-md font-label text-label-sm whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ${
                      selected
                        ? 'text-deep-navy'
                        : 'text-on-surface-secondary hover:text-deep-navy'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="density-active-pill"
                        transition={{ duration: 0.22, ease: EASE_STANDARD }}
                        className="absolute inset-0 rounded-md bg-surface-card border border-outline shadow-xs"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-label-sm text-on-surface-secondary font-body">
              <span>
                {DENSITY_OPTIONS.find((d) => d.id === interfaceDensity)?.subtitle}
              </span>
              <span className="font-mono tabular-nums text-on-surface-muted shrink-0">
                {DENSITY_OPTIONS.find((d) => d.id === interfaceDensity)?.rowHeight} row
              </span>
            </div>
          </div>

          {/* 8. Motion Preference Interactions */}
          <div className="rounded-xl border border-outline bg-surface p-gutter-md flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <span className="font-label text-label-md text-deep-navy">Motion Preference</span>
                <span className="font-body text-label-sm text-on-surface-secondary">
                  Controls micro-interactions, panel transitions, and spatial cues
                </span>
              </div>
              {osPrefersReducedMotion && (
                <span className="font-label text-label-sm text-warning whitespace-nowrap shrink-0">
                  OS Reduced Active
                </span>
              )}
            </div>

            <div
              role="radiogroup"
              aria-label="Motion preference"
              className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-surface-secondary border border-outline"
            >
              {MOTION_OPTIONS.map((opt, idx) => {
                const selected = motionPreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectMotion(opt.id, opt.label)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                        e.preventDefault();
                        const next = MOTION_OPTIONS[(idx + 1) % MOTION_OPTIONS.length];
                        handleSelectMotion(next.id, next.label);
                      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                        e.preventDefault();
                        const prev =
                          MOTION_OPTIONS[
                            (idx - 1 + MOTION_OPTIONS.length) % MOTION_OPTIONS.length
                          ];
                        handleSelectMotion(prev.id, prev.label);
                      }
                    }}
                    className={`relative min-h-[38px] px-3 py-1.5 rounded-md font-label text-label-sm whitespace-nowrap flex items-center justify-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ${
                      selected
                        ? 'text-deep-navy'
                        : 'text-on-surface-secondary hover:text-deep-navy'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="motion-active-pill"
                        transition={{ duration: 0.22, ease: EASE_STANDARD }}
                        className="absolute inset-0 rounded-md bg-surface-card border border-outline shadow-xs"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                        {opt.id === 'enhanced' ? 'animation' : 'motion_photos_off'}
                      </span>
                      <span>{opt.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="font-body text-label-sm text-on-surface-secondary">
              {MOTION_OPTIONS.find((m) => m.id === motionPreference)?.subtitle}
            </p>
          </div>
        </motion.div>

        {/* Step 6: Live Preview Panel (Visual Centerpiece) */}
        <motion.div
          {...heroStep(5)}
          className="xl:col-span-7 relative flex flex-col gap-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <span className="font-label text-label-md text-deep-navy">Live Workspace Preview</span>
              <span className="text-on-surface-muted" aria-hidden="true">·</span>
              <span className="font-body text-label-sm text-on-surface-secondary">
                {activeWorkspace.name}
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-label-sm text-on-surface-secondary tabular-nums">
              <span>{resolvedTheme === 'dark' ? 'Dark' : 'Light'}</span>
              <span aria-hidden="true">/</span>
              <span>{activeAccentSpec.name}</span>
              <span aria-hidden="true">/</span>
              <span className="capitalize">{interfaceDensity}</span>
            </div>
          </div>

          {/* Ambient glow frame around preview */}
          <div className="relative rounded-2xl p-2 border border-outline bg-surface shadow-sm">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-px rounded-2xl opacity-45"
              style={{
                background: `radial-gradient(600px circle at 80% 10%, ${previewPalette.accentLight}, transparent 60%)`,
              }}
            />

            {/* Fixed-height stable dashboard container (never jumps or resizes) */}
            <div
              className="relative rounded-xl border overflow-hidden flex flex-col h-[430px]"
              style={{
                backgroundColor: previewPalette.canvas,
                borderColor: previewPalette.border,
                color: previewPalette.textBody,
                transition: isReduced
                  ? 'none'
                  : 'background-color 260ms cubic-bezier(0.2,0,0,1), border-color 260ms cubic-bezier(0.2,0,0,1), color 260ms cubic-bezier(0.2,0,0,1)',
              }}
            >
              <div className="flex flex-1 min-h-0">
                {/* Preview Sidebar */}
                <div
                  className={`w-36 sm:w-40 shrink-0 border-r flex flex-col justify-between p-2.5`}
                  style={{
                    backgroundColor: previewPalette.card,
                    borderColor: previewPalette.border,
                    transition: isReduced
                      ? 'none'
                      : 'background-color 260ms cubic-bezier(0.2,0,0,1), border-color 260ms cubic-bezier(0.2,0,0,1)',
                  }}
                >
                  <div className={`flex flex-col ${densityGeometry.sidebarGap}`}>
                    <div className="flex items-center gap-1.5 px-1.5 py-1">
                      <span
                        className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                        style={{
                          backgroundColor: previewPalette.accentPrimary,
                          transition: isReduced ? 'none' : 'background-color 220ms cubic-bezier(0.2,0,0,1)',
                        }}
                      >
                        S
                      </span>
                      <span
                        className="font-title text-label-sm truncate"
                        style={{ color: previewPalette.textPrimary }}
                      >
                        SOCIALYX
                      </span>
                    </div>

                    <div className="my-0.5 h-px" style={{ backgroundColor: previewPalette.border }} />

                    {[
                      { label: 'Dashboard', icon: 'dashboard', active: true },
                      { label: 'Content Studio', icon: 'auto_awesome', active: false },
                      { label: 'Calendar', icon: 'calendar_month', active: false },
                      { label: 'Analytics', icon: 'analytics', active: false },
                      { label: 'Settings', icon: 'settings', active: false },
                    ].map((nav) => (
                      <div
                        key={nav.label}
                        className={`flex items-center gap-1.5 px-2 ${densityGeometry.rowPad} rounded-md text-[11px] font-label truncate`}
                        style={{
                          backgroundColor: nav.active ? previewPalette.accentLight : 'transparent',
                          color: nav.active
                            ? previewPalette.accentPrimary
                            : previewPalette.textMuted,
                          transition: isReduced
                            ? 'none'
                            : 'all 220ms cubic-bezier(0.2,0,0,1)',
                        }}
                      >
                        <span className="material-symbols-outlined text-[14px] shrink-0" aria-hidden="true">
                          {nav.icon}
                        </span>
                        <span className="truncate">{nav.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Mini workspace card */}
                  <div
                    className="rounded-lg border p-2 flex items-center gap-2"
                    style={{
                      backgroundColor: previewPalette.secondary,
                      borderColor: previewPalette.border,
                      transition: isReduced ? 'none' : 'all 240ms cubic-bezier(0.2,0,0,1)',
                    }}
                  >
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-label text-white shrink-0"
                      style={{ backgroundColor: previewPalette.accentPrimary }}
                    >
                      AM
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-label truncate" style={{ color: previewPalette.textPrimary }}>
                        {activeWorkspace.name}
                      </div>
                      <div className="text-[10px] truncate" style={{ color: previewPalette.textMuted }}>
                        Owner
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preview Main Area */}
                <div className="flex-1 min-w-0 flex flex-col">
                  {/* Preview Topbar */}
                  <div
                    className="h-11 px-3 border-b flex items-center justify-between gap-2 shrink-0"
                    style={{
                      backgroundColor: previewPalette.card,
                      borderColor: previewPalette.border,
                      transition: isReduced
                        ? 'none'
                        : 'background-color 260ms cubic-bezier(0.2,0,0,1), border-color 260ms cubic-bezier(0.2,0,0,1)',
                    }}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 text-[11px]">
                      <span style={{ color: previewPalette.textMuted }}>Workspace</span>
                      <span style={{ color: previewPalette.textMuted }}>/</span>
                      <span className="font-title truncate" style={{ color: previewPalette.textPrimary }}>
                        Performance Overview
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Animated Dropdown inside Live Preview */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setPreviewChannelOpen((o) => !o)}
                          onBlur={() => window.setTimeout(() => setPreviewChannelOpen(false), 160)}
                          aria-expanded={previewChannelOpen}
                          aria-label="Filter preview channel"
                          className="h-7 px-2 rounded border text-[11px] font-label inline-flex items-center gap-1 whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2"
                          style={{
                            backgroundColor: previewPalette.canvas,
                            borderColor: previewChannelOpen
                              ? previewPalette.accentPrimary
                              : previewPalette.border,
                            color: previewPalette.textPrimary,
                            transition: isReduced ? 'none' : 'all 180ms cubic-bezier(0.2,0,0,1)',
                          }}
                        >
                          <span>{previewChannel}</span>
                          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                            expand_more
                          </span>
                        </button>

                        <MotionDropdown
                          open={previewChannelOpen}
                          className="absolute right-0 top-full mt-1 w-36 rounded-lg border shadow-lg p-1 z-30"
                        >
                          <div
                            className="rounded-md overflow-hidden"
                            style={{
                              backgroundColor: previewPalette.card,
                              borderColor: previewPalette.border,
                            }}
                          >
                            {(['All Channels', 'LinkedIn', 'Instagram'] as PreviewChannel[]).map(
                              (ch) => {
                                const active = previewChannel === ch;
                                return (
                                  <button
                                    key={ch}
                                    type="button"
                                    onMouseDown={() => {
                                      setPreviewChannel(ch);
                                      setPreviewChannelOpen(false);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 text-[11px] font-label rounded flex items-center justify-between cursor-pointer"
                                    style={{
                                      backgroundColor: active
                                        ? previewPalette.accentLight
                                        : 'transparent',
                                      color: active
                                        ? previewPalette.accentPrimary
                                        : previewPalette.textBody,
                                    }}
                                  >
                                    <span>{ch}</span>
                                    {active && (
                                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                                        check
                                      </span>
                                    )}
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </MotionDropdown>
                      </div>

                      {/* Preview Primary CTA */}
                      <span
                        className="h-7 px-2.5 rounded text-[11px] font-label text-white inline-flex items-center whitespace-nowrap"
                        style={{
                          backgroundColor: previewPalette.accentPrimary,
                          transition: isReduced ? 'none' : 'background-color 220ms cubic-bezier(0.2,0,0,1)',
                        }}
                      >
                        New Post
                      </span>
                    </div>
                  </div>

                  {/* Preview Canvas Body */}
                  <div
                    className={`flex-1 min-h-0 overflow-hidden flex flex-col ${densityGeometry.outerPad} ${densityGeometry.gap}`}
                    style={{
                      transition: isReduced ? 'none' : 'padding 220ms cubic-bezier(0.2,0,0,1), gap 220ms cubic-bezier(0.2,0,0,1)',
                    }}
                  >
                    {/* KPI Strip */}
                    <div className={`grid grid-cols-3 ${densityGeometry.gap}`}>
                      {[
                        {
                          label: 'Organic Reach',
                          value: previewData.reach,
                          delta: previewData.reachDelta,
                          accent: true,
                        },
                        {
                          label: 'Engagement Rate',
                          value: previewData.engagement,
                          delta: previewData.engagementDelta,
                          accent: false,
                        },
                        {
                          label: 'Queued Posts',
                          value: previewData.scheduled,
                          delta: previewData.scheduledNote,
                          accent: false,
                        },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className={`rounded-lg border ${densityGeometry.cardPad} flex flex-col justify-between`}
                          style={{
                            backgroundColor: previewPalette.card,
                            borderColor: previewPalette.border,
                            transition: isReduced
                              ? 'none'
                              : 'all 240ms cubic-bezier(0.2,0,0,1)',
                          }}
                        >
                          <span
                            className="text-[10px] font-label truncate"
                            style={{ color: previewPalette.textMuted }}
                          >
                            {kpi.label}
                          </span>
                          <div className="flex items-baseline justify-between gap-1 mt-1">
                            <span
                              className="text-[15px] font-headline tabular-nums"
                              style={{ color: previewPalette.textPrimary }}
                            >
                              {kpi.value}
                            </span>
                            <span
                              className="text-[10px] font-mono tabular-nums"
                              style={{
                                color: kpi.accent
                                  ? previewPalette.accentPrimary
                                  : previewPalette.successText,
                              }}
                            >
                              {kpi.delta}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Chart Card */}
                    <div
                      className={`rounded-lg border ${densityGeometry.cardPad} flex flex-col gap-2`}
                      style={{
                        backgroundColor: previewPalette.card,
                        borderColor: previewPalette.border,
                        transition: isReduced
                          ? 'none'
                          : 'all 240ms cubic-bezier(0.2,0,0,1)',
                      }}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-label" style={{ color: previewPalette.textPrimary }}>
                          7-Day Channel Momentum
                        </span>
                        <span
                          className="font-mono text-[10px] tabular-nums"
                          style={{ color: previewPalette.textMuted }}
                        >
                          {previewChannel}
                        </span>
                      </div>

                      <div className="relative h-20 flex items-end gap-2 pt-2">
                        {/* Subtle horizontal chart gridlines */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 flex flex-col justify-between py-1"
                        >
                          {[0, 1, 2].map((line) => (
                            <div
                              key={line}
                              className="w-full h-px"
                              style={{ backgroundColor: previewPalette.gridLine }}
                            />
                          ))}
                        </div>

                        {previewData.bars.map((val, i) => {
                          const isPeak = i === previewData.bars.length - 2 || i === previewData.bars.length - 1;
                          return (
                            <div
                              key={i}
                              className="relative z-10 flex-1 h-full flex flex-col justify-end items-center gap-1"
                            >
                              <motion.div
                                initial={false}
                                animate={{ height: `${val}%` }}
                                transition={{
                                  duration: isReduced ? 0.05 : 0.28,
                                  ease: EASE_STANDARD,
                                }}
                                className="w-full max-w-[22px] rounded-t"
                                style={{
                                  backgroundColor: isPeak
                                    ? previewPalette.accentPrimary
                                    : previewPalette.accentSoft,
                                  border: `1px solid ${previewPalette.accentPrimary}`,
                                  opacity: isPeak ? 1 : 0.72,
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Mini Publishing Queue Table (responds smoothly to density) */}
                    <div
                      className="flex-1 min-h-0 rounded-lg border overflow-hidden flex flex-col"
                      style={{
                        backgroundColor: previewPalette.card,
                        borderColor: previewPalette.border,
                        transition: isReduced
                          ? 'none'
                          : 'all 240ms cubic-bezier(0.2,0,0,1)',
                      }}
                    >
                      <div
                        className="px-2.5 py-1.5 border-b flex items-center justify-between text-[10px] font-label"
                        style={{
                          backgroundColor: previewPalette.secondary,
                          borderColor: previewPalette.border,
                          color: previewPalette.textMuted,
                        }}
                      >
                        <span>Upcoming Schedule</span>
                        <span>Status · Time</span>
                      </div>
                      <div className="divide-y flex-1 overflow-hidden" style={{ borderColor: previewPalette.border }}>
                        {previewData.rows.map((row) => (
                          <div
                            key={row.campaign}
                            className={`px-2.5 ${densityGeometry.rowPad} flex items-center justify-between gap-2 text-[11px]`}
                            style={{
                              borderColor: previewPalette.border,
                              transition: isReduced ? 'none' : 'padding 220ms cubic-bezier(0.2,0,0,1)',
                            }}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span
                                className="font-label truncate"
                                style={{ color: previewPalette.textPrimary }}
                              >
                                {row.campaign}
                              </span>
                              <span style={{ color: previewPalette.textMuted }}>·</span>
                              <span
                                className="truncate text-[10px]"
                                style={{ color: previewPalette.textMuted }}
                              >
                                {row.channel}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 font-mono text-[10px] tabular-nums">
                              <span
                                style={{
                                  color:
                                    row.state === 'Scheduled' || row.state === 'Approved'
                                      ? previewPalette.successText
                                      : previewPalette.warningText,
                                }}
                              >
                                {row.state}
                              </span>
                              <span style={{ color: previewPalette.textMuted }}>·</span>
                              <span style={{ color: previewPalette.textMuted }}>{row.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Step 7: Account scope note */}
      <motion.div
        {...heroStep(6)}
        className="p-3 rounded-lg bg-light-blue border border-soft-blue flex items-start gap-2"
      >
        <span
          className="material-symbols-outlined text-title-md text-primary shrink-0"
          aria-hidden="true"
        >
          person
        </span>
        <p className="font-body text-body-sm text-deep-navy">
          Appearance Studio preferences are applied immediately and saved for{' '}
          <strong className="font-label">{ownerEmail}</strong>. Workspace Branding and Regional
          Preferences remain shared across your team.
        </p>
      </motion.div>

      <TokenInspectorDrawer
        open={tokenDrawerOpen}
        onClose={() => setTokenDrawerOpen(false)}
        resolvedTheme={resolvedTheme}
        themePreference={themePreference}
        accentPrimary={previewPalette.accentPrimary}
        canvas={previewPalette.canvas}
        card={previewPalette.card}
        interfaceDensity={interfaceDensity}
        isReduced={isReduced}
        onCopyTokens={handleCopyTokens}
      />

      <ResetAppearanceModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        resetting={resetting}
        onConfirm={() => void handleConfirmReset()}
      />
    </motion.section>
  );
}
