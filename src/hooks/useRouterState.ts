import { useCallback, useEffect, useState } from 'react';
import { parsePath } from '../lib/routing';
import type { AppRoute } from '../types';

export function useRouterState() {
  const initialLoc = parsePath(window.location.pathname + window.location.search);
  const [route, setRoute] = useState<AppRoute>(initialLoc.route);
  const [routeParams, setRouteParams] = useState<Record<string, string>>(initialLoc.params);
  const [unknownPath, setUnknownPath] = useState<boolean>(initialLoc.unknownPath);

  const navigate = useCallback((to: string) => {
    const parsed = parsePath(to);
    window.history.pushState({}, '', to);
    setRoute(parsed.route);
    setRouteParams(parsed.params);
    setUnknownPath(parsed.unknownPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const handlePop = () => {
      const parsed = parsePath(window.location.pathname + window.location.search);
      setRoute(parsed.route);
      setRouteParams(parsed.params);
      setUnknownPath(parsed.unknownPath);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  return { route, routeParams, unknownPath, navigate };
}
