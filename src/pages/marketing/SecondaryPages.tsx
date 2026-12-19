import React from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { SocialyxLogo } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';

function PublicHeader() {
  const { navigate, isAuthenticated, hasWorkspace } = useAppState();
  return (
    <header className="bg-surface-card border-b border-outline h-16 px-gutter-lg flex items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-lg">
        <button type="button" onClick={() => navigate('/')}>
          <SocialyxLogo size={28} />
        </button>
        <nav className="hidden sm:flex items-center gap-gutter-md font-label text-label-md text-on-surface-secondary">
          <button type="button" onClick={() => navigate('/pricing')} className="hover:text-deep-navy">
            Pricing
          </button>
          <button type="button" onClick={() => navigate('/docs')} className="hover:text-deep-navy">
            Docs
          </button>
          <button type="button" onClick={() => navigate('/help')} className="hover:text-deep-navy">
            Help
          </button>
        </nav>
      </div>
      <div className="flex items-center gap-gutter-sm">
        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => navigate(hasWorkspace ? '/dashboard' : '/invitations')}
            className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md"
          >
            {hasWorkspace ? 'Open Dashboard' : 'My Invitations'}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="rounded border border-outline bg-surface-card hover:bg-surface text-deep-navy px-gutter-md min-h-[38px] font-label text-label-md"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md min-h-[38px] font-label text-label-md"
            >
              Get Started
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export function HelpPage() {
  const { navigate, isAuthenticated, hasWorkspace } = useAppState();

  const body = (
    <div className="max-w-3xl flex flex-col gap-gutter-md">
      {[
        [
          'Getting Started with Brand Hub',
          'Configure your brand voice, target audience, and restricted terms so AI Content Studio stays consistent.',
          '/brands',
        ],
        [
          'Connecting Social Accounts',
          'Authorize Instagram, Facebook, and LinkedIn pages via OAuth 2.0 to enable scheduling and analytics.',
          '/social-accounts',
        ],
        [
          'Drafting in AI Content Studio',
          'Generate 3 hook, body, and CTA variations, refine with AI Assist proposals, and review in the full Content Editor.',
          '/content-studio',
        ],
        [
          'Workspace Roles & Invitations',
          'Organization Admins and Managers invite teammates with least-privilege roles (Manager, Member, Viewer).',
          '/invitations',
        ],
      ].map(([title, desc, to]) => (
        <div
          key={title}
          className="bg-surface-card border border-outline rounded-lg p-gutter-lg flex items-center justify-between gap-4"
        >
          <div>
            <h2 className="font-title text-title-md text-deep-navy">{title}</h2>
            <p className="font-body text-body-sm text-on-surface-secondary mt-1">{desc}</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(isAuthenticated ? to : '/login')}
            className="rounded border border-outline px-3 py-1.5 font-label text-label-sm text-primary shrink-0"
          >
            {isAuthenticated ? 'Open' : 'Sign In'}
          </button>
        </div>
      ))}
    </div>
  );

  if (isAuthenticated && hasWorkspace) {
    return (
      <AppShell title="Help Center" section="Support">
        {body}
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <PublicHeader />
      <main className="max-w-3xl mx-auto p-gutter-xl flex flex-col gap-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-deep-navy">Help Center</h1>
          <p className="font-body text-body-md text-on-surface-secondary mt-1">
            Guides for Brand Hub setup, social connections, and role-based workspace collaboration.
          </p>
        </div>
        {body}
      </main>
    </div>
  );
}

export function PricingPage() {
  const { navigate } = useAppState();
  const plans = [
    {
      name: 'Starter',
      price: '$29',
      desc: 'For creators and solo marketers launching structured social workflows.',
      features: ['1 Authorized Workspace', '1 Brand Hub profile', 'AI Content Studio drafts', 'Visual content calendar'],
    },
    {
      name: 'Growth Team',
      price: '$79',
      desc: 'For marketing teams collaborating with Manager, Member, and Viewer roles.',
      features: ['Up to 5 Workspaces', 'Role-based access control', 'Multi-channel publishing queue', 'Audit log visibility'],
      featured: true,
    },
    {
      name: 'Enterprise Agency',
      price: '$199',
      desc: 'For multi-organization agencies requiring strict client data isolation.',
      features: ['Unlimited Workspaces', 'Organization Admin hierarchy', 'Custom governance & retention', 'Dedicated onboarding'],
    },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <PublicHeader />
      <main className="max-w-[1160px] mx-auto px-gutter-md py-gutter-xl flex flex-col gap-gutter-xl">
        <div className="text-center max-w-2xl mx-auto flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Transparent Pricing
          </span>
          <h1 className="font-headline text-headline-lg text-deep-navy">
            Plans built for isolated, enterprise-ready workspaces
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary">
            Every workspace enforces strict membership isolation, verified authentication, and role-based permissions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {plans.map((plan) => (
            <section
              key={plan.name}
              className={`rounded-xl bg-surface-card p-gutter-xl flex flex-col justify-between gap-gutter-lg border ${
                plan.featured ? 'border-primary shadow-md' : 'border-outline'
              }`}
            >
              <div className="flex flex-col gap-gutter-sm">
                <h2 className="font-title text-title-lg text-deep-navy">{plan.name}</h2>
                <div className="flex items-baseline gap-1">
                  <span className="font-headline text-headline-lg text-deep-navy">{plan.price}</span>
                  <span className="font-body text-body-sm text-on-surface-secondary">/ month</span>
                </div>
                <p className="font-body text-body-sm text-on-surface-secondary">{plan.desc}</p>
                <ul className="pt-2 flex flex-col gap-2">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 font-body text-body-sm text-deep-navy">
                      <span className="material-symbols-outlined text-body-md text-success">check_circle</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className={`w-full min-h-[44px] rounded font-label text-label-md transition-colors ${
                  plan.featured
                    ? 'bg-primary hover:bg-primary-hover text-on-primary'
                    : 'border border-outline bg-surface hover:bg-light-blue text-deep-navy'
                }`}
              >
                Create Account
              </button>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}

export function DocsPage() {
  const { navigate } = useAppState();
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <PublicHeader />
      <main className="max-w-4xl mx-auto px-gutter-md py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-sm text-primary uppercase tracking-wider">
            Public Documentation
          </span>
          <h1 className="font-headline text-headline-lg text-deep-navy">
            SOCIALYX Security &amp; Workspace Architecture
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary">
            Overview of authentication requirements, workspace isolation, and role permissions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {[
            [
              'Verified Session Enforcement',
              'All protected routes and AI endpoints require a verified Firebase ID token. Idle sessions automatically lock after 30 minutes.',
            ],
            [
              'Organization & Workspace Isolation',
              'Users only access workspaces where they hold an active membership document or organization admin authorization.',
            ],
            [
              '5-Tier RBAC Hierarchy',
              'Super Admin, Organization Admin, Manager, Member, and Viewer roles govern route access, mutations, and invitations.',
            ],
            [
              'Immutable Audit Logging',
              'Authentication events, invitation acceptances, role changes, and denied access attempts are logged in workspace audit records.',
            ],
          ].map(([title, desc]) => (
            <article key={title} className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-2">
              <h2 className="font-title text-title-md text-deep-navy">{title}</h2>
              <p className="font-body text-body-sm text-on-surface-secondary">{desc}</p>
            </article>
          ))}
        </div>

        <div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg min-h-[44px] font-label text-label-md"
          >
            Sign In to Workspace
          </button>
        </div>
      </main>
    </div>
  );
}

export function LegalPage({ title, summary }: { title: string; summary: string }) {
  const { navigate } = useAppState();
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="bg-surface-card border-b border-outline h-16 px-gutter-lg flex items-center justify-between">
        <button type="button" onClick={() => navigate('/')}>
          <SocialyxLogo size={28} />
        </button>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="font-label text-label-md text-primary hover:underline"
        >
          Back to Home
        </button>
      </header>
      <main className="max-w-3xl mx-auto p-gutter-xl">
        <div className="bg-surface-card border border-outline rounded-lg p-gutter-xl flex flex-col gap-gutter-md">
          <h1 className="font-headline text-headline-lg text-deep-navy">{title}</h1>
          <p className="font-body text-body-md text-on-surface-secondary">{summary}</p>
          <p className="font-body text-body-md text-on-surface-secondary">
            SOCIALYX workspaces isolate brand assets, AI drafts, media libraries, and social channel tokens by verified workspace membership and role-based access control.
          </p>
        </div>
      </main>
    </div>
  );
}
