import React, { useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { PlatformIcon, SocialyxLogo } from '../../components/layout/BrandMark';

const ROLES = [
  { id: 'Business Owner', icon: 'work', desc: 'I manage social media for my own business.' },
  { id: 'Marketing Agency', icon: 'apartment', desc: 'I manage social media for multiple clients.' },
  { id: 'Content Creator', icon: 'movie', desc: 'I create and publish content for my audience.' },
  { id: 'Social Media Manager', icon: 'campaign', desc: 'I manage social media accounts and campaigns.' },
  { id: 'Marketing Team', icon: 'group', desc: 'I work as part of a marketing team.' },
  { id: 'Other', icon: 'layers', desc: 'My role is different from these options.' },
];

const GOALS = [
  { id: 'Discover Trending Topics', icon: 'trending_up', desc: 'Find relevant trends and content opportunities.' },
  { id: 'Create Better Content', icon: 'auto_awesome', desc: 'Generate captions, ideas, and platform-ready content with AI.' },
  { id: 'Save Time with Automation', icon: 'account_tree', desc: 'Reduce repetitive social media management tasks.' },
  { id: 'Schedule and Publish Content', icon: 'event_available', desc: 'Plan posts and organize publishing in advance.' },
  { id: 'Manage Multiple Accounts', icon: 'hub', desc: 'Manage different social channels from one workspace.' },
  { id: 'Understand Performance', icon: 'monitoring', desc: 'Measure engagement and understand content results.' },
];

const PLATFORMS = [
  { id: 'Instagram', desc: 'Visual content, Reels, and professional accounts.' },
  { id: 'Facebook', desc: 'Pages, business content, and community engagement.' },
  { id: 'LinkedIn', desc: 'Professional content and organizational presence.' },
  { id: 'TikTok', desc: 'Short-form video content.' },
  { id: 'YouTube', desc: 'Video publishing and audience development.' },
  { id: 'Pinterest', desc: 'Visual discovery and inspiration.' },
  { id: 'X', desc: 'Real-time conversations and updates.' },
];

export function OnboardingPage() {
  const { navigate, user, updateUserProfile } = useAppState();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [role, setRole] = useState<string>(user.role || 'Business Owner');
  const [goals, setGoals] = useState<string[]>(user.goals.length ? user.goals : ['Create Better Content']);
  const [platforms, setPlatforms] = useState<string[]>(user.platforms.length ? user.platforms : ['Instagram', 'LinkedIn']);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const toggleGoal = (g: string) => {
    setError('');
    setGoals((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const togglePlatform = (p: string) => {
    setPlatforms((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));
  };

  const handleContinue = async () => {
    setError('');
    if (step === 1 && !role) {
      setError('Select the role that best describes how you work.');
      return;
    }
    if (step === 2 && goals.length === 0) {
      setError('Select at least one goal to tailor your workspace.');
      return;
    }
    if (step < 3) {
      setStep((s) => (s + 1) as 1 | 2 | 3);
      return;
    }
    await updateUserProfile({
      role,
      goals,
      platforms,
      onboardingCompleted: true,
    });
    setDone(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-surface via-light-blue to-light-blue text-on-surface flex flex-col">
      <header className="sticky top-0 z-30 bg-surface-card border-b border-outline">
        <div className="max-w-[1280px] mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-md">
          <button type="button" onClick={() => navigate('/')}>
            <SocialyxLogo size={32} />
          </button>

          <nav aria-label="Onboarding progress" className="hidden md:flex items-center gap-gutter-md">
            {[
              [1, 'About You'],
              [2, 'Your Goals'],
              [3, 'Social Platforms'],
            ].map(([n, label], idx) => {
              const num = Number(n);
              const active = step === num;
              const completed = step > num || done;
              return (
                <React.Fragment key={num}>
                  {idx > 0 && <div className={`w-8 h-0.5 rounded-full ${completed || active ? 'bg-primary' : 'bg-outline'}`} />}
                  <div className="flex items-center gap-gutter-xs">
                    <span
                      className={`w-7 h-7 rounded-full inline-flex items-center justify-center font-label text-label-sm ${
                        active
                          ? 'bg-primary text-on-primary'
                          : completed
                          ? 'bg-light-blue border border-primary text-primary'
                          : 'bg-surface-secondary border border-outline text-on-surface-secondary'
                      }`}
                    >
                      {completed ? <span className="material-symbols-outlined text-body-md">check</span> : num}
                    </span>
                    <span className={`font-label text-label-md ${active || completed ? 'text-deep-navy' : 'text-on-surface-secondary'}`}>
                      {label}
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
          </nav>

          <div className="flex items-center gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={() => navigate('/help')}
              className="inline-flex items-center gap-gutter-xs text-on-surface-secondary hover:text-deep-navy font-label text-label-md"
            >
              <span className="material-symbols-outlined text-title-md">help</span>
              <span>Help</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/workspace-setup')}
              className="text-primary hover:text-primary-hover font-label text-label-md whitespace-nowrap"
            >
              Skip for now
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center px-gutter-md py-gutter-xl md:px-gutter-xl">
        {done ? (
          <div className="w-full max-w-[520px] mx-auto bg-surface-card border border-outline rounded-lg shadow-sm p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md">check_circle</span>
            </div>
            <h2 className="font-headline text-headline-lg text-deep-navy">Preferences saved</h2>
            <p className="font-body text-body-md text-on-surface-secondary">
              Your SOCIALYX onboarding preferences are ready. Next, create and configure your workspace.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-gutter-xs py-gutter-xs">
              <span className="rounded-full bg-light-blue text-primary px-3 py-1 font-label text-label-sm">{role}</span>
              {goals.slice(0, 2).map((g) => (
                <span key={g} className="rounded-full bg-surface-secondary text-deep-navy px-3 py-1 font-label text-label-sm">
                  {g}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => navigate('/workspace-setup')}
              className="w-full inline-flex items-center justify-center gap-gutter-xs rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg min-h-[48px] font-label text-label-lg"
            >
              <span>Continue to Workspace Setup</span>
              <span className="material-symbols-outlined text-title-md">arrow_forward</span>
            </button>
          </div>
        ) : (
          <div className="w-full max-w-[960px] mx-auto bg-surface-card border border-outline rounded-lg shadow-sm p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg">
            {step === 1 && (
              <>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-primary">Step 1 of 3 · About You</span>
                  <h1 className="font-headline text-headline-lg text-deep-navy">First, tell us about yourself.</h1>
                  <p className="font-body text-body-md text-on-surface-secondary">
                    Help us tailor your SOCIALYX experience to the way you work.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                  {ROLES.map((r) => {
                    const selected = role === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setRole(r.id);
                          setError('');
                        }}
                        className={`text-left p-gutter-md rounded-md border transition-colors flex flex-col gap-gutter-sm ${
                          selected
                            ? 'border-primary bg-light-blue'
                            : 'border-outline bg-surface-card hover:border-secondary-blue'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="w-10 h-10 rounded bg-light-blue text-primary inline-flex items-center justify-center">
                            <span className="material-symbols-outlined text-title-lg">{r.icon}</span>
                          </span>
                          {selected && <span className="material-symbols-outlined text-title-lg text-primary">check_circle</span>}
                        </div>
                        <div>
                          <div className="font-title text-title-md text-deep-navy">{r.id}</div>
                          <p className="font-body text-body-sm text-on-surface-secondary mt-0.5">{r.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-primary">Step 2 of 3 · Your Goals</span>
                    <h1 className="font-headline text-headline-lg text-deep-navy">What would you like to achieve?</h1>
                    <p className="font-body text-body-md text-on-surface-secondary">
                      Choose the goals that matter most to your social media workflow.
                    </p>
                  </div>
                  <span className="rounded-full bg-light-blue border border-soft-blue px-gutter-md py-gutter-xs font-label text-label-sm text-primary tabular-nums shrink-0">
                    {goals.length} selected
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
                  {GOALS.map((g) => {
                    const selected = goals.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleGoal(g.id)}
                        className={`text-left p-gutter-md rounded-md border transition-colors flex flex-col gap-gutter-sm ${
                          selected
                            ? 'border-primary bg-light-blue'
                            : 'border-outline bg-surface-card hover:border-secondary-blue'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="w-10 h-10 rounded bg-light-blue text-primary inline-flex items-center justify-center">
                            <span className="material-symbols-outlined text-title-lg">{g.icon}</span>
                          </span>
                          {selected && <span className="material-symbols-outlined text-title-lg text-primary">check_circle</span>}
                        </div>
                        <div>
                          <div className="font-title text-title-md text-deep-navy">{g.id}</div>
                          <p className="font-body text-body-sm text-on-surface-secondary mt-0.5">{g.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-primary">Step 3 of 3 · Social Platforms</span>
                  <h1 className="font-headline text-headline-lg text-deep-navy">Which social platforms do you use?</h1>
                  <p className="font-body text-body-md text-on-surface-secondary">
                    Select the channels you currently manage or plan to manage through SOCIALYX.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                  {PLATFORMS.map((p) => {
                    const selected = platforms.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => togglePlatform(p.id)}
                        className={`text-left p-gutter-md rounded-md border transition-colors flex flex-col gap-gutter-sm ${
                          selected
                            ? 'border-primary bg-light-blue'
                            : 'border-outline bg-surface-card hover:border-secondary-blue'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="w-10 h-10 rounded bg-surface border border-outline inline-flex items-center justify-center">
                            <PlatformIcon platform={p.id} size={20} />
                          </span>
                          {selected && <span className="material-symbols-outlined text-title-lg text-primary">check_circle</span>}
                        </div>
                        <div>
                          <div className="font-title text-title-md text-deep-navy">{p.id}</div>
                          <p className="font-body text-body-sm text-on-surface-secondary mt-0.5">{p.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="rounded border border-outline bg-surface px-gutter-md py-gutter-sm flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-title-md text-primary shrink-0">info</span>
                  <p className="font-body text-body-sm text-on-surface-secondary">
                    These selections personalize your workspace. You can authorize and connect social accounts later in Social Accounts.
                  </p>
                </div>
              </>
            )}

            {error && (
              <div role="alert" className="rounded border border-error bg-error-soft px-gutter-md py-gutter-sm flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-error">error</span>
                <p className="font-body text-body-sm text-on-surface">{error}</p>
              </div>
            )}

            <div className="pt-gutter-md border-t border-outline flex items-center justify-between gap-gutter-md">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                  className="inline-flex items-center justify-center gap-gutter-xs rounded border border-primary bg-surface-card hover:bg-light-blue text-primary px-gutter-lg min-h-[48px] font-label text-label-lg"
                >
                  <span className="material-symbols-outlined text-title-md">arrow_back</span>
                  <span>Back</span>
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={() => void handleContinue()}
                className="inline-flex items-center justify-center gap-gutter-xs rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-xl min-h-[48px] font-label text-label-lg"
              >
                <span>{step === 3 ? 'Save & Continue' : 'Continue'}</span>
                <span className="material-symbols-outlined text-title-md">arrow_forward</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
