import type { AppRoute } from '../types';

export const KNOWN_ROUTES: AppRoute[] = [
  '/',
  '/login',
  '/signup',
  '/forgot-password',
  '/pricing',
  '/docs',
  '/unauthorized',
  '/invitations',
  '/onboarding',
  '/workspace-setup',
  '/dashboard',
  '/workspace',
  '/projects',
  '/brands',
  '/trends',
  '/content-ideas',
  '/content-studio',
  '/content-editor',
  '/media',
  '/calendar',
  '/social-accounts',
  '/publishing',
  '/analytics',
  '/notifications',
  '/team',
  '/settings',
  '/settings/workspace',
  '/profile',
  '/help',
  '/terms',
  '/privacy',
  '/cookies',
];

export function parsePath(rawPath: string): { route: AppRoute; params: Record<string, string>; unknownPath: boolean } {
  const [pathname, search] = rawPath.split('?');
  const normalized = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const isKnown = KNOWN_ROUTES.includes(normalized as AppRoute);
  const route = isKnown ? (normalized as AppRoute) : '/unauthorized';
  const params: Record<string, string> = {};
  if (search) {
    new URLSearchParams(search).forEach((v, k) => {
      params[k] = v;
    });
  }
  return { route, params, unknownPath: !isKnown };
}
