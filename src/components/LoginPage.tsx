import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { AppRoute } from '../types/career';
import { BrandMark } from './BrandMark';

interface LoginPageProps {
  onNavigate: (route: AppRoute, options?: { role?: 'seeker' | 'recruiter' }) => void;
  onAuthSuccess: () => void;
}

export function LoginPage({ onNavigate, onAuthSuccess }: LoginPageProps) {
  const { signInWithEmail } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
      onAuthSuccess();
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Invalid email or password. Please check your credentials and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    setErrorMessage(null);
    setInfoMessage(
      'Accounts are stored locally in your browser. If you forgot your password, you can create a new account on the Sign Up page.',
    );
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-on-background">
      {/* Minimal Auth Header */}
      <header className="bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between">
          <BrandMark onClick={() => onNavigate('landing')} />
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="font-label text-label-lg text-on-surface-variant hover:text-on-surface inline-flex items-center gap-gutter-xs transition-colors duration-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Home</span>
          </button>
        </div>
      </header>

      {/* Centered Login Card */}
      <main className="flex-1 flex items-center justify-center px-gutter-md py-section-sm">
        <div className="w-full max-w-md bg-surface border border-outline rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs text-center">
            <h1 className="font-headline text-headline-md text-secondary">Welcome Back</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Sign in to manage applications, interviews, or job listings.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded border border-error/30 bg-error-container text-on-error-container px-gutter-md py-gutter-sm font-body text-body-sm"
            >
              {errorMessage}
            </div>
          )}

          {infoMessage && (
            <div
              role="status"
              className="rounded border border-primary/30 bg-primary-container text-on-primary-container px-gutter-md py-gutter-sm font-body text-body-sm"
            >
              {infoMessage}
            </div>
          )}

          <form onSubmit={(e) => void handleEmailSubmit(e)} className="flex flex-col gap-gutter-md">
            {/* Email Address */}
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-label text-label-lg text-on-surface">Email Address</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-title-md text-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya.nair@university.edu"
                  inputMode="email"
                  autoComplete="email"
                  className="w-full rounded border border-outline-variant bg-surface pl-10 pr-gutter-md py-gutter-sm text-body-md font-body text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </label>

            {/* Password */}
            <div className="flex flex-col gap-gutter-xs w-full">
              <label htmlFor="login-password" className="font-label text-label-lg text-on-surface">
                Password
              </label>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-title-md text-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded border border-outline-variant bg-surface pl-10 pr-10 py-gutter-sm text-body-md font-body text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between gap-gutter-sm">
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-outline-variant text-primary focus:ring-primary"
                />
                <span className="font-body text-body-sm text-on-surface-variant">Remember me</span>
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="font-label text-label-lg text-primary hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            {/* Primary Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
            >
              {submitting ? 'Signing In...' : 'Sign In to CareerConnect'}
            </button>
          </form>

          <p className="font-body text-body-sm text-on-surface-variant text-center">
            New to CareerConnect?{' '}
            <button
              type="button"
              onClick={() => onNavigate('signup', { role: 'seeker' })}
              className="font-label text-label-lg text-primary hover:underline cursor-pointer"
            >
              Create an account
            </button>
          </p>
        </div>
      </main>

      {/* Minimal Auth Footer */}
      <footer className="py-gutter-md text-center">
        <p className="font-body text-body-sm text-on-surface-variant">
          © 2026 CareerConnect Inc. Protected by enterprise-grade security.
        </p>
      </footer>
    </div>
  );
}
