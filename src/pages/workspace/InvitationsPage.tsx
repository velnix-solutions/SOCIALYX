import React, { useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { SocialyxLogo } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';
import { ROLE_LABELS } from '../../lib/rbac';
import type { WorkspaceInvitation } from '../../types';

function InvitationsContent() {
  const {
    user,
    hasWorkspace,
    workspaces,
    pendingInvitations,
    acceptInvitation,
    declineInvitation,
    navigate,
    showToast,
  } = useAppState();

  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleAccept = async (inv: WorkspaceInvitation) => {
    setError('');
    setBusyId(inv.id);
    try {
      await acceptInvitation(inv);
      showToast(`Joined ${inv.workspaceName}`);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to accept invitation.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDecline = async (inv: WorkspaceInvitation) => {
    setError('');
    setBusyId(inv.id);
    try {
      await declineInvitation(inv);
      showToast(`Declined invitation to ${inv.workspaceName}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to decline invitation.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-gutter-lg py-gutter-md">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Workspace Access
          </span>
          <h1 className="font-headline text-headline-lg text-deep-navy mt-1">
            {hasWorkspace ? 'Workspace Invitations' : 'No Assigned Workspace Yet'}
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary mt-1">
            {hasWorkspace
              ? `Review pending invitations sent to ${user.email}.`
              : `Signed in as ${user.email}. Accept a pending workspace invitation below or create a new organization workspace.`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/workspace-setup')}
          className="min-h-[42px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center gap-1.5 font-label text-label-md whitespace-nowrap shrink-0 transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add_business
          </span>
          <span>Create Organization Workspace</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-error bg-error-soft px-gutter-md py-gutter-sm flex items-start gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-title-md text-error shrink-0">error</span>
          <p className="font-body text-body-sm text-on-surface">{error}</p>
        </div>
      )}

      {pendingInvitations.length === 0 ? (
        <section className="bg-surface-card border border-outline rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="w-14 h-14 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              mail_lock
            </span>
          </span>
          <div className="flex flex-col gap-1 max-w-md">
            <h2 className="font-title text-title-lg text-deep-navy">
              {hasWorkspace ? 'No pending invitations' : 'Awaiting workspace invitation'}
            </h2>
            <p className="font-body text-body-sm text-on-surface-secondary">
              {hasWorkspace
                ? `You currently have access to ${workspaces.length} authorized workspace${workspaces.length === 1 ? '' : 's'}.`
                : 'Workspace access is granted by explicit invitation from an Organization Admin or Manager. You can also launch your own organization workspace.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('/workspace-setup')}
              className="min-h-[42px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md transition-colors"
            >
              Create New Workspace
            </button>
            {hasWorkspace && (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="min-h-[42px] px-gutter-md rounded border border-outline bg-surface-card hover:bg-surface text-deep-navy font-label text-label-md transition-colors"
              >
                Back to Dashboard
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="flex flex-col gap-gutter-md" aria-label="Pending workspace invitations">
          {pendingInvitations.map((inv) => {
            const isBusy = busyId === inv.id;
            return (
              <article
                key={inv.id}
                className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md shadow-sm"
              >
                <div className="flex items-start gap-gutter-md min-w-0">
                  <span className="w-11 h-11 rounded-lg bg-light-blue border border-soft-blue text-primary inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      domain_add
                    </span>
                  </span>
                  <div className="min-w-0 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-title text-title-md text-deep-navy truncate">
                        {inv.workspaceName}
                      </h2>
                      <span className="rounded px-2 py-0.5 bg-light-blue border border-soft-blue text-primary font-label text-label-sm">
                        {ROLE_LABELS[inv.role]}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-secondary">
                      Invited by <strong>{inv.invitedByName}</strong> · Expires {inv.expiresAt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-sm shrink-0">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleDecline(inv)}
                    className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card hover:bg-error-soft hover:text-error text-deep-navy font-label text-label-sm transition-colors disabled:opacity-60"
                  >
                    Decline
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleAccept(inv)}
                    className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm transition-colors disabled:opacity-60"
                  >
                    {isBusy ? 'Joining...' : 'Accept & Join'}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}

export function InvitationsPage() {
  const { hasWorkspace, user, navigate, signOut } = useAppState();

  if (hasWorkspace) {
    return (
      <AppShell title="Invitations" section="Workspace">
        <InvitationsContent />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      <header className="sticky top-0 z-30 h-16 bg-surface-card border-b border-outline px-gutter-lg flex items-center justify-between gap-gutter-md">
        <button type="button" onClick={() => navigate('/')}>
          <SocialyxLogo size={28} />
        </button>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="min-h-[38px] px-3 rounded border border-outline bg-surface-card hover:bg-surface text-deep-navy font-label text-label-sm"
          >
            {user.fullName || user.email}
          </button>
          <button
            type="button"
            onClick={() => void signOut('manual')}
            className="min-h-[38px] px-3 rounded border border-outline bg-surface-card hover:bg-error-soft text-error font-label text-label-sm"
          >
            Sign Out
          </button>
        </div>
      </header>
      <main className="flex-1 px-gutter-md py-gutter-xl">
        <InvitationsContent />
      </main>
    </div>
  );
}
