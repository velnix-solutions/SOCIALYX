import React, { useEffect, useState } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { SocialyxLogo } from '../../components/layout/BrandMark';
import { AuthBrandPanel } from './AuthBrandPanel';

function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email address or password.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is not enabled on this project yet. Use Google Sign-In below or enable Email/Password in Firebase Authentication.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completion.';
    case 'auth/unauthorized-domain':
      return 'This website domain is not authorized for Firebase Authentication. Add the current domain (for example, localhost) in Firebase Console under Authentication > Settings > Authorized domains.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

function resolveSafeRedirect(rawRedirect?: string): string {
  if (!rawRedirect) return '/dashboard';
  if (!rawRedirect.startsWith('/') || rawRedirect.startsWith('//')) return '/dashboard';
  if (rawRedirect === '/login' || rawRedirect === '/signup') return '/dashboard';
  return rawRedirect;
}

export function SignInPage() {
  const {
    navigate,
    routeParams,
    isAuthenticated,
    authReady,
    authzReady,
    needsEmailVerification,
    sessionExpiredReason,
    clearSessionExpiredReason,
    signInWithGoogle,
    signInWithEmail,
    resendVerificationEmail,
    signOut,
  } = useAppState();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const safeRedirect = resolveSafeRedirect(routeParams.redirect);
  const expiredFlag =
    sessionExpiredReason !== null || routeParams.reason === 'expired';

  useEffect(() => {
    if (authReady && authzReady && isAuthenticated) {
      navigate(safeRedirect);
    }
  }, [authReady, authzReady, isAuthenticated, navigate, safeRedirect]);

  const handleGoogle = async () => {
    setError('');
    setInfoNotice('');
    clearSessionExpiredReason();
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate(safeRedirect);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoNotice('');
    clearSessionExpiredReason();

    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid work email address.');
      return;
    }
    if (password.length < 6) {
      setError('Enter a password of at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await signInWithEmail(email.trim(), password);
      if (!res.verified) {
        setInfoNotice('Your email address is not verified yet. Please verify via the link in your inbox before entering a workspace.');
        return;
      }
      navigate(safeRedirect);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setError('');
    try {
      await resendVerificationEmail();
      setInfoNotice('Verification email resent. After clicking the link, sign in again.');
    } catch (err) {
      setError(formatAuthError(err));
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[54fr_46fr] bg-surface-card">
      <AuthBrandPanel
        headline="Your Social Growth Starts Here."
        subtitle="Sign in to discover trends, create better content, manage your social channels, and understand what drives engagement."
      />
      <main className="flex flex-col justify-between px-gutter-lg py-gutter-lg lg:px-gutter-xl">
        <div className="flex lg:hidden items-center justify-between pb-gutter-md">
          <button type="button" onClick={() => navigate('/')}>
            <SocialyxLogo size={30} />
          </button>
          <button type="button" onClick={() => navigate('/')} className="font-label text-label-md text-on-surface-secondary">
            Home
          </button>
        </div>

        <div className="w-full max-w-[420px] mx-auto my-auto flex flex-col gap-gutter-lg py-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-lg text-deep-navy">Sign in to SOCIALYX</h2>
            <p className="font-body text-body-md text-on-surface-secondary">
              Access your authorized workspace, Brand Hub, and publishing calendar.
            </p>
          </div>

          {expiredFlag && (
            <div
              role="status"
              className="rounded border border-warning/40 bg-warning-soft px-gutter-md py-gutter-sm flex items-start gap-gutter-sm"
            >
              <span className="material-symbols-outlined text-title-md text-warning shrink-0">schedule</span>
              <p className="font-body text-body-sm text-deep-navy">
                {sessionExpiredReason === 'idle'
                  ? 'Your session signed out automatically after inactivity. Please sign in again to continue.'
                  : 'Your session expired. Please authenticate again to access protected resources.'}
              </p>
            </div>
          )}

          {(needsEmailVerification || infoNotice) && (
            <div
              role="status"
              className="rounded border border-soft-blue bg-light-blue px-gutter-md py-gutter-sm flex flex-col gap-2"
            >
              <div className="flex items-start gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-primary shrink-0">mark_email_unread</span>
                <p className="font-body text-body-sm text-deep-navy">
                  {infoNotice || 'Email verification is required before workspace access is granted.'}
                </p>
              </div>
              {needsEmailVerification && (
                <div className="flex items-center gap-2 pl-7">
                  <button
                    type="button"
                    onClick={() => void handleResendVerification()}
                    className="font-label text-label-sm text-primary hover:underline"
                  >
                    Resend Verification Email
                  </button>
                  <span className="text-on-surface-muted">·</span>
                  <button
                    type="button"
                    onClick={() => void signOut('manual')}
                    className="font-label text-label-sm text-on-surface-secondary hover:underline"
                  >
                    Switch Account
                  </button>
                </div>
              )}
            </div>
          )}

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
            className="w-full inline-flex items-center justify-center gap-gutter-sm rounded border border-outline bg-surface-card hover:bg-surface-secondary text-deep-navy px-gutter-md min-h-[48px] font-label text-label-lg transition-colors disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span>{loading ? 'Authenticating...' : 'Continue with Google'}</span>
          </button>

          <div className="flex items-center gap-gutter-sm text-on-surface-muted">
            <div className="h-px flex-1 bg-outline" />
            <span className="font-label text-label-sm">OR SIGN IN WITH EMAIL</span>
            <div className="h-px flex-1 bg-outline" />
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="signin-email" className="font-label text-label-md text-deep-navy">Work Email</label>
              <input
                id="signin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded border border-outline bg-surface-card px-gutter-md min-h-[48px] text-body-md focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <label htmlFor="signin-password" className="font-label text-label-md text-deep-navy">Password</label>
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="signin-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded border border-outline bg-surface-card px-gutter-md pr-10 min-h-[48px] text-body-md focus:border-primary focus:ring-2 focus:ring-soft-blue focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-secondary hover:text-deep-navy"
                >
                  <span className="material-symbols-outlined text-title-md">
                    {showPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-primary hover:bg-primary-hover text-on-primary min-h-[48px] font-label text-label-lg transition-colors disabled:opacity-60"
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center font-body text-body-sm text-on-surface-secondary">
            Don’t have an account?{' '}
            <button type="button" onClick={() => navigate('/signup')} className="font-label text-label-md text-primary hover:underline">
              Create account
            </button>
          </p>
        </div>

        <div className="text-center font-body text-label-sm text-on-surface-muted">
          Protected by workspace-level access controls · Velnix Solutions
        </div>
      </main>
    </div>
  );
}
