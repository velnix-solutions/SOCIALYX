import type { AccentColorId, InterfaceDensity, MotionPreference } from '../types';

export interface AccentColorSpec {
  id: AccentColorId;
  name: string;
  description: string;
  swatchHex: string;
  light: {
    primary: string;
    hover: string;
    secondary: string;
    lightBg: string;
    softBorder: string;
  };
  dark: {
    primary: string;
    hover: string;
    secondary: string;
    lightBg: string;
    softBorder: string;
  };
}

export const ACCENT_PALETTE: AccentColorSpec[] = [
  {
    id: 'socialyx-blue',
    name: 'SOCIALYX Blue',
    description: 'Signature enterprise cobalt',
    swatchHex: '#155EEF',
    light: {
      primary: '#155EEF',
      hover: '#104BC4',
      secondary: '#3978F6',
      lightBg: '#EFF6FF',
      softBorder: '#DBEAFE',
    },
    dark: {
      primary: '#3B82F6',
      hover: '#60A5FA',
      secondary: '#60A5FA',
      lightBg: 'rgba(59, 130, 246, 0.16)',
      softBorder: 'rgba(59, 130, 246, 0.36)',
    },
  },
  {
    id: 'indigo',
    name: 'Royal Indigo',
    description: 'Focused editorial depth',
    swatchHex: '#4F46E5',
    light: {
      primary: '#4F46E5',
      hover: '#4338CA',
      secondary: '#6366F1',
      lightBg: '#EEF2FF',
      softBorder: '#C7D2FE',
    },
    dark: {
      primary: '#6366F1',
      hover: '#818CF8',
      secondary: '#818CF8',
      lightBg: 'rgba(99, 102, 241, 0.18)',
      softBorder: 'rgba(99, 102, 241, 0.38)',
    },
  },
  {
    id: 'teal',
    name: 'Studio Teal',
    description: 'Crisp analytical clarity',
    swatchHex: '#0D9488',
    light: {
      primary: '#0D9488',
      hover: '#0F766E',
      secondary: '#14B8A6',
      lightBg: '#F0FDFA',
      softBorder: '#CCFBF1',
    },
    dark: {
      primary: '#14B8A6',
      hover: '#2DD4BF',
      secondary: '#2DD4BF',
      lightBg: 'rgba(20, 184, 166, 0.16)',
      softBorder: 'rgba(20, 184, 166, 0.36)',
    },
  },
  {
    id: 'emerald',
    name: 'Signal Emerald',
    description: 'Growth & momentum green',
    swatchHex: '#059669',
    light: {
      primary: '#059669',
      hover: '#047857',
      secondary: '#10B981',
      lightBg: '#ECFDF5',
      softBorder: '#D1FAE5',
    },
    dark: {
      primary: '#10B981',
      hover: '#34D399',
      secondary: '#34D399',
      lightBg: 'rgba(16, 185, 129, 0.16)',
      softBorder: 'rgba(16, 185, 129, 0.36)',
    },
  },
  {
    id: 'amber',
    name: 'Warm Amber',
    description: 'High-contrast studio gold',
    swatchHex: '#B45309',
    light: {
      primary: '#B45309',
      hover: '#92400E',
      secondary: '#D97706',
      lightBg: '#FFFBEB',
      softBorder: '#FDE68A',
    },
    dark: {
      primary: '#D97706',
      hover: '#F59E0B',
      secondary: '#F59E0B',
      lightBg: 'rgba(217, 119, 6, 0.16)',
      softBorder: 'rgba(217, 119, 6, 0.38)',
    },
  },
  {
    id: 'rose',
    name: 'Crimson Rose',
    description: 'Vibrant campaign focus',
    swatchHex: '#E11D48',
    light: {
      primary: '#E11D48',
      hover: '#BE123C',
      secondary: '#F43F5E',
      lightBg: '#FFF1F2',
      softBorder: '#FECDD3',
    },
    dark: {
      primary: '#F43F5E',
      hover: '#FB7185',
      secondary: '#FB7185',
      lightBg: 'rgba(244, 63, 94, 0.16)',
      softBorder: 'rgba(244, 63, 94, 0.38)',
    },
  },
];

export const DENSITY_OPTIONS: {
  id: InterfaceDensity;
  label: string;
  subtitle: string;
  rowHeight: string;
  padding: string;
  gap: string;
}[] = [
  {
    id: 'comfortable',
    label: 'Comfortable',
    subtitle: 'Generous breathing room & relaxed cards',
    rowHeight: '48px',
    padding: '28px',
    gap: '24px',
  },
  {
    id: 'standard',
    label: 'Standard',
    subtitle: 'Balanced workspace rhythm (Recommended)',
    rowHeight: '42px',
    padding: '24px',
    gap: '16px',
  },
  {
    id: 'compact',
    label: 'Compact',
    subtitle: 'Higher information density for power workflows',
    rowHeight: '36px',
    padding: '16px',
    gap: '12px',
  },
];

export const MOTION_OPTIONS: {
  id: MotionPreference;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'enhanced',
    label: 'Enhanced Motion',
    subtitle: 'Smooth transitions, subtle elevation & panel reveals',
  },
  {
    id: 'reduced',
    label: 'Reduced Motion',
    subtitle: 'Minimal movement with crisp opacity feedback',
  },
];

export function getAccentSpec(id: AccentColorId): AccentColorSpec {
  return ACCENT_PALETTE.find((a) => a.id === id) || ACCENT_PALETTE[0];
}
