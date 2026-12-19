import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { PlatformIcon, SocialyxLogo } from '../../components/layout/BrandMark';

const WORKFLOW_STAGES = [
  {
    num: '01',
    name: 'Discover',
    icon: 'explore',
    eyebrow: 'STAGE 01 · DISCOVER',
    title: 'Find relevant trends and content opportunities.',
    desc: 'Surface timely industry conversations, evaluate freshness and relevance, and turn emerging topics directly into structured campaign angles.',
  },
  {
    num: '02',
    name: 'Create',
    icon: 'edit_note',
    eyebrow: 'STAGE 02 · CREATE',
    title: 'Draft on-brand content faster with AI Content Studio.',
    desc: 'Generate three distinct hook, body, and CTA variations anchored to your Brand Hub voice, audience, and restricted terms.',
  },
  {
    num: '03',
    name: 'Review',
    icon: 'fact_check',
    eyebrow: 'STAGE 03 · REVIEW',
    title: 'Inspect live platform previews before publishing.',
    desc: 'Refine copy across LinkedIn, Instagram, and X variations side by side with clear character limits, diffs, and version snapshots.',
  },
  {
    num: '04',
    name: 'Plan',
    icon: 'calendar_month',
    eyebrow: 'STAGE 04 · PLAN',
    title: 'Schedule campaigns on a visual calendar.',
    desc: 'Organize multi-channel publishing across month, week, and day views with drag-and-drop rescheduling and timezone alignment.',
  },
  {
    num: '05',
    name: 'Publish',
    icon: 'send',
    eyebrow: 'STAGE 05 · PUBLISH',
    title: 'Coordinate supported social channels with clarity.',
    desc: 'Monitor connected account permissions, eligibility status, and live publishing queues from one unified command center.',
  },
  {
    num: '06',
    name: 'Analyze',
    icon: 'analytics',
    eyebrow: 'STAGE 06 · ANALYZE',
    title: 'Measure reach, engagement, and top-performing formats.',
    desc: 'Track channel momentum and compare publishing output without exporting disconnected spreadsheets.',
  },
];

const DEMO_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'discover', label: 'Discover', icon: 'explore' },
  { id: 'studio', label: 'Content Studio', icon: 'edit_note' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar_month' },
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
] as const;

const FAQS = [
  {
    q: 'What is SOCIALYX?',
    a: 'SOCIALYX is an AI-powered social media content intelligence and automation platform developed by Velnix Solutions. It unifies discovery, creation, review, planning, publishing, and analytics in one workspace.',
  },
  {
    q: 'How does AI content generation work?',
    a: 'AI Content Studio uses your Brand Hub profile—including voice, audience, and topic preferences—alongside selected platform and tone settings to generate editable drafts.',
  },
  {
    q: 'Which social platforms are supported?',
    a: 'SOCIALYX focuses on Instagram, Facebook, and LinkedIn as core supported channels. Publishing capabilities depend on account eligibility and official API permissions.',
  },
  {
    q: 'Can I manage multiple brands?',
    a: 'Yes. Workspaces and Brand Hubs are structured so agencies and multi-brand teams can keep brand voices, calendars, and connected accounts organized separately.',
  },
  {
    q: 'Can I review content before publishing?',
    a: 'Yes. Every draft can be edited and previewed in platform-specific formats during the Review stage before it is scheduled on the calendar.',
  },
  {
    q: 'Does SOCIALYX automatically publish posts?',
    a: 'Posts scheduled through the Publishing Center are queued for supported social integrations, subject to account eligibility and official platform API permissions.',
  },
  {
    q: 'Do I need technical knowledge?',
    a: 'No. SOCIALYX is designed for marketers, creators, and business owners with guided workspace setup and straightforward account authorization.',
  },
];

