import React from 'react';
import { SocialyxLogo } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';
import { ROLE_LABELS } from '../../lib/rbac';

export function UnauthorizedPage({
  reason = 'forbidden',
  requestedRoute,
}: {
  reason?: 'forbidden' | 'not_found' | 'revoked';
  requestedRoute?: string;
}) {
  const {
    navigate,
    isAuthenticated,
    hasWorkspace,
    activeWorkspace,
    activeRole,
    user,
    signOut,
  } = useAppState();

  const heading =
    reason === 'not_found'
      ? 'Restricted or Unavailable Route'
      : reason === 'revoked'
      ? 'Workspace Access Revoked'
      : 'Access Denied';

  const description =
    reason === 'not_found'
      ? 'The requested resource does not exist or requires explicit authorization before it can be viewed.'
      : reason === 'revoked'
      ? 'Your membership or permissions for this workspace were updated or removed. Protected workspace resources are no longer accessible.'
      : 'Your current account role or workspace membership does not grant permission to view or modify this resource.';

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      <header className="bg-surface-card border-b border-outline h-16 px-gutter-lg flex items-center justify-between">
        <button type="button" onClick={() => navigate('/')}>
          <SocialyxLogo size={28} />
        </button>
        <div className="flex items-center gap-gutter-sm">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => void signOut('manual')}
              className="rounded border border-outline bg-surface-card hover:bg-surface px-gutter-md min-h-[38px] font-label text-label-md text-deep-navy transition-colors"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md transition-colors"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-md py-gutter-xl">
        <section
          aria-labelledby="unauthorized-heading"
          className="w-full max-w-[540px] bg-surface-card border border-outline rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-md">
            <span className="w-12 h-12 rounded-xl bg-error-soft text-error inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                gpp_maybe
              </span>
            </span>
            <div className="min-w-0">
              <span className="font-label text-label-sm text-error uppercase tracking-wider">
                403 · Authorization Required
              </span>
              <h1 id="unauthorized-heading" className="font-headline text-headline-lg text-deep-navy">
                {heading}
              </h1>
            </div>
          </div>

          <p className="font-body text-body-md text-on-surface-secondary">{description}</p>

          {isAuthenticated && (
            <div className="rounded-lg border border-outline bg-surface p-gutter-md flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2 text-body-sm">
                <span className="text-on-surface-secondary font-label text-label-sm">Signed in as</span>
                <span className="font-label text-label-md text-deep-navy truncate">{user.email}</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-body-sm">
                <span className="text-on-surface-secondary font-label text-label-sm">Active Workspace</span>
                <span className="font-label text-label-md text-deep-navy truncate">
                  {hasWorkspace ? activeWorkspace.name : 'No Assigned Workspace'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-body-sm">
                <span className="text-on-surface-secondary font-label text-label-sm">Current Role</span>
                <span className="font-label text-label-md text-primary">
                  {activeRole ? ROLE_LABELS[activeRole] : 'No Workspace Role'}
                </span>
              </div>
              {requestedRoute && (
                <div className="flex items-center justify-between gap-2 text-body-sm">
                  <span className="text-on-surface-secondary font-label text-label-sm">Requested Path</span>
                  <span className="font-label text-label-sm text-on-surface-secondary truncate">
                    {requestedRoute}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-gutter-sm pt-2 border-t border-outline">
            {isAuthenticated && hasWorkspace ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex-1 min-w-[160px] rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[44px] font-label text-label-md transition-colors"
              >
                Return to Dashboard
              </button>
            ) : isAuthenticated ? (
              <button
                type="button"
                onClick={() => navigate('/invitations')}
                className="flex-1 min-w-[160px] rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[44px] font-label text-label-md transition-colors"
              >
                View Workspace Invitations
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="flex-1 min-w-[160px] rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[44px] font-label text-label-md transition-colors"
              >
                Sign In to Continue
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="rounded border border-outline bg-surface-card hover:bg-surface text-deep-navy px-gutter-md min-h-[44px] font-label text-label-md transition-colors"
            >
              Public Home
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
