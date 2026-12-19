import React, { useEffect, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { SocialyxLogo } from '../../components/layout/BrandMark';
import { AuthBrandPanel } from './AuthBrandPanel';

export function ForgotPasswordPage() {
  const { navigate, sendPasswordReset } = useAppState();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const triggerReset = async () => {
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    try {
      await sendPasswordReset(email.trim());
      setSent(true);
      setCooldown(30);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset instructions.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void triggerReset();
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[54fr_46fr] bg-surface-card">
      <AuthBrandPanel
        headline="Recover Your Workspace Access."
        subtitle="We keep your brand guidelines, content calendar, and connected social channels protected."
      />
      <main className="flex flex-col justify-between px-gutter-lg py-gutter-lg lg:px-gutter-xl">
        <div className="flex lg:hidden items-center justify-between pb-gutter-lg">
          <button type="button" onClick={() => navigate('/')}>
            <SocialyxLogo size={30} />
          </button>
          <button type="button" onClick={() => navigate('/login')} className="font-label text-label-md text-primary">
            Sign In
          </button>
        </div>

        {sent ? (
          <div className="w-full max-w-[420px] mx-auto my-auto bg-surface-card border border-outline rounded-lg shadow-sm p-gutter-xl flex flex-col items-center text-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md">mark_email_read</span>
            </div>
            <h2 className="font-headline text-headline-lg text-deep-navy">Check your inbox</h2>
            <p className="font-body text-body-md text-on-surface-secondary">
              If an account matches that email address, you’ll receive instructions to reset your password.
            </p>
            <div className="w-full rounded border border-outline bg-surface px-gutter-md py-gutter-sm font-label text-label-md text-deep-navy break-all">
              {email}
            </div>
            <button
              type="button"
              disabled={cooldown > 0 || loading}
              onClick={() => void triggerReset()}
              className="w-full rounded bg-primary hover:bg-primary-hover text-on-primary min-h-[48px] font-label text-label-lg disabled:opacity-60"
            >
              {cooldown > 0 ? `Resend Email (${cooldown}s)` : 'Resend Email'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full rounded border border-outline bg-surface-card hover:bg-surface text-primary min-h-[48px] font-label text-label-lg inline-flex items-center justify-center gap-1"
            >
              <span className="material-symbols-outlined text-title-md">arrow_back</span>
              <span>Back to Sign In</span>
            </button>
          </div>
        ) : (
          <div className="w-full max-w-[420px] mx-auto my-auto flex flex-col gap-gutter-lg py-gutter-lg">
            <div className="flex flex-col gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md">key</span>
              </div>
              <div>
                <h2 className="font-headline text-headline-lg text-deep-navy">Forgot your password?</h2>
                <p className="font-body text-body-md text-on-surface-secondary mt-1">
                  Enter your account email address and we’ll send instructions to reset your password.
                </p>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded border border-error bg-error-soft px-gutter-md py-gutter-sm flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-error shrink-0">error</span>
                <p className="font-body text-body-sm text-on-surface">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="fp-email" className="font-label text-label-md text-deep-navy">Email Address</label>
                <input
                  id="fp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email address"
                  className="w-full rounded border border-outline px-gutter-md min-h-[48px] text-body-md focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded bg-primary hover:bg-primary-hover text-on-primary min-h-[48px] font-label text-label-lg disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center justify-center gap-1 text-primary hover:underline font-label text-label-md"
            >
              <span className="material-symbols-outlined text-title-md">arrow_back</span>
              <span>Back to Sign In</span>
            </button>
          </div>
        )}
        <div className="text-center font-body text-label-sm text-on-surface-muted">
          Secure Account Recovery · SOCIALYX
        </div>
      </main>
    </div>
  );
}