export function LandingPage() {
  const { navigate } = useAppState();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'platform' | 'solutions' | null>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [demoTab, setDemoTab] = useState<(typeof DEMO_TABS)[number]['id']>('dashboard');
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');

  const currentStage = WORKFLOW_STAGES[activeStage];

  const scrollTo = (id: string) => {
    setMobileMenu(false);
    setOpenDropdown(null);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased selection:bg-light-blue selection:text-on-surface">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-50 bg-surface-card border-b border-outline">
        <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            <SocialyxLogo size={32} />
          </button>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-gutter-xs">
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'platform' ? null : 'platform')}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded text-on-surface-secondary hover:text-on-surface hover:bg-surface-secondary transition-colors whitespace-nowrap"
              >
                <span className="font-label text-label-md">Platform</span>
                <span className="material-symbols-outlined text-body-md">expand_more</span>
              </button>
              {openDropdown === 'platform' && (
                <div className="absolute left-0 top-full mt-1 w-72 bg-surface-card border border-outline rounded-md shadow-lg p-gutter-sm z-50">
                  <button
                    type="button"
                    onClick={() => scrollTo('platform')}
                    className="w-full text-left flex items-start gap-gutter-sm p-gutter-sm rounded hover:bg-light-blue"
                  >
                    <span className="material-symbols-outlined text-primary text-title-md mt-0.5">hub</span>
                    <div>
                      <div className="font-label text-label-md text-on-surface">Six-Stage Workflow</div>
                      <div className="font-body text-body-sm text-on-surface-secondary">Discover to Analyze in one flow</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollTo('demo')}
                    className="w-full text-left flex items-start gap-gutter-sm p-gutter-sm rounded hover:bg-light-blue"
                  >
                    <span className="material-symbols-outlined text-primary text-title-md mt-0.5">interactive_space</span>
                    <div>
                      <div className="font-label text-label-md text-on-surface">Interactive Demo</div>
                      <div className="font-body text-body-sm text-on-surface-secondary">Preview workspace screens</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollTo('features')}
              className="px-gutter-md py-gutter-sm rounded text-on-surface-secondary hover:text-on-surface hover:bg-surface-secondary font-label text-label-md whitespace-nowrap"
            >
              Features
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenDropdown(openDropdown === 'solutions' ? null : 'solutions')}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded text-on-surface-secondary hover:text-on-surface hover:bg-surface-secondary transition-colors whitespace-nowrap"
              >
                <span className="font-label text-label-md">Solutions</span>
                <span className="material-symbols-outlined text-body-md">expand_more</span>
              </button>
              {openDropdown === 'solutions' && (
                <div className="absolute left-0 top-full mt-1 w-56 bg-surface-card border border-outline rounded-md shadow-lg p-gutter-sm z-50">
                  {['Small Businesses', 'Marketing Agencies', 'Content Creators', 'Marketing Teams'].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => scrollTo('solutions')}
                      className="w-full text-left px-gutter-sm py-gutter-sm rounded hover:bg-light-blue font-label text-label-md text-on-surface"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollTo('resources')}
              className="px-gutter-md py-gutter-sm rounded text-on-surface-secondary hover:text-on-surface hover:bg-surface-secondary font-label text-label-md whitespace-nowrap"
            >
              Resources
            </button>

            <button
              type="button"
              onClick={() => scrollTo('pricing')}
              className="px-gutter-md py-gutter-sm rounded text-on-surface-secondary hover:text-on-surface hover:bg-surface-secondary font-label text-label-md whitespace-nowrap"
            >
              Pricing
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="hidden sm:inline-flex items-center justify-center rounded px-gutter-md py-gutter-sm min-h-[40px] text-on-surface-secondary hover:text-on-surface hover:bg-surface-secondary font-label text-label-md whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-md py-gutter-sm min-h-[40px] font-label text-label-md whitespace-nowrap shrink-0"
            >
              Get Started Free
            </button>
            <button
              type="button"
              onClick={() => setMobileMenu((m) => !m)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center rounded bg-surface-card hover:bg-surface-secondary text-on-surface border border-outline w-10 h-10"
            >
              <span className="material-symbols-outlined text-title-lg">{mobileMenu ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div className="lg:hidden bg-surface-card border-t border-outline px-gutter-md py-gutter-md flex flex-col gap-gutter-xs">
            {[
              ['Platform', 'platform'],
              ['Features', 'features'],
              ['Solutions', 'solutions'],
              ['Resources', 'resources'],
              ['Pricing', 'pricing'],
            ].map(([label, target]) => (
              <button
                key={target}
                type="button"
                onClick={() => scrollTo(target)}
                className="text-left px-gutter-md py-gutter-sm rounded text-on-surface hover:bg-surface-secondary font-label text-label-lg"
              >
                {label}
              </button>
            ))}
            <div className="pt-gutter-sm mt-gutter-sm border-t border-outline flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center justify-center rounded border border-outline bg-surface-card text-on-surface px-gutter-md min-h-[44px] font-label text-label-lg"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="inline-flex items-center justify-center rounded bg-primary text-on-primary px-gutter-md min-h-[44px] font-label text-label-lg"
              >
                Get Started Free
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="pt-section-sm md:pt-section-md pb-section-md md:pb-section-lg bg-surface-card border-b border-outline">
          <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin">
            <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-gutter-lg mb-section-sm">
              <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-blue border border-soft-blue px-gutter-md py-gutter-xs text-primary">
                <span className="material-symbols-outlined text-body-sm">auto_awesome</span>
                <span className="font-label text-label-sm">AI-POWERED SOCIAL MEDIA INTELLIGENCE</span>
              </span>

              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-deep-navy text-balance">
                Social Media Management, <span className="text-primary">Reimagined.</span>
              </h1>

              <p className="font-body text-body-lg text-on-surface-secondary max-w-2xl text-pretty">
                Discover trends, create on-brand content, plan campaigns, publish across platforms, and understand performance—all from one intelligent workspace.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-gutter-md w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm min-h-[48px] font-label text-label-lg whitespace-nowrap"
                >
                  <span>Get Started Free</span>
                  <span className="material-symbols-outlined text-title-md">arrow_forward</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex items-center justify-center gap-gutter-sm rounded bg-surface-card hover:bg-surface-secondary text-on-surface border border-outline px-gutter-lg py-gutter-sm min-h-[48px] font-label text-label-lg whitespace-nowrap"
                >
                  <span>Open Live Workspace</span>
                </button>
              </div>

              <p className="font-body text-body-sm text-on-surface-secondary">
                One workspace. Smarter content. Better-connected workflows.
              </p>
            </div>

            {/* Hero Workspace Showcase */}
            <div className="bg-gradient-to-b from-light-blue to-surface border border-soft-blue rounded-lg p-gutter-sm sm:p-gutter-md lg:p-gutter-lg shadow-sm">
              <div className="bg-surface-card border border-outline rounded-md overflow-hidden shadow-sm">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <aside className="hidden lg:flex lg:col-span-3 xl:col-span-2 flex-col justify-between bg-surface border-r border-outline p-gutter-md">
                    <div className="flex flex-col gap-gutter-md">
                      <SocialyxLogo size={24} />
                      <div className="flex flex-col gap-gutter-xs">
                        {[
                          ['Dashboard', 'dashboard', true, '/dashboard'],
                          ['Brand Hub', 'branding_watermark', false, '/brands'],
                          ['Discover', 'explore', false, '/trends'],
                          ['Content Studio', 'edit_note', false, '/content-studio'],
                          ['Media Library', 'perm_media', false, '/media'],
                          ['Calendar', 'calendar_month', false, '/calendar'],
                          ['Social Accounts', 'share', false, '/social-accounts'],
                        ].map(([label, icon, active, target]) => (
                          <button
                            key={String(label)}
                            type="button"
                            onClick={() => navigate(String(target))}
                            className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-left ${
                              active
                                ? 'bg-light-blue text-primary font-label text-label-md'
                                : 'text-on-surface-secondary hover:bg-surface-secondary font-body text-body-sm'
                            }`}
                          >
                            <span className="material-symbols-outlined text-title-md">{icon}</span>
                            <span className="truncate">{label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="pt-gutter-md border-t border-outline">
                      <div className="bg-surface-secondary rounded p-gutter-sm">
                        <div className="font-label text-label-sm text-on-surface">Workspace Preview</div>
                        <div className="font-body text-body-sm text-on-surface-secondary">Acme Marketing HQ</div>
                      </div>
                    </div>
                  </aside>

                  <div className="lg:col-span-9 xl:col-span-10 flex flex-col min-w-0">
                    <div className="border-b border-outline px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md bg-surface-card">
                      <div className="inline-flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded border border-outline bg-surface text-on-surface">
                        <span className="w-2 h-2 rounded-full bg-success" />
                        <span className="font-label text-label-md">Acme Marketing HQ</span>
                      </div>
                      <div className="flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => navigate('/content-studio')}
                          className="inline-flex items-center gap-gutter-xs rounded bg-light-blue text-primary border border-soft-blue px-gutter-md py-gutter-xs font-label text-label-md"
                        >
                          <span className="material-symbols-outlined text-body-md">add</span>
                          <span>Create Content</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-gutter-md md:p-gutter-lg bg-surface flex flex-col gap-gutter-lg">
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                        {[
                          ['Total Posts', '128', '+14% this cycle', 'article', 'text-success'],
                          ['Scheduled Posts', '24', 'Next 14 days', 'schedule', 'text-on-surface-secondary'],
                          ['Connected Accounts', '6', 'IG, FB, LinkedIn', 'link', 'text-on-surface-secondary'],
                          ['Engagement', '4.8%', '+0.6% avg rate', 'trending_up', 'text-success'],
                        ].map(([label, val, sub, icon, subClass]) => (
                          <div key={String(label)} className="bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                            <div className="flex items-center justify-between text-on-surface-secondary">
                              <span className="font-label text-label-sm">{label}</span>
                              <span className="material-symbols-outlined text-body-md text-primary">{icon}</span>
                            </div>
                            <div className="font-headline text-headline-md text-on-surface tabular-nums">{val}</div>
                            <div className={`font-body text-body-sm tabular-nums ${subClass}`}>{sub}</div>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
                        <div className="lg:col-span-8 bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-md">
                          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                            <div>
                              <h3 className="font-title text-title-md text-on-surface">Engagement & Reach Overview</h3>
                              <p className="font-body text-body-sm text-on-surface-secondary">Illustrative 30-day multi-channel performance</p>
                            </div>
                            <span className="font-label text-label-sm text-primary bg-light-blue px-2.5 py-1 rounded-full">30 Days</span>
                          </div>
                          <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label="Performance trend">
                            <line x1="40" y1="20" x2="620" y2="20" stroke="#E5EAF2" strokeDasharray="4 4" />
                            <line x1="40" y1="70" x2="620" y2="70" stroke="#E5EAF2" strokeDasharray="4 4" />
                            <line x1="40" y1="120" x2="620" y2="120" stroke="#E5EAF2" strokeDasharray="4 4" />
                            <line x1="40" y1="165" x2="620" y2="165" stroke="#E5EAF2" />
                            <path d="M40 140 C110 125, 160 105, 220 94 C280 82, 330 100, 400 68 C460 40, 530 52, 620 26 L620 165 L40 165 Z" fill="#EFF6FF" />
                            <path d="M40 140 C110 125, 160 105, 220 94 C280 82, 330 100, 400 68 C460 40, 530 52, 620 26" fill="none" stroke="#155EEF" strokeWidth="2.5" strokeLinecap="round" />
                            <circle cx="220" cy="94" r="4" fill="#FFFFFF" stroke="#155EEF" strokeWidth="2" />
                            <circle cx="400" cy="68" r="4" fill="#FFFFFF" stroke="#155EEF" strokeWidth="2" />
                            <circle cx="620" cy="26" r="4" fill="#155EEF" />
                          </svg>
                        </div>

                        <div className="lg:col-span-4 bg-surface-card border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                          <div className="flex items-center justify-between">
                            <h3 className="font-title text-title-md text-on-surface">AI Recommendations</h3>
                            <span className="material-symbols-outlined text-primary text-title-md">auto_awesome</span>
                          </div>
                          {[
                            ['LinkedIn Carousel', 'B2B workflow automation benchmarks for Q1 planning.'],
                            ['Instagram Reel', '60-second behind-the-scenes of brand voice calibration.'],
                            ['Facebook Update', 'Weekly agency checklist for multi-client approvals.'],
                          ].map(([ch, desc]) => (
                            <div key={ch} className="p-gutter-sm rounded border border-outline bg-surface flex flex-col gap-gutter-xs">
                              <span className="font-label text-label-sm text-primary">{ch}</span>
                              <p className="font-body text-body-sm text-on-surface">{desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Integrations */}
        <section className="py-section-sm md:py-section-md bg-surface-card border-b border-outline">
          <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-xl">
            <div className="max-w-xl flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy text-balance">
                Your Social Channels. One Workspace.
              </h2>
              <p className="font-body text-body-md text-on-surface-secondary text-pretty">
                Connect your core social channels with clear visibility into live capabilities and initial integration targets. Publishing features depend on account eligibility and official API permissions.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              {['Instagram', 'Facebook', 'LinkedIn'].map((p) => (
                <div key={p} className="bg-surface border border-outline rounded-md p-gutter-md flex items-center gap-gutter-md">
                  <div className="w-11 h-11 rounded bg-surface-card border border-outline flex items-center justify-center shrink-0">
                    <PlatformIcon platform={p} size={24} />
                  </div>
                  <div>
                    <div className="font-title text-title-md text-on-surface">{p}</div>
                    <div className="font-label text-label-sm text-primary whitespace-nowrap">Supported Target</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Problem & Value */}
        <section className="py-section-md md:py-section-lg bg-surface border-b border-outline">
          <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-5 flex flex-col gap-gutter-md lg:sticky lg:top-24">
              <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-navy text-balance">
                Stop Managing Social Media Across Too Many Tools.
              </h2>
              <p className="font-body text-body-lg text-on-surface-secondary text-pretty">
                Disconnected workflows make it difficult to maintain consistent content, coordinate publishing, and understand performance.
              </p>
              <div className="pt-gutter-md border-t border-outline">
                <p className="font-title text-title-md text-primary">
                  SOCIALYX brings your social media workflow together.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              {[
                ['device_hub', 'Fragmented Workflows', 'Too many disconnected tools slow down social media operations.', false],
                ['record_voice_over', 'Inconsistent Content', 'Maintaining a consistent brand voice across platforms requires unnecessary effort.', true],
                ['visibility_off', 'Limited Visibility', 'Scattered reporting makes performance harder to understand.', false],
              ].map(([icon, title, desc, offset]) => (
                <div
                  key={String(title)}
                  className={`bg-surface-card border border-outline rounded-lg p-gutter-lg flex flex-col sm:flex-row sm:items-center gap-gutter-lg ${
                    offset ? 'lg:ml-gutter-xl' : ''
                  }`}
                >
                  <div className="w-12 h-12 rounded-md bg-light-blue text-primary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-title-lg">{icon}</span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-title text-title-lg text-on-surface">{title}</h3>
                    <p className="font-body text-body-md text-on-surface-secondary">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Six-Stage Workflow */}
        <section id="platform" className="py-section-md md:py-section-lg bg-surface-card border-b border-outline">
          <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin">
            <div className="max-w-2xl mb-section-sm flex flex-col gap-gutter-sm">
              <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-navy text-balance">
                One Intelligent Workflow. From Idea to Performance.
              </h2>
              <p className="font-body text-body-lg text-on-surface-secondary">
                Select any stage below to see how SOCIALYX connects your entire social media lifecycle.
              </p>
            </div>

            <div className="relative mb-gutter-xl">
              <div className="hidden lg:block absolute top-7 left-8 right-8 h-0.5 bg-outline" aria-hidden="true" />
              <div role="tablist" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md relative z-10">
                {WORKFLOW_STAGES.map((st, idx) => {
                  const selected = idx === activeStage;
                  return (
                    <button
                      key={st.num}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveStage(idx)}
                      className={`text-left rounded-md p-gutter-md transition-colors ${
                        selected
                          ? 'bg-light-blue border-2 border-primary'
                          : 'bg-surface border border-outline hover:border-primary'
                      }`}
                    >
                      <div className={`font-label text-label-sm tabular-nums mb-gutter-xs ${selected ? 'text-primary' : 'text-on-surface-secondary'}`}>
                        {st.num}
                      </div>
                      <div className="font-title text-title-md text-on-surface">{st.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-surface border border-outline rounded-lg p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
              <div className="flex items-start gap-gutter-md max-w-2xl">
                <div className="w-12 h-12 rounded-md bg-primary text-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg">{currentStage.icon}</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <div className="font-label text-label-sm text-primary">{currentStage.eyebrow}</div>
                  <h3 className="font-headline text-headline-md text-on-surface">{currentStage.title}</h3>
                  <p className="font-body text-body-md text-on-surface-secondary">{currentStage.desc}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => scrollTo('features')}
                className="inline-flex items-center gap-gutter-xs text-primary hover:text-primary-hover shrink-0 font-label text-label-lg"
              >
                <span>See feature details</span>
                <span className="material-symbols-outlined text-title-md">arrow_downward</span>
              </button>
            </div>
          </div>
        </section>

        {/* Feature Showcases */}
        <section id="features" className="py-section-md md:py-section-lg bg-surface border-b border-outline">
          <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin flex flex-col gap-section-lg">
            {/* Feature 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-5 flex flex-col gap-gutter-md">
                <span className="font-label text-label-sm text-primary">FEATURE 01 · AI CONTENT INTELLIGENCE</span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy text-balance">
                  Find Your Next Great Content Idea.
                </h2>
                <p className="font-body text-body-lg text-on-surface-secondary text-pretty">
                  Explore relevant trends, discover useful topics, and turn insights into actionable content opportunities.
                </p>
              </div>
              <div className="lg:col-span-7 bg-surface-card border border-outline rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between pb-gutter-sm border-b border-outline">
                  <span className="font-title text-title-md text-on-surface">Discover · Trend Opportunities</span>
                  <span className="rounded-full bg-light-blue px-gutter-sm py-gutter-xs font-label text-label-sm text-primary">
                    Updated Today
                  </span>
                </div>
                <div className="p-gutter-md rounded-md border border-outline bg-surface flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-title text-title-md text-on-surface">Short-form B2B Product Walkthroughs</span>
                    <div className="flex items-center gap-gutter-xs">
                      <span className="rounded-full bg-success-soft text-success px-gutter-sm py-gutter-xs font-label text-label-sm">
                        Fresh · 4h ago
                      </span>
                      <span className="rounded-full bg-light-blue text-primary px-gutter-sm py-gutter-xs font-label text-label-sm tabular-nums">
                        94% Relevance
                      </span>
                    </div>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Suggested angle: Show a 45-second before-and-after workflow comparison for LinkedIn & Instagram Reels.
                  </p>
                </div>
                <div className="p-gutter-md rounded-md border border-outline bg-surface flex flex-col gap-gutter-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <span className="font-title text-title-md text-on-surface">Editorial Carousels for Technical Audiences</span>
                    <span className="rounded-full bg-light-blue text-primary px-gutter-sm py-gutter-xs font-label text-label-sm tabular-nums">
                      88% Relevance
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    Suggested angle: Break down 5 repeatable content QA checks into a 6-slide LinkedIn deck.
                  </p>
                </div>
              </div>
            </div>

            {/* Feature 5 Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-7 order-2 lg:order-1 bg-surface-card border border-outline rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span className="font-title text-title-md text-on-surface">Analytics · Channel Insights</span>
                  <span className="rounded border border-outline bg-surface px-gutter-sm py-gutter-xs font-label text-label-sm text-on-surface-secondary">
                    Last 30 Days
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-gutter-sm">
                  <div className="p-gutter-sm rounded bg-surface border border-outline">
                    <div className="font-label text-label-sm text-on-surface-secondary">Reach</div>
                    <div className="font-title text-title-lg text-on-surface tabular-nums">48.2K</div>
                  </div>
                  <div className="p-gutter-sm rounded bg-surface border border-outline">
                    <div className="font-label text-label-sm text-on-surface-secondary">Clicks</div>
                    <div className="font-title text-title-lg text-on-surface tabular-nums">1,940</div>
                  </div>
                  <div className="p-gutter-sm rounded bg-surface border border-outline">
                    <div className="font-label text-label-sm text-on-surface-secondary">Saves</div>
                    <div className="font-title text-title-lg text-on-surface tabular-nums">612</div>
                  </div>
                </div>
                <svg viewBox="0 0 500 110" className="w-full h-auto" role="img" aria-label="Channel engagement bars">
                  <rect x="20" y="30" width="44" height="65" rx="4" fill="var(--color-soft-blue)" />
                  <rect x="84" y="15" width="44" height="80" rx="4" fill="var(--color-primary)" />
                  <rect x="148" y="42" width="44" height="53" rx="4" fill="var(--color-soft-blue)" />
                  <rect x="212" y="22" width="44" height="73" rx="4" fill="var(--color-primary)" />
                  <rect x="276" y="36" width="44" height="59" rx="4" fill="var(--color-soft-blue)" />
                  <rect x="340" y="10" width="44" height="85" rx="4" fill="var(--color-primary)" />
                  <rect x="404" y="28" width="44" height="67" rx="4" fill="var(--color-soft-blue)" />
                </svg>
              </div>

              <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col gap-gutter-md">
                <span className="font-label text-label-sm text-primary">FEATURE 02 · ANALYTICS & STUDIO</span>
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-deep-navy text-balance">
                  Understand What Your Content Is Doing.
                </h2>
                <p className="font-body text-body-lg text-on-surface-secondary text-pretty">
                  Review available social media metrics and identify content performance patterns without exporting spreadsheets.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Product Demo */}
        <section id="demo" className="py-section-md md:py-section-lg bg-surface-card border-b border-outline">
          <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin">
            <div className="max-w-3xl mx-auto text-center flex flex-col gap-gutter-sm mb-gutter-xl">
              <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-navy text-balance">
                Explore SOCIALYX Before You Sign Up.
              </h2>
              <p className="font-body text-body-lg text-on-surface-secondary">
                Switch between core workspace views below or launch the live application immediately.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-lg">
              <div className="flex justify-center">
                <div role="tablist" className="inline-flex flex-wrap justify-center items-center gap-gutter-xs bg-surface-secondary p-gutter-xs rounded-md border border-outline">
                  {DEMO_TABS.map((t) => {
                    const active = demoTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setDemoTab(t.id)}
                        className={`inline-flex items-center gap-gutter-xs rounded px-gutter-md py-gutter-sm transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-surface-card text-primary shadow-sm'
                            : 'text-on-surface-secondary hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-title-md">{t.icon}</span>
                        <span className="font-label text-label-md">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-light-blue border border-soft-blue rounded-lg p-gutter-md md:p-gutter-lg">
                <div className="bg-surface-card border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                  {demoTab === 'dashboard' && (
                    <>
                      <div className="flex items-center justify-between border-b border-outline pb-gutter-sm">
                        <div>
                          <h3 className="font-title text-title-lg text-on-surface">Workspace Overview</h3>
                          <p className="font-body text-body-sm text-on-surface-secondary">
                            Monitor scheduled volume, connected channels, and AI-recommended priorities in one view.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('/dashboard')}
                          className="rounded-full bg-light-blue text-primary px-gutter-md py-gutter-xs font-label text-label-sm whitespace-nowrap"
                        >
                          Launch Dashboard →
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                        <div className="p-gutter-md rounded border border-outline bg-surface">
                          <div className="font-label text-label-sm text-on-surface-secondary">Active Brands</div>
                          <div className="font-headline text-headline-md text-on-surface tabular-nums">3</div>
                        </div>
                        <div className="p-gutter-md rounded border border-outline bg-surface">
                          <div className="font-label text-label-sm text-on-surface-secondary">Drafts Ready for Review</div>
                          <div className="font-headline text-headline-md text-on-surface tabular-nums">9</div>
                        </div>
                        <div className="p-gutter-md rounded border border-outline bg-surface">
                          <div className="font-label text-label-sm text-on-surface-secondary">Scheduled This Week</div>
                          <div className="font-headline text-headline-md text-on-surface tabular-nums">12</div>
                        </div>
                      </div>
                    </>
                  )}
                  {demoTab === 'discover' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div className="p-gutter-md rounded border border-outline bg-surface">
                        <span className="font-label text-label-sm text-primary">Rising · LinkedIn</span>
                        <div className="font-title text-title-md text-on-surface mt-1">AI Workflow Transparency in B2B Teams</div>
                        <p className="font-body text-body-sm text-on-surface-secondary mt-1">
                          Angle: Share your 5-step pre-publish human review checklist.
                        </p>
                      </div>
                      <div className="p-gutter-md rounded border border-outline bg-surface">
                        <span className="font-label text-label-sm text-primary">Peak · Instagram</span>
                        <div className="font-title text-title-md text-on-surface mt-1">Short-Form Product Walkthrough Reels</div>
                        <p className="font-body text-body-sm text-on-surface-secondary mt-1">
                          Angle: Record a 30-second trend-to-draft workflow demonstration.
                        </p>
                      </div>
                    </div>
                  )}
                  {demoTab === 'studio' && (
                    <div className="p-gutter-md rounded border border-outline bg-surface flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-label text-label-md text-on-surface">
                          LinkedIn Draft · Brand Voice: Authoritative & Clear
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate('/content-studio')}
                          className="font-label text-label-sm text-primary hover:underline"
                        >
                          Open AI Studio →
                        </button>
                      </div>
                      <p className="font-body text-body-md text-on-surface-secondary">
                        Consistent publishing starts with a clear editorial system—not last-minute scrambling. SOCIALYX connects trend discovery directly to your content calendar.
                      </p>
                    </div>
                  )}
                  {demoTab === 'calendar' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                      {[
                        ['Dec 18 · 10:00 AM', 'Q1 Pipeline Optimization Guide'],
                        ['Dec 19 · 11:30 AM', 'Specialty Pour-Over Guide'],
                        ['Dec 21 · 09:00 AM', 'Patient Portal Security Checklist'],
                      ].map(([t, title]) => (
                        <div key={title} className="p-gutter-md rounded border border-outline bg-surface">
                          <div className="font-label text-label-sm text-primary">{t}</div>
                          <div className="font-title text-title-md text-on-surface mt-1">{title}</div>
                        </div>
                      ))}
                    </div>
                  )}
                  {demoTab === 'analytics' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                      <div className="p-gutter-md rounded border border-outline bg-surface">
                        <div className="font-label text-label-sm text-on-surface-secondary">Top Format</div>
                        <div className="font-title text-title-lg text-on-surface">LinkedIn Carousel</div>
                      </div>
                      <div className="p-gutter-md rounded border border-outline bg-surface">
                        <div className="font-label text-label-sm text-on-surface-secondary">Avg Engagement</div>
                        <div className="font-title text-title-lg text-on-surface tabular-nums">4.8%</div>
                      </div>
                      <div className="p-gutter-md rounded border border-outline bg-surface">
                        <div className="font-label text-label-sm text-on-surface-secondary">Best Posting Window</div>
                        <div className="font-title text-title-lg text-on-surface tabular-nums">Tue–Thu, 10 AM</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Solutions Bento */}
        <section id="solutions" className="py-section-md md:py-section-lg bg-surface border-b border-outline">
          <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin">
            <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-navy mb-section-sm text-balance max-w-2xl">
              Built for People Who Manage Social Media Seriously.
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg">
              <article className="md:col-span-7 bg-surface-card border border-outline rounded-lg p-gutter-xl">
                <span className="font-label text-label-sm text-primary">FOR SMALL BUSINESSES</span>
                <h3 className="font-headline text-headline-md text-on-surface mt-2">Small Businesses</h3>
                <p className="font-body text-body-lg text-on-surface-secondary mt-2">
                  Maintain a consistent brand presence and organize content without needing a dedicated operations team.
                </p>
              </article>
              <article className="md:col-span-5 bg-light-blue border border-soft-blue rounded-lg p-gutter-xl">
                <span className="font-label text-label-sm text-primary">FOR AGENCIES</span>
                <h3 className="font-headline text-headline-md text-on-surface mt-2">Marketing Agencies</h3>
                <p className="font-body text-body-lg text-on-surface-secondary mt-2">
                  Manage client brands and coordinate content workflows across separate brand hubs.
                </p>
              </article>
              <article className="md:col-span-5 bg-surface-card border border-outline rounded-lg p-gutter-xl">
                <span className="font-label text-label-sm text-primary">FOR CREATORS</span>
                <h3 className="font-headline text-headline-md text-on-surface mt-2">Content Creators</h3>
                <p className="font-body text-body-lg text-on-surface-secondary mt-2">
                  Discover ideas, create content, and plan publishing on a predictable schedule.
                </p>
              </article>
              <article className="md:col-span-7 bg-surface-card border border-outline rounded-lg p-gutter-xl">
                <span className="font-label text-label-sm text-primary">FOR IN-HOUSE TEAMS</span>
                <h3 className="font-headline text-headline-md text-on-surface mt-2">Marketing Teams</h3>
                <p className="font-body text-body-lg text-on-surface-secondary mt-2">
                  Coordinate production and review performance from one shared source of truth.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-section-md md:py-section-lg bg-surface-card border-b border-outline">
          <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin">
            <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-gutter-md mb-section-sm">
              <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-navy text-balance">
                Plans That Fit Your Workflow.
              </h2>
              <div role="group" aria-label="Billing cycle" className="inline-flex items-center gap-gutter-xs bg-surface-secondary p-gutter-xs rounded-md border border-outline">
                <button
                  type="button"
                  onClick={() => setBilling('monthly')}
                  className={`rounded px-gutter-md py-gutter-xs font-label text-label-md transition-colors ${
                    billing === 'monthly' ? 'bg-surface-card text-on-surface shadow-sm' : 'text-on-surface-secondary'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBilling('yearly')}
                  className={`rounded px-gutter-md py-gutter-xs font-label text-label-md transition-colors ${
                    billing === 'yearly' ? 'bg-surface-card text-on-surface shadow-sm' : 'text-on-surface-secondary'
                  }`}
                >
                  Yearly (Save 20%)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
              {[
                {
                  name: 'Starter',
                  sub: 'For solo creators and small businesses',
                  price: billing === 'monthly' ? '$29' : '$24',
                  features: ['Single Brand Hub', 'AI Content Studio & Calendar', 'Supported channel publishing'],
                  featured: false,
                },
                {
                  name: 'Professional',
                  sub: 'For active marketing teams',
                  price: billing === 'monthly' ? '$79' : '$64',
                  features: ['Everything in Starter', 'AI Trend Discovery & Angles', 'Team review & Analytics'],
                  featured: true,
                },
                {
                  name: 'Agency',
                  sub: 'For multi-client agencies',
                  price: billing === 'monthly' ? '$179' : '$144',
                  features: ['Everything in Professional', 'Multi-brand client workspaces', 'Centralized publishing queue'],
                  featured: false,
                },
              ].map((plan) => (
                <article
                  key={plan.name}
                  className={`bg-surface-card rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-lg ${
                    plan.featured ? 'border-2 border-primary shadow-md' : 'border border-outline shadow-sm'
                  }`}
                >
                  <div className="flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-title-lg text-on-surface">{plan.name}</h3>
                      {plan.featured && (
                        <span className="rounded-full bg-light-blue text-primary px-gutter-sm py-gutter-xs font-label text-label-sm">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="font-body text-body-sm text-on-surface-secondary">{plan.sub}</p>
                    <div className="pt-gutter-sm border-t border-outline flex items-baseline gap-1">
                      <span className="font-headline text-headline-lg text-deep-navy tabular-nums">{plan.price}</span>
                      <span className="font-body text-body-sm text-on-surface-secondary">/ month</span>
                    </div>
                    <ul className="flex flex-col gap-gutter-sm">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-gutter-sm">
                          <span className="material-symbols-outlined text-success text-body-md">check</span>
                          <span className="font-body text-body-sm text-on-surface-secondary">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/signup')}
                    className={`w-full rounded min-h-[44px] font-label text-label-lg transition-colors ${
                      plan.featured
                        ? 'bg-primary hover:bg-primary-hover text-on-primary'
                        : 'border border-outline bg-surface-card hover:bg-surface-secondary text-on-surface'
                    }`}
                  >
                    Get Started Free
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="resources" className="py-section-md md:py-section-lg bg-surface border-b border-outline">
          <div className="max-w-[920px] mx-auto px-gutter-md md:px-page-margin">
            <h2 className="font-display text-display-md-mobile md:text-display-md text-deep-navy text-center mb-section-sm">
              Frequently Asked Questions.
            </h2>
            <div className="bg-surface-card border border-outline rounded-lg divide-y divide-outline">
              {FAQS.map((item, idx) => (
                <details key={item.q} className="group p-gutter-lg" open={idx === 0}>
                  <summary className="flex items-center justify-between gap-gutter-md cursor-pointer list-none">
                    <span className="font-title text-title-md text-on-surface">{item.q}</span>
                    <span className="material-symbols-outlined text-on-surface-secondary group-open:rotate-180 transition-transform">
                      expand_more
                    </span>
                  </summary>
                  <p className="pt-gutter-md font-body text-body-md text-on-surface-secondary">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final Conversion */}
        <section className="py-section-md md:py-section-lg bg-gradient-to-br from-primary to-deep-navy text-on-primary">
          <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin text-center flex flex-col items-center gap-gutter-lg">
            <h2 className="font-display text-display-md-mobile md:text-display-md text-on-primary max-w-3xl text-balance">
              Make Every Social Media Workflow Smarter.
            </h2>
            <p className="font-body text-body-lg text-light-blue max-w-2xl">
              Bring content discovery, AI creation, planning, publishing, and analytics into one organized workspace.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-gutter-md">
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="rounded bg-surface-card hover:bg-light-blue text-primary px-gutter-lg min-h-[48px] font-label text-label-lg"
              >
                Get Started Free
              </button>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="rounded border border-light-blue text-on-primary hover:bg-primary-hover px-gutter-lg min-h-[48px] font-label text-label-lg"
              >
                Sign In
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Dark Footer */}
      <footer className="bg-[#0B172B] text-white py-section-md border-t border-outline">
        <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin grid grid-cols-1 md:grid-cols-4 gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm">
            <SocialyxLogo size={28} darkText />
            <p className="font-body text-body-sm text-slate-300">
              AI-powered social media content intelligence and automation by Velnix Solutions.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <div className="font-label text-label-sm text-slate-400">PRODUCT</div>
            {[
              ['Dashboard', '/dashboard'],
              ['Brand Hub', '/brands'],
              ['AI Content Studio', '/content-studio'],
              ['Content Calendar', '/calendar'],
            ].map(([label, target]) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(target)}
                className="text-left font-body text-body-sm text-slate-200 hover:text-white"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <div className="font-label text-label-sm text-on-surface-muted">SUPPORT</div>
            {[
              ['Help Center', '/help'],
              ['Social Accounts', '/social-accounts'],
              ['Workspace Setup', '/workspace-setup'],
            ].map(([label, target]) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(target)}
                className="text-left font-body text-body-sm text-light-blue hover:text-on-dark-surface"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <div className="font-label text-label-sm text-on-surface-muted">LEGAL</div>
            {[
              ['Terms of Service', '/terms'],
              ['Privacy Policy', '/privacy'],
              ['Cookie Policy', '/cookies'],
            ].map(([label, target]) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(target)}
                className="text-left font-body text-body-sm text-light-blue hover:text-on-dark-surface"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="max-w-[1320px] mx-auto px-gutter-md md:px-page-margin mt-gutter-xl pt-gutter-lg border-t border-white/10 flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm text-on-surface-muted">
          <span>© 2026 Velnix Solutions · SOCIALYX Platform</span>
          <span>Instagram · Facebook · LinkedIn</span>
        </div>
      </footer>
    </div>
  );
}
