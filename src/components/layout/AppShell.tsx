import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { useAppState } from '../../context/AppStateContext';
import { ROLE_LABELS, ROUTE_REQUIRED_PERMISSION } from '../../lib/rbac';
import type { AppRoute } from '../../types';
import { SocialyxLogo } from './BrandMark';
import { EASE_STANDARD, MotionDrawer, MotionDropdown } from '../motion/MotionPrimitives';

interface NavItem {
  label: string;
  route: AppRoute;
  icon: string;
  badge?: number;
  alwaysVisible?: boolean;
}

export function AppShell({
  title,
  section = 'Workspace',
  children,
  headerActions,
}: {
  title: string;
  section?: string;
  children: React.ReactNode;
  headerActions?: React.ReactNode;
}) {
  const {
    route,
    navigate,
    user,
    firebaseUser,
    workspaces,
    activeWorkspace,
    hasWorkspace,
    activeRole,
    can,
    pendingInvitations,
    setActiveWorkspaceId,
    signOut,
    brands,
    ideas,
    drafts,
    mediaAssets,
    calendarPosts,
    notifications,
    markAllNotificationsRead,
  } = useAppState();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [wsOpen, setWsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const navGroups: { heading: string; items: NavItem[] }[] = useMemo(() => {
    const rawGroups: { heading: string; items: NavItem[] }[] = [
      {
        heading: 'OVERVIEW',
        items: [{ label: 'Dashboard', route: '/dashboard', icon: 'dashboard' }],
      },
      {
        heading: 'CONTENT',
        items: [
          { label: 'Brand Hub', route: '/brands', icon: 'branding_watermark' },
          { label: 'Trends', route: '/trends', icon: 'explore' },
          { label: 'Content Ideas', route: '/content-ideas', icon: 'lightbulb' },
          { label: 'AI Content Studio', route: '/content-studio', icon: 'auto_awesome' },
          { label: 'Content Editor', route: '/content-editor', icon: 'edit_document' },
          { label: 'Media Library', route: '/media', icon: 'perm_media' },
        ],
      },
      {
        heading: 'PUBLISHING',
        items: [
          { label: 'Calendar', route: '/calendar', icon: 'calendar_month' },
          { label: 'Social Accounts', route: '/social-accounts', icon: 'share' },
          { label: 'Publishing', route: '/publishing', icon: 'send' },
        ],
      },
      {
        heading: 'INSIGHTS',
        items: [
          { label: 'Analytics', route: '/analytics', icon: 'analytics' },
          {
            label: 'Notifications',
            route: '/notifications',
            icon: 'notifications',
            badge: unreadCount || undefined,
          },
        ],
      },
      {
        heading: 'WORKSPACE',
        items: [
          {
            label: 'Invitations',
            route: '/invitations',
            icon: 'mail',
            badge: pendingInvitations.length || undefined,
            alwaysVisible: true,
          },
          { label: 'Team', route: '/team', icon: 'group' },
          { label: 'Settings', route: '/settings/workspace', icon: 'settings' },
          { label: 'Help Center', route: '/help', icon: 'help', alwaysVisible: true },
        ],
      },
    ];

    return rawGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          if (item.alwaysVisible) return true;
          if (!hasWorkspace) return false;
          const perm = ROUTE_REQUIRED_PERMISSION[item.route];
          if (!perm) return true;
          return can(perm);
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [can, hasWorkspace, pendingInvitations.length, unreadCount]);

  const searchResults = useMemo(() => {
    if (!hasWorkspace) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { type: string; title: string; subtitle: string; route: AppRoute }[] = [];
    brands.forEach((b) => {
      if (b.name.toLowerCase().includes(q) || b.industry.toLowerCase().includes(q)) {
        results.push({ type: 'Brand', title: b.name, subtitle: b.industry, route: '/brands' });
      }
    });
    ideas.forEach((i) => {
      if (i.title.toLowerCase().includes(q) || i.platform.toLowerCase().includes(q)) {
        results.push({
          type: 'Idea',
          title: i.title,
          subtitle: `${i.platform} · ${i.status}`,
          route: '/content-ideas',
        });
      }
    });
    if (can('content:write')) {
      drafts.forEach((d) => {
        if (d.title.toLowerCase().includes(q) || d.brand.toLowerCase().includes(q)) {
          results.push({
            type: 'Draft',
            title: d.title,
            subtitle: `${d.brand} · ${d.status}`,
            route: '/content-editor',
          });
        }
      });
    }
    mediaAssets.forEach((m) => {
      if (m.filename.toLowerCase().includes(q) || m.brand.toLowerCase().includes(q)) {
        results.push({
          type: 'Media',
          title: m.filename,
          subtitle: `${m.format} · ${m.brand}`,
          route: '/media',
        });
      }
    });
    calendarPosts.forEach((p) => {
      if (p.title.toLowerCase().includes(q) || p.platform.toLowerCase().includes(q)) {
        results.push({
          type: 'Scheduled',
          title: p.title,
          subtitle: `${p.date} · ${p.platform}`,
          route: '/calendar',
        });
      }
    });
    return results.slice(0, 7);
  }, [brands, calendarPosts, can, drafts, hasWorkspace, ideas, mediaAssets, searchQuery]);

  const activeInitials = useMemo(() => {
    if (!hasWorkspace) return 'NA';
    const parts = activeWorkspace.name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return activeWorkspace.name.slice(0, 2).toUpperCase() || 'WS';
  }, [activeWorkspace.name, hasWorkspace]);

  const go = (to: AppRoute) => {
    setMobileOpen(false);
    setWsOpen(false);
    setNotifOpen(false);
    setSearchOpen(false);
    navigate(to);
  };

  const roleBadgeLabel = activeRole ? ROLE_LABELS[activeRole] : 'Authenticated User';

  const SidebarBody = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex flex-col h-full bg-surface-card border-r border-outline select-none">
      {/* Top Logo & Collapse */}
      <div className="h-16 px-gutter-md flex items-center justify-between border-b border-outline shrink-0">
        <button
          type="button"
          onClick={() => go(hasWorkspace ? '/dashboard' : '/invitations')}
          className="inline-flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          {collapsed && !isMobile ? (
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-label="SOCIALYX">
              <rect width="32" height="32" rx="8" fill="#155EEF" />
              <path
                d="M9.5 11.5C9.5 10.3954 10.3954 9.5 11.5 9.5H20.5C21.6046 9.5 22.5 10.3954 22.5 11.5C22.5 12.6046 21.6046 13.5 20.5 13.5H13.5V15.5H18.5C20.7091 15.5 22.5 17.2909 22.5 19.5C22.5 21.7091 20.7091 23.5 18.5 23.5H11.5C10.3954 23.5 9.5 22.6046 9.5 21.5C9.5 20.3954 10.3954 19.5 11.5 19.5H18.5V17.5H13.5C11.2909 17.5 9.5 15.7091 9.5 13.5V11.5Z"
                fill="#FFFFFF"
              />
            </svg>
          ) : (
            <SocialyxLogo size={30} />
          )}
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="w-8 h-8 rounded border border-outline inline-flex items-center justify-center text-on-surface-secondary hover:text-deep-navy"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex w-8 h-8 rounded border border-outline items-center justify-center text-on-surface-secondary hover:text-deep-navy hover:bg-surface transition-colors"
          >
            <span className="material-symbols-outlined text-body-md">
              {collapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>
        )}
      </div>

      {/* Workspace Switcher */}
      <div className="p-gutter-sm border-b border-outline relative">
        <button
          type="button"
          onClick={() => setWsOpen((o) => !o)}
          aria-expanded={wsOpen}
          className="w-full flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-sm rounded-md border border-outline bg-surface hover:bg-light-blue/50 transition-colors"
        >
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span className="w-8 h-8 rounded bg-primary text-on-primary inline-flex items-center justify-center shrink-0 font-label text-label-sm">
              {activeInitials}
            </span>
            {(!collapsed || isMobile) && (
              <div className="min-w-0 text-left">
                <div className="font-label text-label-md text-deep-navy truncate">
                  {hasWorkspace ? activeWorkspace.name : 'No Workspace'}
                </div>
                <div className="font-body text-label-sm text-on-surface-secondary truncate">
                  {hasWorkspace ? `${roleBadgeLabel} · ${activeWorkspace.industry}` : 'Pending assignment'}
                </div>
              </div>
            )}
          </div>
          {(!collapsed || isMobile) && (
            <span className="material-symbols-outlined text-body-md text-on-surface-secondary shrink-0">
              unfold_more
            </span>
          )}
        </button>

        <MotionDropdown
          open={wsOpen && (!collapsed || isMobile)}
          className="absolute left-2 right-2 top-full mt-1 bg-surface-card border border-outline rounded-md shadow-lg p-1.5 z-40"
        >
          <div className="px-2 py-1 font-label text-label-sm text-on-surface-secondary">
            Authorized Workspaces
          </div>
          {workspaces.length === 0 ? (
            <div className="px-2 py-1.5 font-body text-body-sm text-on-surface-secondary">
              No workspaces assigned yet.
            </div>
          ) : (
            workspaces.map((ws) => (
              <button
                key={ws.id}
                type="button"
                onClick={() => {
                  void setActiveWorkspaceId(ws.id);
                  setWsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-left transition-colors ${
                  ws.id === activeWorkspace.id
                    ? 'bg-light-blue text-primary'
                    : 'text-deep-navy hover:bg-surface-secondary'
                }`}
              >
                <span className="font-label text-label-md truncate">{ws.name}</span>
                {ws.id === activeWorkspace.id && (
                  <span className="material-symbols-outlined text-body-md shrink-0">check</span>
                )}
              </button>
            ))
          )}
          <div className="my-1 border-t border-outline" />
          <button
            type="button"
            onClick={() => go('/invitations')}
            className="w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded text-deep-navy hover:bg-surface-secondary font-label text-label-sm"
          >
            <span>Invitations</span>
            {pendingInvitations.length > 0 && (
              <span className="rounded-full bg-primary text-on-primary px-1.5 py-0.5 text-label-sm tabular-nums">
                {pendingInvitations.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => go('/workspace-setup')}
            className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded text-primary hover:bg-light-blue font-label text-label-md"
          >
            <span className="material-symbols-outlined text-body-md">add</span>
            <span>Create Workspace</span>
          </button>
        </MotionDropdown>
      </div>

      {/* Nav Groups */}
      <nav
        aria-label="Main workspace navigation"
        className="flex-1 overflow-y-auto px-gutter-sm py-gutter-md flex flex-col gap-gutter-md"
      >
        {navGroups.map((group) => (
          <div key={group.heading} className="flex flex-col gap-0.5">
            {(!collapsed || isMobile) && (
              <div className="px-gutter-sm pb-1 font-label text-label-sm text-on-surface-muted tracking-wider">
                {group.heading}
              </div>
            )}
            {group.items.map((item) => {
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => go(item.route)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={`relative w-full flex items-center justify-between gap-gutter-sm px-gutter-sm py-2 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-primary font-semibold'
                      : 'text-on-surface-secondary hover:text-deep-navy hover:bg-surface-secondary'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={isMobile ? 'sidebar-nav-mobile' : 'sidebar-nav-desktop'}
                      transition={{ duration: 0.2, ease: EASE_STANDARD }}
                      className="absolute inset-0 rounded-md bg-light-blue"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-gutter-sm min-w-0">
                    <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">
                      {item.icon}
                    </span>
                    {(!collapsed || isMobile) && (
                      <span className="font-label text-label-md truncate">{item.label}</span>
                    )}
                  </span>
                  {item.badge && (!collapsed || isMobile) ? (
                    <span className="relative z-10 rounded-full bg-primary text-on-primary px-1.5 py-0.5 font-label text-label-sm tabular-nums">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer User Block */}
      <div className="p-gutter-sm border-t border-outline bg-surface shrink-0">
        <div className="flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={() => go('/profile')}
            className="flex items-center gap-gutter-sm min-w-0 flex-1 text-left rounded p-1 hover:bg-surface-card transition-colors"
          >
            <span className="w-8 h-8 rounded-full bg-light-blue border border-soft-blue text-primary font-label text-label-sm inline-flex items-center justify-center shrink-0">
              {user.initials || 'U'}
            </span>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <div className="font-label text-label-md text-deep-navy truncate">
                  {user.fullName || user.email}
                </div>
                <div className="font-body text-label-sm text-on-surface-secondary truncate">
                  {roleBadgeLabel} {firebaseUser ? '· Verified' : ''}
                </div>
              </div>
            )}
          </button>
          {(!collapsed || isMobile) && (
            <button
              type="button"
              onClick={() => void signOut('manual')}
              title="Sign Out"
              aria-label="Sign Out"
              className="w-8 h-8 rounded border border-outline bg-surface-card hover:bg-error-soft hover:text-error text-on-surface-secondary inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <span className="material-symbols-outlined text-body-md">logout</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-state-change ${
          collapsed ? 'w-[72px]' : 'w-[248px]'
        }`}
      >
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      <MotionDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ariaLabel="Navigation menu"
        side="left"
        widthClass="w-[264px]"
      >
        <SidebarBody isMobile />
      </MotionDrawer>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-surface-card border-b border-outline px-gutter-md lg:px-gutter-xl flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-9 h-9 rounded border border-outline bg-surface-card inline-flex items-center justify-center text-deep-navy shrink-0"
            >
              <span className="material-symbols-outlined text-title-md">menu</span>
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-gutter-xs min-w-0 text-body-sm">
              <button
                type="button"
                onClick={() => go(hasWorkspace ? '/dashboard' : '/invitations')}
                className="hidden sm:inline font-label text-label-md text-on-surface-secondary hover:text-deep-navy whitespace-nowrap"
              >
                {section}
              </button>
              <span className="hidden sm:inline text-on-surface-muted">/</span>
              <span className="font-title text-title-md text-deep-navy truncate">{title}</span>
            </nav>

            {activeRole && (
              <span className="hidden xl:inline-flex items-center rounded bg-light-blue border border-soft-blue px-2 py-0.5 font-label text-label-sm text-primary shrink-0">
                {ROLE_LABELS[activeRole]}
              </span>
            )}
          </div>

          {/* Right Global Controls */}
          <div className="flex items-center gap-gutter-sm">
            {headerActions}

            {/* Global Search */}
            {hasWorkspace && (
              <div className="relative hidden md:block">
                <span className="material-symbols-outlined text-body-md text-on-surface-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  search
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search workspace..."
                  className="w-56 lg:w-64 rounded border border-outline bg-surface pl-9 pr-3 py-1.5 min-h-[38px] text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                />
                <MotionDropdown
                  open={Boolean(searchOpen && searchQuery.trim())}
                  className="absolute right-0 top-full mt-1 w-80 bg-surface-card border border-outline rounded-md shadow-lg p-1.5 z-50"
                >
                  {searchResults.length === 0 ? (
                    <div className="p-3 text-body-sm text-on-surface-secondary text-center">
                      No matching items found.
                    </div>
                  ) : (
                    searchResults.map((res, idx) => (
                      <button
                        key={`${res.route}-${idx}`}
                        type="button"
                        onMouseDown={() => go(res.route)}
                        className="w-full text-left px-3 py-2 rounded hover:bg-light-blue flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="font-label text-label-md text-deep-navy truncate">{res.title}</div>
                          <div className="font-body text-label-sm text-on-surface-secondary truncate">
                            {res.subtitle}
                          </div>
                        </div>
                        <span className="font-label text-label-sm text-on-surface-secondary shrink-0">
                          {res.type}
                        </span>
                      </button>
                    ))
                  )}
                </MotionDropdown>
              </div>
            )}

            {/* Help */}
            <button
              type="button"
              onClick={() => go('/help')}
              title="Help & Documentation"
              aria-label="Help Center"
              className="w-9 h-9 rounded border border-outline bg-surface-card hover:bg-surface-secondary text-on-surface-secondary hover:text-deep-navy inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <span className="material-symbols-outlined text-title-md">help</span>
            </button>

            {/* Notifications Popover */}
            {hasWorkspace && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  className="relative w-9 h-9 rounded border border-outline bg-surface-card hover:bg-surface-secondary text-on-surface-secondary hover:text-deep-navy inline-flex items-center justify-center shrink-0 transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md">notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-primary text-on-primary px-1 font-label text-label-sm flex items-center justify-center tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <MotionDropdown
                  open={notifOpen}
                  className="absolute right-0 top-full mt-2 w-80 bg-surface-card border border-outline rounded-md shadow-lg z-50 overflow-hidden"
                >
                  <div className="px-gutter-md py-gutter-sm border-b border-outline flex items-center justify-between">
                    <span className="font-title text-title-md text-deep-navy">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-outline max-h-72 overflow-y-auto">
                    {notifications.slice(0, 4).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => go(n.route)}
                        className={`w-full text-left px-gutter-md py-gutter-sm hover:bg-surface transition-colors ${
                          n.read ? '' : 'bg-light-blue/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-label text-label-md text-deep-navy truncate">{n.title}</span>
                          <span className="font-body text-label-sm text-on-surface-muted shrink-0">{n.time}</span>
                        </div>
                        <p className="font-body text-body-sm text-on-surface-secondary line-clamp-2 mt-0.5">
                          {n.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                  <div className="p-gutter-sm border-t border-outline bg-surface text-center">
                    <button
                      type="button"
                      onClick={() => go('/notifications')}
                      className="font-label text-label-md text-primary hover:underline"
                    >
                      View all notifications
                    </button>
                  </div>
                </MotionDropdown>
              </div>
            )}

            {/* Profile Avatar */}
            <button
              type="button"
              onClick={() => go('/profile')}
              aria-label="Open profile settings"
              className="w-9 h-9 rounded-full bg-light-blue border border-soft-blue text-primary font-label text-label-sm inline-flex items-center justify-center shrink-0 hover:bg-soft-blue transition-colors"
            >
              {user.initials || 'U'}
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-gutter-md lg:p-gutter-lg max-w-[1440px] w-full mx-auto">
          {activeRole === 'viewer' && hasWorkspace && (
            <div
              role="note"
              className="mb-gutter-md rounded-lg border border-soft-blue bg-light-blue/60 px-gutter-md py-2 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">
                  visibility
                </span>
                <span className="font-body text-body-sm text-deep-navy truncate">
                  Read-Only Viewer Session — Editing, publishing, and workspace administration are restricted for your role.
                </span>
              </div>
              <span className="font-label text-label-sm text-primary shrink-0">Viewer</span>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
