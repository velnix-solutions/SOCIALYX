import React, { useEffect, useRef } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { canAccessRoute, isPublicRoute } from '../../lib/rbac';
import { UnauthorizedPage } from '../../pages/auth/UnauthorizedPage';
import { InvitationsPage } from '../../pages/workspace/InvitationsPage';

export function RouteGuard({ children }: { children: React.ReactNode }) {
  const {
    route,
    unknownPath,
    authReady,
    authzReady,
    isAuthenticated,
    needsEmailVerification,
    hasWorkspace,
    activeRole,
    navigate,
    logAccessDenied,
  } = useAppState();

  const lastDeniedRef = useRef<string>('');
  const publicRoute = isPublicRoute(route);
  const decision = canAccessRoute(route, isAuthenticated, activeRole, hasWorkspace);

  useEffect(() => {
    if (!authReady || !authzReady) return;
    if (unknownPath || publicRoute) return;

    if (decision.reason === 'unauthenticated') {
      const target = encodeURIComponent(window.location.pathname + window.location.search);
      navigate(`/login?redirect=${target}`);
      return;
    }

    if (decision.reason === 'forbidden') {
      const denialKey = `${route}:${activeRole || 'none'}`;
      if (lastDeniedRef.current !== denialKey) {
        lastDeniedRef.current = denialKey;
        void logAccessDenied(route, `Unauthorized navigation to ${route} with role "${activeRole || 'none'}".`);
      }
    }
  }, [
    activeRole,
    authReady,
    authzReady,
    decision.reason,
    logAccessDenied,
    navigate,
    publicRoute,
    route,
    unknownPath,
  ]);

  if (unknownPath) {
    return <UnauthorizedPage reason="not_found" requestedRoute={window.location.pathname} />;
  }

  if (publicRoute) {
    return <>{children}</>;
  }

  if (!authReady || !authzReady) {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center px-gutter-md">
        <div
          role="status"
          aria-live="polite"
          className="bg-surface-card border border-outline rounded-xl p-gutter-xl max-w-sm w-full text-center flex flex-col items-center gap-gutter-md shadow-sm"
        >
          <span className="w-11 h-11 rounded-full bg-light-blue text-primary inline-flex items-center justify-center animate-pulse">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              verified_user
            </span>
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="font-title text-title-md text-deep-navy">Verifying Access</h1>
            <p className="font-body text-body-sm text-on-surface-secondary">
              Checking your authenticated session and workspace permissions...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || needsEmailVerification || decision.reason === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center px-gutter-md">
        <div className="bg-surface-card border border-outline rounded-xl p-gutter-xl max-w-sm w-full text-center flex flex-col items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-headline-md text-primary" aria-hidden="true">
            lock
          </span>
          <h1 className="font-title text-title-md text-deep-navy">Redirecting to Sign In</h1>
          <p className="font-body text-body-sm text-on-surface-secondary">
            Authentication is required to access this resource.
          </p>
        </div>
      </div>
    );
  }

  if (decision.reason === 'no_workspace') {
    return <InvitationsPage />;
  }

  if (decision.reason === 'forbidden') {
    return <UnauthorizedPage reason="forbidden" requestedRoute={route} />;
  }

  return <>{children}</>;
}
