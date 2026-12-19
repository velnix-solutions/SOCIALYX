import React, { useEffect, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { SocialyxLogo } from '../../components/layout/BrandMark';
import { AuthBrandPanel } from './AuthBrandPanel';

function formatSignUpError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/operation-not-allowed':
      return 'Email/password registration is not enabled on this project yet. Use Google Sign-Up below or enable Email/Password in Firebase Authentication.';
    case 'auth/weak-password':
      return 'Choose a stronger password with at least 8 characters.';
    default:
      return err instanceof Error ? err.message : 'Registration failed. Please try again.';
  }
}

export function SignUpPage() {
  const {
    navigate,
    authReady,
    authzReady,
    isAuthenticated,
    signInWithGoogle,
    signUpWithEmail,
    resendVerificationEmail,
  } = useAppState();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [terms, setTerms] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (authReady && authzReady && isAuthenticated) {
      navigate('/onboarding');
    }
  }, [authReady, authzReady, isAuthenticated, navigate]);

  const strength =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate('/onboarding');
    } catch (err) {
      setError(formatSignUpError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!email.includes('@')) {
      setError('Enter a valid work email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!terms) {
      setError('Accept the Terms of Service to continue.');
      return;
    }
    setLoading(true);
    try {
      await signUpWithEmail(email.trim(), password, fullName.trim());
      setSubmitted(true);
    } catch (err) {
      setError(formatSignUpError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[54fr_46fr] bg-surface-card">
      <AuthBrandPanel
        headline="Build Smarter Social Content Together."
        subtitle="Create your verified account to accept workspace invitations or set up your own Brand Hub."
      />
      <main className="flex flex-col justify-between px-gutter-lg py-gutter-lg lg:px-gutter-xl">
        <div className="flex lg:hidden items-center justify-between pb-gutter-md">
          <button type="button" onClick={() => navigate('/')}>
            <SocialyxLogo size={30} />
          </button>
          <button type="button" onClick={() => navigate('/login')} className="font-label text-label-md text-primary">
            Sign In
          </button>
        </div>

        {submitted ? (
          <div className="w-full max-w-[440px] mx-auto my-auto bg-surface-card border border-outline rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md">mark_email_read</span>
            </div>
            <h2 className="font-headline text-headline-lg text-deep-navy">Verify your email address</h2>
            <p className="font-body text-body-md text-on-surface-secondary">
              We sent a verification link to <strong>{email}</strong>. Verify your email before signing in to accept workspace invitations or create a workspace.
            </p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full rounded bg-primary hover:bg-primary-hover text-on-primary min-h-[48px] font-label text-label-lg"
            >
              Go to Sign In
            </button>
            <button
              type="button"
              onClick={() => void resendVerificationEmail()}
              className="w-full rounded border border-outline bg-surface-card hover:bg-surface text-deep-navy min-h-[44px] font-label text-label-md"
            >
              Resend Verification Email
            </button>
          </div>
        ) : (
          <div className="w-full max-w-[440px] mx-auto my-auto flex flex-col gap-gutter-md py-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-lg text-deep-navy">Create your account</h2>
              <p className="font-body text-body-md text-on-surface-secondary">
                Get started with smarter social media management.
              </p>
            </div>

            {error && (
              <div role="alert" className="rounded border border-error bg-error-soft px-gutter-md py-gutter-sm flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-error shrink-0">error</span>
                <p className="font-body text-body-sm text-on-surface">{error}</p>
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={() => void handleGoogle()}
              className="w-full inline-flex items-center justify-center gap-gutter-sm rounded border border-outline bg-surface-card hover:bg-surface-secondary text-deep-navy px-gutter-md min-h-[48px] font-label text-label-lg disabled:opacity-60"
            >
              <span>{loading ? 'Connecting...' : 'Continue with Google'}</span>
            </button>

            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="su-name" className="font-label text-label-md text-deep-navy">Full Name</label>
                <input
                  id="su-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded border border-outline px-gutter-md min-h-[46px] text-body-md focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="su-email" className="font-label text-label-md text-deep-navy">Work Email</label>
                <input
                  id="su-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded border border-outline px-gutter-md min-h-[46px] text-body-md focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <label htmlFor="su-pass" className="font-label text-label-md text-deep-navy">Password</label>
                <input
                  id="su-pass"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded border border-outline px-gutter-md min-h-[46px] text-body-md focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                />
                <div className="grid grid-cols-4 gap-1 mt-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-1.5 rounded-full ${
                        strength >= lvl
                          ? strength >= 3
                            ? 'bg-success'
                            : strength === 2
                            ? 'bg-warning'
                            : 'bg-error'
                          : 'bg-surface-secondary'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <label className="flex items-start gap-2 text-body-sm text-on-surface-secondary cursor-pointer">
                <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-1 rounded border-outline text-primary" />
                <span>
                  I agree to the{' '}
                  <button type="button" onClick={() => navigate('/terms')} className="text-primary hover:underline">
                    Terms of Service
                  </button>{' '}
                  and{' '}
                  <button type="button" onClick={() => navigate('/privacy')} className="text-primary hover:underline">
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded bg-primary hover:bg-primary-hover text-on-primary min-h-[48px] font-label text-label-lg disabled:opacity-60"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="text-center font-body text-body-sm text-on-surface-secondary">
              Already have an account?{' '}
              <button type="button" onClick={() => navigate('/login')} className="font-label text-label-md text-primary hover:underline">
                Sign In
              </button>
            </p>
          </div>
        )}
        <div className="text-center font-body text-label-sm text-on-surface-muted">
          SOCIALYX by Velnix Solutions
        </div>
      </main>
    </div>
  );
}
