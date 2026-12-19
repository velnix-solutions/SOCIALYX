import { useCallback, useEffect, useRef, useState } from 'react';
import { getAccentSpec } from '../lib/appearanceTokens';
import type {
  AccentColorId,
  InterfaceDensity,
  MotionPreference,
  ThemePreference,
} from '../types';

export function useAppearanceState() {
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(() => {
    try {
      const saved = localStorage.getItem('socialyx_theme_preference');
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [accentColor, setAccentColorState] = useState<AccentColorId>(() => {
    try {
      const saved = localStorage.getItem('socialyx_accent_color');
      if (
        saved === 'socialyx-blue' ||
        saved === 'indigo' ||
        saved === 'teal' ||
        saved === 'emerald' ||
        saved === 'amber' ||
        saved === 'rose'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'socialyx-blue';
  });

  const [interfaceDensity, setInterfaceDensityState] = useState<InterfaceDensity>(() => {
    try {
      const saved = localStorage.getItem('socialyx_interface_density');
      if (saved === 'comfortable' || saved === 'standard' || saved === 'compact') return saved;
    } catch {
      // ignore storage errors
    }
    return 'standard';
  });

  const [motionPreference, setMotionPreferenceState] = useState<MotionPreference>(() => {
    try {
      const saved = localStorage.getItem('socialyx_motion_preference');
      if (saved === 'enhanced' || saved === 'reduced') return saved;
    } catch {
      // ignore storage errors
    }
    return 'enhanced';
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [osPrefersReducedMotion, setOsPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const themeTransitionTimerRef = useRef<number | null>(null);
  const hasMountedThemeRef = useRef(false);
  const themePreferenceRef = useRef<ThemePreference>(themePreference);
  themePreferenceRef.current = themePreference;

  const resolvedTheme: 'light' | 'dark' =
    themePreference === 'system' ? (systemPrefersDark ? 'dark' : 'light') : themePreference;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    setSystemPrefersDark(mq.matches);
    mq.addEventListener('change', handler);

    const rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rmHandler = (e: MediaQueryListEvent) => setOsPrefersReducedMotion(e.matches);
    setOsPrefersReducedMotion(rmq.matches);
    rmq.addEventListener('change', rmHandler);

    return () => {
      mq.removeEventListener('change', handler);
      rmq.removeEventListener('change', rmHandler);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const effectiveReduced = motionPreference === 'reduced' || osPrefersReducedMotion;

    if (hasMountedThemeRef.current && !effectiveReduced) {
      root.classList.add('theme-transitioning');
      if (themeTransitionTimerRef.current) {
        window.clearTimeout(themeTransitionTimerRef.current);
      }
      themeTransitionTimerRef.current = window.setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 280);
    }
    hasMountedThemeRef.current = true;

    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }

    const spec = getAccentSpec(accentColor);
    const palette = resolvedTheme === 'dark' ? spec.dark : spec.light;
    root.style.setProperty('--color-primary', palette.primary);
    root.style.setProperty('--color-primary-hover', palette.hover);
    root.style.setProperty('--color-secondary-blue', palette.secondary);
    root.style.setProperty('--color-light-blue', palette.lightBg);
    root.style.setProperty('--color-soft-blue', palette.softBorder);

    root.setAttribute('data-accent', accentColor);
    root.setAttribute('data-density', interfaceDensity);
    root.setAttribute('data-motion', effectiveReduced ? 'reduced' : 'enhanced');

    try {
      localStorage.setItem('socialyx_theme_preference', themePreference);
      localStorage.setItem('socialyx_accent_color', accentColor);
      localStorage.setItem('socialyx_interface_density', interfaceDensity);
      localStorage.setItem('socialyx_motion_preference', motionPreference);
    } catch {
      // ignore storage errors
    }
  }, [
    resolvedTheme,
    themePreference,
    accentColor,
    interfaceDensity,
    motionPreference,
    osPrefersReducedMotion,
  ]);

  const setAccentColor = useCallback((accent: AccentColorId) => {
    setAccentColorState(accent);
    try {
      localStorage.setItem('socialyx_accent_color', accent);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setInterfaceDensity = useCallback((density: InterfaceDensity) => {
    setInterfaceDensityState(density);
    try {
      localStorage.setItem('socialyx_interface_density', density);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setMotionPreference = useCallback((pref: MotionPreference) => {
    setMotionPreferenceState(pref);
    try {
      localStorage.setItem('socialyx_motion_preference', pref);
    } catch {
      // ignore storage errors
    }
  }, []);

  return {
    themePreference,
    setThemePreferenceState,
    themePreferenceRef,
    resolvedTheme,
    accentColor,
    setAccentColor,
    setAccentColorState,
    interfaceDensity,
    setInterfaceDensity,
    setInterfaceDensityState,
    motionPreference,
    setMotionPreference,
    setMotionPreferenceState,
    osPrefersReducedMotion,
  };
}
