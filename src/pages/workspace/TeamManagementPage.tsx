import React, { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { useAppState } from '../../context/AppStateContext';
import {
  canAssignRole,
  canModifyMember,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
} from '../../lib/rbac';
import type { MembershipStatus, SystemRole, WorkspaceInvitation, WorkspaceMembership } from '../../types';

type MainTab = 'members' | 'invitations' | 'roles' | 'audit';
type AssignableInviteRole = Exclude<SystemRole, 'super_admin'>;

const ALL_SYSTEM_ROLES: SystemRole[] = ['super_admin', 'org_admin', 'manager', 'member', 'viewer'];
const INVITABLE_ROLES: AssignableInviteRole[] = ['org_admin', 'manager', 'member', 'viewer'];

interface PermissionRow {
  cap: string;
  superAdmin: string;
  orgAdmin: string;
  manager: string;
  member: string;
  viewer: string;
}

const PERMISSIONS_MATRIX: PermissionRow[] = [
  { cap: 'Platform Administration', superAdmin: 'Yes', orgAdmin: 'No', manager: 'No', member: 'No', viewer: 'No' },
  { cap: 'Organization Management', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'No', member: 'No', viewer: 'No' },
  { cap: 'View Workspace & Brands', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'Yes', member: 'Yes', viewer: 'View' },
  { cap: 'Manage Workspace Settings', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'Yes', member: 'No', viewer: 'No' },
  { cap: 'Archive / Delete Workspace', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'No', member: 'No', viewer: 'No' },
  { cap: 'Manage Team & Invitations', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'Safeguarded', member: 'No', viewer: 'No' },
  { cap: 'Manage Social Accounts', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'Yes', member: 'No', viewer: 'No' },
  { cap: 'AI Studio & Content Editor', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'Yes', member: 'Yes', viewer: 'No' },
  { cap: 'Schedule & Publish Content', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'Yes', member: 'Yes', viewer: 'No' },
  { cap: 'View Analytics & Calendar', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'Yes', member: 'Yes', viewer: 'View' },
  { cap: 'View Authorization Audit Logs', superAdmin: 'Yes', orgAdmin: 'Yes', manager: 'Yes', member: 'No', viewer: 'No' },
];

function RoleBadge({ role }: { role: SystemRole }) {
  if (role === 'super_admin') {
    return (
      <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 bg-[#102A56] text-white border border-outline font-label text-label-sm">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          shield_person
        </span>
        {ROLE_LABELS[role]}
      </span>
    );
  }
  if (role === 'org_admin') {
    return (
      <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 bg-light-blue border border-soft-blue text-primary-hover font-label text-label-sm">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          domain
        </span>
        {ROLE_LABELS[role]}
      </span>
    );
  }
  if (role === 'manager') {
    return (
      <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 bg-light-blue border border-soft-blue text-primary font-label text-label-sm">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          admin_panel_settings
        </span>
        {ROLE_LABELS[role]}
      </span>
    );
  }
  if (role === 'member') {
    return (
      <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 bg-info-soft text-primary-hover font-label text-label-sm">
        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
          edit
        </span>
        {ROLE_LABELS[role]}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded px-2 py-0.5 bg-surface-secondary text-on-surface-secondary font-label text-label-sm">
      <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
        visibility
      </span>
      {ROLE_LABELS[role]}
    </span>
  );
}

function PermissionCell({ value }: { value: string }) {
  if (value === 'No') {
    return (
      <span className="inline-flex items-center gap-1 font-body text-body-sm text-on-surface-secondary">
        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
          remove
        </span>
        No
      </span>
    );
  }
  if (value === 'Yes') {
    return (
      <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
          check_circle
        </span>
        Yes
      </span>
    );
  }
  return <span className="font-label text-label-sm text-primary-hover">{value}</span>;
}

export function TeamManagementPage() {
  const {
    user,
    activeWorkspace,
    activeRole,
    can,
    workspaceMemberships,
    workspaceInvitations,
    auditLogs,
    sendWorkspaceInvitation,
    revokeInvitation,
    changeMemberRole,
    toggleMemberSuspension,
    removeMember,
    showToast,
  } = useAppState();

  const [mainTab, setMainTab] = useState<MainTab>('members');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | SystemRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | MembershipStatus>('all');

  // Drawers & Modals
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<AssignableInviteRole>('member');
  const [inviteError, setInviteError] = useState('');
  const [inviteSubmitting, setInviteSubmitting] = useState(false);

  const [activeMemberId, setActiveMemberId] = useState<string | null>(null);
  const [activityOpen, setActivityOpen] = useState(false);

  const [roleModalMemberId, setRoleModalMemberId] = useState<string | null>(null);
  const [selectedNewRole, setSelectedNewRole] = useState<SystemRole>('member');

  const [confirmState, setConfirmState] = useState<{
    title: string;
    desc: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const assignableRoles = useMemo(
    () => INVITABLE_ROLES.filter((r) => canAssignRole(activeRole, r)),
    [activeRole]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (confirmState) setConfirmState(null);
      else if (roleModalMemberId) setRoleModalMemberId(null);
      else if (inviteOpen) setInviteOpen(false);
      else if (activeMemberId) setActiveMemberId(null);
      else if (activityOpen) setActivityOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeMemberId, activityOpen, confirmState, inviteOpen, roleModalMemberId]);

  const stats = useMemo(() => {
    const admins = workspaceMemberships.filter(
      (m) => m.role === 'super_admin' || m.role === 'org_admin' || m.role === 'manager'
    ).length;
    const editors = workspaceMemberships.filter((m) => m.role === 'member').length;
    return {
      total: workspaceMemberships.length,
      admins,
      pending: workspaceInvitations.length,
      editors,
    };
  }, [workspaceInvitations.length, workspaceMemberships]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workspaceMemberships
      .filter((m) => {
        if (roleFilter !== 'all' && m.role !== roleFilter) return false;
        if (statusFilter !== 'all' && m.status !== statusFilter) return false;
        if (q && !`${m.fullName} ${m.email} ${ROLE_LABELS[m.role]}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [roleFilter, searchQuery, statusFilter, workspaceMemberships]);

  const activeMember = useMemo(
    () => workspaceMemberships.find((m) => m.id === activeMemberId) ?? null,
    [activeMemberId, workspaceMemberships]
  );

  const roleModalMember = useMemo(
    () => workspaceMemberships.find((m) => m.id === roleModalMemberId) ?? null,
    [roleModalMemberId, workspaceMemberships]
  );

  const handleOpenChangeRole = (member: WorkspaceMembership) => {
    setActiveMemberId(null);
    setRoleModalMemberId(member.id);
    const defaultRole = canAssignRole(activeRole, member.role)
      ? member.role
      : assignableRoles[0] || 'member';
    setSelectedNewRole(defaultRole);
  };

  const handleSaveRole = async () => {
    if (!roleModalMember) return;
    await changeMemberRole(roleModalMember, selectedNewRole);
    showToast(`Updated ${roleModalMember.fullName} to ${ROLE_LABELS[selectedNewRole]}`);
    setRoleModalMemberId(null);
  };

  const handleRequestRemoveMember = (member: WorkspaceMembership) => {
    setActiveMemberId(null);
    setConfirmState({
      title: 'Remove Team Member?',
      desc: `${member.fullName} (${member.email}) will immediately lose access to ${activeWorkspace.name}.`,
      confirmLabel: 'Remove Member',
      onConfirm: async () => {
        await removeMember(member);
        showToast(`${member.fullName} removed from workspace`);
      },
    });
  };

  const handleToggleMemberStatus = async (member: WorkspaceMembership) => {
    const nextLabel = member.status === 'active' ? 'Suspended' : 'Active';
    await toggleMemberSuspension(member);
    showToast(`${member.fullName} is now ${nextLabel}`);
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = inviteEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setInviteError('Enter a valid email address.');
      return;
    }
    if (
      workspaceMemberships.some((m) => m.email.toLowerCase() === cleanEmail) ||
      workspaceInvitations.some((inv) => inv.email.toLowerCase() === cleanEmail)
    ) {
      setInviteError('This email already belongs to a member or pending invitation.');
      return;
    }

    setInviteError('');
    setInviteSubmitting(true);
    try {
      await sendWorkspaceInvitation(cleanEmail, inviteRole);
      setInviteEmail('');
      setInviteRole('member');
      setInviteOpen(false);
      showToast(`Invitation sent to ${cleanEmail}`);
    } catch (err) {
      setInviteError(err instanceof Error ? err.message : 'Unable to send invitation.');
    } finally {
      setInviteSubmitting(false);
    }
  };

  const handleRequestRevokeInvitation = (inv: WorkspaceInvitation) => {
    setConfirmState({
      title: 'Revoke Invitation?',
      desc: `The invitation for ${inv.email} will be revoked immediately and can no longer be accepted.`,
      confirmLabel: 'Revoke Invitation',
      onConfirm: async () => {
        await revokeInvitation(inv.id);
        showToast(`Revoked invitation for ${inv.email}`);
      },
    });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setRoleFilter('all');
    setStatusFilter('all');
  };

  return (
    <AppShell title="Team Management" section="Workspace">
      <div className="flex flex-col gap-gutter-lg pb-12">
        {/* 1. PAGE HEADER */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <h1 className="font-headline text-headline-lg text-deep-navy truncate max-w-full">
              Team &amp; Access Control
            </h1>
            <p className="font-body text-body-md text-on-surface-secondary">
              Manage workspace members, explicit invitations, role permissions, and authorization audit logs for{' '}
              <strong>{activeWorkspace.name}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            {can('audit:read') && (
              <button
                type="button"
                onClick={() => setActivityOpen(true)}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0 transition-colors"
              >
                <span
                  className="material-symbols-outlined text-title-md text-on-surface-secondary"
                  aria-hidden="true"
                >
                  history
                </span>
                <span className="font-label text-label-md">Audit Log ({auditLogs.length})</span>
              </button>
            )}
            {can('team:manage') && (
              <button
                type="button"
                onClick={() => {
                  setInviteError('');
                  setInviteRole(assignableRoles.includes('member') ? 'member' : assignableRoles[0] || 'viewer');
                  setInviteOpen(true);
                }}
                className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0 transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  person_add
                </span>
                <span className="font-label text-label-md">Invite Member</span>
              </button>
            )}
          </div>
        </section>

        {/* 2. FOUR TEAM OVERVIEW CARDS */}
        <section
          aria-label="Team overview"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
        >
          <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Authorized Members
              </span>
              <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                {stats.total}
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary">
                Explicitly assigned to workspace.
              </span>
            </div>
            <span className="w-10 h-10 rounded-lg bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                group
              </span>
            </span>
          </div>

          <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Admins &amp; Managers
              </span>
              <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                {stats.admins}
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary">
                Manage settings and team access.
              </span>
            </div>
            <span className="w-10 h-10 rounded-lg bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                admin_panel_settings
              </span>
            </span>
          </div>

          <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Pending Invitations
              </span>
              <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                {stats.pending}
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary">
                Awaiting email-verified acceptance.
              </span>
            </div>
            <span className="w-10 h-10 rounded-lg bg-warning-soft text-warning inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                mail
              </span>
            </span>
          </div>

          <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex items-start justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-sm text-on-surface-secondary truncate">
                Content Members
              </span>
              <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                {stats.editors}
              </span>
              <span className="font-body text-body-sm text-on-surface-secondary">
                Authorized to draft and schedule.
              </span>
            </div>
            <span className="w-10 h-10 rounded-lg bg-surface-secondary text-deep-navy inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                edit_note
              </span>
            </span>
          </div>
        </section>

        {/* 3. TEAM NAVIGATION TABS */}
        <section
          aria-label="Team workspace views"
          className="bg-surface-card border border-outline rounded-xl overflow-hidden flex flex-col"
        >
          <div
            role="tablist"
            aria-label="Team sections"
            className="px-gutter-md pt-gutter-sm border-b border-outline flex items-center gap-1 overflow-x-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === 'members'}
              onClick={() => setMainTab('members')}
              className={`min-h-[40px] px-3 rounded-t-lg border-b-2 font-label text-label-md whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                mainTab === 'members'
                  ? 'border-primary bg-light-blue/60 text-primary'
                  : 'border-transparent text-on-surface-secondary hover:text-deep-navy'
              }`}
            >
              All Members ({workspaceMemberships.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === 'invitations'}
              onClick={() => setMainTab('invitations')}
              className={`min-h-[40px] px-3 rounded-t-lg border-b-2 font-label text-label-md whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                mainTab === 'invitations'
                  ? 'border-primary bg-light-blue/60 text-primary'
                  : 'border-transparent text-on-surface-secondary hover:text-deep-navy'
              }`}
            >
              Pending Invitations ({workspaceInvitations.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mainTab === 'roles'}
              onClick={() => setMainTab('roles')}
              className={`min-h-[40px] px-3 rounded-t-lg border-b-2 font-label text-label-md whitespace-nowrap shrink-0 transition-colors ${
                mainTab === 'roles'
                  ? 'border-primary bg-light-blue/60 text-primary'
                  : 'border-transparent text-on-surface-secondary hover:text-deep-navy'
              }`}
            >
              Roles &amp; Permissions
            </button>
            {can('audit:read') && (
              <button
                type="button"
                role="tab"
                aria-selected={mainTab === 'audit'}
                onClick={() => setMainTab('audit')}
                className={`min-h-[40px] px-3 rounded-t-lg border-b-2 font-label text-label-md whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                  mainTab === 'audit'
                    ? 'border-primary bg-light-blue/60 text-primary'
                    : 'border-transparent text-on-surface-secondary hover:text-deep-navy'
                }`}
              >
                Audit Events ({auditLogs.length})
              </button>
            )}
          </div>

          {/* TAB 1: ALL MEMBERS */}
          {mainTab === 'members' && (
            <div className="flex flex-col">
              <div className="p-gutter-md border-b border-outline grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                <div className="relative">
                  <span
                    className="material-symbols-outlined text-on-surface-secondary text-title-md absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name or email..."
                    aria-label="Search members by name or email"
                    className="w-full h-10 rounded border border-outline bg-surface pl-10 pr-3 text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                </div>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as 'all' | SystemRole)}
                  aria-label="Filter by role"
                  className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="all">All Roles</option>
                  {ALL_SYSTEM_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | MembershipStatus)}
                  aria-label="Filter by status"
                  className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              {filteredMembers.length === 0 ? (
                <div className="p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-sm">
                  <span className="w-14 h-14 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                      person_search
                    </span>
                  </span>
                  <h2 className="font-title text-title-lg text-deep-navy">No members found.</h2>
                  <p className="font-body text-body-sm text-on-surface-secondary max-w-md">
                    Try adjusting your search or filter criteria.
                  </p>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <>
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline bg-surface">
                          <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                            Member
                          </th>
                          <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                            Role
                          </th>
                          <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                            Status
                          </th>
                          <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                            Date Added
                          </th>
                          <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline">
                        {filteredMembers.map((m) => {
                          const canEdit =
                            can('team:manage') &&
                            canModifyMember(activeRole, m.role) &&
                            m.userId !== user.uid;
                          return (
                            <tr key={m.id} className="hover:bg-surface/70 transition-colors">
                              <td className="py-3 px-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="w-9 h-9 rounded-full bg-light-blue border border-soft-blue text-primary inline-flex items-center justify-center font-label text-label-sm shrink-0">
                                    {m.initials}
                                  </span>
                                  <div className="flex flex-col min-w-0">
                                    <button
                                      type="button"
                                      onClick={() => setActiveMemberId(m.id)}
                                      className="text-left font-label text-label-md text-deep-navy hover:text-primary truncate"
                                    >
                                      {m.fullName} {m.userId === user.uid ? '(You)' : ''}
                                    </button>
                                    <span className="font-body text-body-sm text-on-surface-secondary truncate">
                                      {m.email}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <RoleBadge role={m.role} />
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap">
                                <span
                                  className={`rounded px-2 py-0.5 font-label text-label-sm ${
                                    m.status === 'active'
                                      ? 'bg-success-soft text-success'
                                      : 'bg-warning-soft text-warning'
                                  }`}
                                >
                                  {m.status === 'active' ? 'Active' : 'Suspended'}
                                </span>
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap font-body text-body-sm text-on-surface-secondary">
                                {m.joinedAt || 'Active'}
                              </td>
                              <td className="py-3 px-3 whitespace-nowrap text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setActiveMemberId(m.id)}
                                    className="min-h-[38px] px-2.5 rounded border border-outline bg-surface text-deep-navy hover:bg-surface-card font-label text-label-sm"
                                  >
                                    Details
                                  </button>
                                  {canEdit && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => handleOpenChangeRole(m)}
                                        className="min-h-[38px] px-2.5 rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm"
                                      >
                                        Change Role
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleRequestRemoveMember(m)}
                                        className="min-h-[38px] px-2.5 rounded border border-error/30 bg-error-soft text-error hover:bg-error hover:text-on-primary font-label text-label-sm transition-colors"
                                      >
                                        Remove
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="md:hidden p-gutter-md flex flex-col gap-gutter-sm">
                    {filteredMembers.map((m) => {
                      const canEdit =
                        can('team:manage') &&
                        canModifyMember(activeRole, m.role) &&
                        m.userId !== user.uid;
                      return (
                        <article
                          key={m.id}
                          className="p-gutter-md rounded-xl border border-outline bg-surface flex flex-col gap-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-9 h-9 rounded-full bg-light-blue border border-soft-blue text-primary inline-flex items-center justify-center font-label text-label-sm shrink-0">
                                {m.initials}
                              </span>
                              <div className="flex flex-col min-w-0">
                                <button
                                  type="button"
                                  onClick={() => setActiveMemberId(m.id)}
                                  className="text-left font-title text-title-md text-deep-navy hover:text-primary truncate"
                                >
                                  {m.fullName}
                                </button>
                                <span className="font-body text-body-sm text-on-surface-secondary truncate">
                                  {m.email}
                                </span>
                              </div>
                            </div>
                            <RoleBadge role={m.role} />
                          </div>
                          <span className="font-label text-label-sm text-on-surface-secondary">
                            Status: {m.status === 'active' ? 'Active' : 'Suspended'} · Joined: {m.joinedAt || 'Active'}
                          </span>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setActiveMemberId(m.id)}
                              className="min-h-[38px] px-3 rounded border border-outline bg-surface-card text-deep-navy font-label text-label-sm"
                            >
                              Details
                            </button>
                            {canEdit && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenChangeRole(m)}
                                  className="min-h-[38px] px-3 rounded border border-outline bg-surface-card text-deep-navy font-label text-label-sm"
                                >
                                  Change Role
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRequestRemoveMember(m)}
                                  className="min-h-[38px] px-3 rounded border border-error/30 bg-error-soft text-error font-label text-label-sm"
                                >
                                  Remove
                                </button>
                              </>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: PENDING INVITATIONS */}
          {mainTab === 'invitations' && (
            <div className="flex flex-col">
              <div className="p-gutter-md border-b border-outline bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-label text-label-md text-deep-navy tabular-nums">
                  {workspaceInvitations.length} pending invitation{workspaceInvitations.length === 1 ? '' : 's'}
                </span>
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Only verified users matching the invited email can accept.
                </span>
              </div>

              {workspaceInvitations.length === 0 ? (
                <div className="p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-sm">
                  <span className="w-14 h-14 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                      mark_email_read
                    </span>
                  </span>
                  <h2 className="font-title text-title-lg text-deep-navy">No pending invitations.</h2>
                  <p className="font-body text-body-sm text-on-surface-secondary max-w-md">
                    Sent invitations awaiting acceptance appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline bg-surface">
                        <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">Email</th>
                        <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">Role</th>
                        <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">Invited By</th>
                        <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">Expires</th>
                        <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline">
                      {workspaceInvitations.map((inv) => (
                        <tr key={inv.id} className="hover:bg-surface/70 transition-colors">
                          <td className="py-3 px-3 font-label text-label-md text-deep-navy">{inv.email}</td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <RoleBadge role={inv.role} />
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap font-body text-body-sm text-on-surface-secondary">
                            {inv.invitedByName}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap font-body text-body-sm text-on-surface-secondary">
                            {inv.expiresAt}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-right">
                            {can('team:manage') && (
                              <button
                                type="button"
                                onClick={() => handleRequestRevokeInvitation(inv)}
                                className="min-h-[38px] px-2.5 rounded border border-error/30 bg-error-soft text-error hover:bg-error hover:text-on-primary font-label text-label-sm transition-colors"
                              >
                                Revoke
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ROLES & PERMISSIONS */}
          {mainTab === 'roles' && (
            <div className="p-gutter-lg flex flex-col gap-gutter-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-gutter-md">
                {ALL_SYSTEM_ROLES.map((r) => (
                  <div key={r} className="p-gutter-md rounded-xl border border-outline bg-surface flex flex-col gap-2">
                    <RoleBadge role={r} />
                    <p className="font-body text-body-sm text-on-surface-secondary">
                      {ROLE_DESCRIPTIONS[r]}
                    </p>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto border border-outline rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline bg-surface">
                      <th className="py-3 px-4 font-label text-label-sm text-on-surface-secondary">Capability</th>
                      <th className="py-3 px-4 font-label text-label-sm text-deep-navy">Super Admin</th>
                      <th className="py-3 px-4 font-label text-label-sm text-deep-navy">Org Admin</th>
                      <th className="py-3 px-4 font-label text-label-sm text-deep-navy">Manager</th>
                      <th className="py-3 px-4 font-label text-label-sm text-deep-navy">Member</th>
                      <th className="py-3 px-4 font-label text-label-sm text-deep-navy">Viewer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {PERMISSIONS_MATRIX.map((row) => (
                      <tr key={row.cap} className="hover:bg-surface/60">
                        <td className="py-3 px-4 font-label text-label-md text-deep-navy">{row.cap}</td>
                        <td className="py-3 px-4 whitespace-nowrap"><PermissionCell value={row.superAdmin} /></td>
                        <td className="py-3 px-4 whitespace-nowrap"><PermissionCell value={row.orgAdmin} /></td>
                        <td className="py-3 px-4 whitespace-nowrap"><PermissionCell value={row.manager} /></td>
                        <td className="py-3 px-4 whitespace-nowrap"><PermissionCell value={row.member} /></td>
                        <td className="py-3 px-4 whitespace-nowrap"><PermissionCell value={row.viewer} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: AUDIT EVENTS */}
          {mainTab === 'audit' && can('audit:read') && (
            <div className="p-gutter-md flex flex-col gap-gutter-sm">
              {auditLogs.length === 0 ? (
                <div className="p-gutter-lg text-center font-body text-body-sm text-on-surface-secondary">
                  No authorization or membership audit events recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-outline border border-outline rounded-lg">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded px-2 py-0.5 font-label text-label-sm ${
                              log.outcome === 'allowed'
                                ? 'bg-success-soft text-success'
                                : 'bg-error-soft text-error'
                            }`}
                          >
                            {log.action}
                          </span>
                          <span className="font-label text-label-sm text-deep-navy truncate">
                            {log.actorEmail} ({log.actorRole})
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-secondary">{log.details}</p>
                      </div>
                      <span className="font-label text-label-sm text-on-surface-muted shrink-0">
                        {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'Recorded'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* INVITE MEMBER DRAWER */}
      {inviteOpen && can('team:manage') && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInviteOpen(false);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-drawer-title"
            className="w-full max-w-md bg-surface-card h-full border-l border-outline flex flex-col justify-between overflow-y-auto shadow-2xl"
          >
            <form onSubmit={(e) => void handleInviteSubmit(e)} className="flex flex-col flex-1 justify-between">
              <div className="p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-start justify-between gap-2 pb-gutter-sm border-b border-outline">
                  <div>
                    <h2 id="invite-drawer-title" className="font-title text-title-lg text-deep-navy">
                      Invite Team Member
                    </h2>
                    <p className="font-body text-body-sm text-on-surface-secondary">
                      Grant scoped access to {activeWorkspace.name}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInviteOpen(false)}
                    aria-label="Close invite drawer"
                    className="w-10 h-10 rounded border border-outline inline-flex items-center justify-center text-on-surface-secondary hover:text-deep-navy shrink-0"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="invite-email" className="font-label text-label-sm text-deep-navy">
                    Email Address <span className="text-error">*</span>
                  </label>
                  <input
                    id="invite-email"
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => {
                      setInviteEmail(e.target.value);
                      if (inviteError) setInviteError('');
                    }}
                    placeholder="colleague@company.com"
                    className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:bg-surface-card focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  />
                  {inviteError && <span className="font-label text-label-sm text-error">{inviteError}</span>}
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="invite-role" className="font-label text-label-sm text-deep-navy">
                    Workspace Role <span className="text-error">*</span>
                  </label>
                  <select
                    id="invite-role"
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as AssignableInviteRole)}
                    className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {assignableRoles.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                  <div className="p-3 rounded-lg bg-light-blue border border-soft-blue mt-1">
                    <p className="font-body text-body-sm text-deep-navy">{ROLE_DESCRIPTIONS[inviteRole]}</p>
                  </div>
                </div>
              </div>

              <div className="p-gutter-md border-t border-outline bg-surface flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setInviteOpen(false)}
                  className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy font-label text-label-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviteSubmitting}
                  className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm disabled:opacity-60"
                >
                  {inviteSubmitting ? 'Sending...' : 'Send Invitation'}
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}

      {/* MEMBER DETAILS DRAWER */}
      {activeMember && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveMemberId(null);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="member-drawer-title"
            className="w-full max-w-md bg-surface-card h-full border-l border-outline flex flex-col justify-between overflow-y-auto shadow-2xl"
          >
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-2 pb-gutter-sm border-b border-outline">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span className="w-11 h-11 rounded-full bg-light-blue border border-soft-blue text-primary inline-flex items-center justify-center font-label text-label-md shrink-0">
                    {activeMember.initials}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <h2 id="member-drawer-title" className="font-title text-title-lg text-deep-navy truncate">
                      {activeMember.fullName}
                    </h2>
                    <span className="font-body text-body-sm text-on-surface-secondary truncate">
                      {activeMember.email}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMemberId(null)}
                  aria-label="Close member details"
                  className="w-10 h-10 rounded border border-outline inline-flex items-center justify-center text-on-surface-secondary hover:text-deep-navy shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">Role</span>
                  <div className="pt-1">
                    <RoleBadge role={activeMember.role} />
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">Status</span>
                  <span
                    className={`font-label text-label-md ${
                      activeMember.status === 'active' ? 'text-success' : 'text-warning'
                    }`}
                  >
                    {activeMember.status === 'active' ? 'Active' : 'Suspended'}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">Date Joined</span>
                  <span className="font-label text-label-md text-deep-navy">
                    {activeMember.joinedAt || 'Active'}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">Invited By</span>
                  <span className="font-label text-label-md text-deep-navy">
                    {activeMember.invitedBy || 'Workspace Admin'}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-gutter-md border-t border-outline bg-surface flex flex-wrap items-center justify-end gap-gutter-sm">
              {can('team:manage') &&
              canModifyMember(activeRole, activeMember.role) &&
              activeMember.userId !== user.uid ? (
                <>
                  <button
                    type="button"
                    onClick={() => void handleToggleMemberStatus(activeMember)}
                    className="min-h-[40px] px-3 rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm"
                  >
                    {activeMember.status === 'active' ? 'Suspend Access' : 'Reactivate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenChangeRole(activeMember)}
                    className="min-h-[40px] px-3 rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm"
                  >
                    Change Role
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRequestRemoveMember(activeMember)}
                    className="min-h-[40px] px-3 rounded bg-error text-on-primary font-label text-label-sm"
                  >
                    Remove Member
                  </button>
                </>
              ) : (
                <span className="font-label text-label-sm text-on-surface-secondary">
                  {activeMember.userId === user.uid
                    ? 'Self-modification is disabled for session integrity.'
                    : 'Protected role — requires higher privilege.'}
                </span>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* AUDIT LOG DRAWER */}
      {activityOpen && can('audit:read') && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivityOpen(false);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="activity-drawer-title"
            className="w-full max-w-md bg-surface-card h-full border-l border-outline flex flex-col justify-between overflow-y-auto shadow-2xl"
          >
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-2 pb-gutter-sm border-b border-outline">
                <div>
                  <h2 id="activity-drawer-title" className="font-title text-title-lg text-deep-navy">
                    Authorization Audit Log
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Recorded membership, role, and access-control events.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivityOpen(false)}
                  aria-label="Close audit log"
                  className="w-10 h-10 rounded border border-outline inline-flex items-center justify-center text-on-surface-secondary hover:text-deep-navy shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <div className="divide-y divide-outline">
                {auditLogs.map((a) => (
                  <div key={a.id} className="py-3 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-label text-label-sm ${
                          a.outcome === 'allowed' ? 'text-primary-hover' : 'text-error'
                        }`}
                      >
                        {a.action}
                      </span>
                      <span className="font-label text-label-sm text-on-surface-secondary">
                        {a.createdAt ? new Date(a.createdAt).toLocaleTimeString() : 'Now'}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-deep-navy">{a.details}</p>
                    <span className="font-label text-label-sm text-on-surface-secondary">
                      Actor: {a.actorEmail} ({a.actorRole})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* CHANGE ROLE MODAL */}
      {roleModalMember && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRoleModalMemberId(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="role-modal-title"
            className="w-full max-w-md bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-2xl"
          >
            <h2 id="role-modal-title" className="font-title text-title-lg text-deep-navy">
              Change Member Role
            </h2>
            <p className="font-body text-body-sm text-on-surface-secondary">
              {roleModalMember.fullName} ({roleModalMember.email}) — Current:{' '}
              {ROLE_LABELS[roleModalMember.role]}
            </p>
            <div className="flex flex-col gap-1">
              <label htmlFor="change-role-select" className="font-label text-label-sm text-deep-navy">
                New Workspace Role
              </label>
              <select
                id="change-role-select"
                value={selectedNewRole}
                onChange={(e) => setSelectedNewRole(e.target.value as SystemRole)}
                className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {ALL_SYSTEM_ROLES.filter((r) => canAssignRole(activeRole, r)).map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>
            <div className="p-3 rounded-lg bg-light-blue border border-soft-blue text-deep-navy font-body text-body-sm">
              {ROLE_DESCRIPTIONS[selectedNewRole]}
            </div>
            <div className="flex items-center justify-end gap-gutter-sm pt-2 border-t border-outline">
              <button
                type="button"
                onClick={() => setRoleModalMemberId(null)}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface text-deep-navy font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSaveRole()}
                className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm"
              >
                Save Role
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM REMOVE / REVOKE MODAL */}
      {confirmState && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmState(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-modal-title"
            className="w-full max-w-md bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-2xl"
          >
            <h2 id="confirm-modal-title" className="font-title text-title-lg text-deep-navy">
              {confirmState.title}
            </h2>
            <p className="font-body text-body-sm text-on-surface-secondary">{confirmState.desc}</p>
            <div className="flex items-center justify-end gap-gutter-sm pt-2 border-t border-outline">
              <button
                type="button"
                onClick={() => setConfirmState(null)}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface text-deep-navy font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void confirmState.onConfirm();
                  setConfirmState(null);
                }}
                className="min-h-[40px] px-gutter-md rounded bg-error text-on-primary font-label text-label-sm"
              >
                {confirmState.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
