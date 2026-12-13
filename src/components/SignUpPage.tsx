import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { AppRoute, UserRole } from '../types/career';
import { BrandMark } from './BrandMark';

interface SignUpPageProps {
  initialRole?: UserRole;
  onNavigate: (route: AppRoute, options?: { role?: UserRole }) => void;
  onAuthSuccess: () => void;
}

export function SignUpPage({
  initialRole = 'seeker',
  onNavigate,
  onAuthSuccess,
}: SignUpPageProps) {
  const { signUpWithEmail } = useAuth();

  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [policyModal, setPolicyModal] = useState<'terms' | 'privacy' | null>(null);

  const isSeeker = role === 'seeker';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 8 || !/\d/.test(password)) {
      setErrorMessage('Password must be at least 8 characters and include at least one number.');
      return;
    }

    if (!agreedTerms) {
      setErrorMessage('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }

    setSubmitting(true);
    try {
      await signUpWithEmail(fullName, email, password, role);
      onAuthSuccess();
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Unable to complete registration. Please check your details and try again.',
      );
    } finally {
      setSubmitting(false);
    }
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

      {/* Centered Sign Up Card */}
      <main className="flex-1 flex items-center justify-center px-gutter-md py-section-sm">
        <div className="w-full max-w-md bg-surface border border-outline rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs text-center">
            <h1 className="font-headline text-headline-md text-secondary">Create Your Account</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Start discovering internships or hiring verified campus talent.
            </p>
          </div>

          {/* Role Toggle */}
          <div
            role="tablist"
            aria-label="Account role"
            className="grid grid-cols-2 gap-gutter-xs bg-surface-container-low p-gutter-xs rounded-md border border-outline"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isSeeker}
              onClick={() => setRole('seeker')}
              className={`py-gutter-xs px-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change cursor-pointer ${
                isSeeker
                  ? 'bg-surface text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Student / Job Seeker
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isSeeker}
              onClick={() => setRole('recruiter')}
              className={`py-gutter-xs px-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change cursor-pointer ${
                !isSeeker
                  ? 'bg-surface text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Recruiter
            </button>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded border border-error/30 bg-error-container text-on-error-container px-gutter-md py-gutter-sm font-body text-body-sm"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-gutter-md">
            {/* Full Name */}
            <label className="flex flex-col gap-gutter-xs w-full">
              <span className="font-label text-label-lg text-on-surface">Full Name</span>
              <input
                type="text"
                required
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Priya Nair"
                autoComplete="name"
                className="w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm text-body-md font-body text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
              />
            </label>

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
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isSeeker ? 'priya.nair@university.edu' : 'hiring@company.com'}
                  inputMode="email"
                  autoComplete="email"
                  className="w-full rounded border border-outline-variant bg-surface pl-10 pr-gutter-md py-gutter-sm text-body-md font-body text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
                />
              </div>
            </label>

            {/* Password */}
            <div className="flex flex-col gap-gutter-xs w-full">
              <label htmlFor="signup-password" className="font-label text-label-lg text-on-surface">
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
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  aria-describedby="signup-password-hint"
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
              <span id="signup-password-hint" className="font-body text-body-sm text-on-surface-variant">
                Must be at least 8 characters with a number.
              </span>
            </div>

            {/* Terms */}
            <label className="inline-flex items-start gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                required
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="mt-0.5 rounded border-outline-variant text-primary focus:ring-primary"
              />
              <span className="font-body text-body-sm text-on-surface-variant">
                I agree to the{' '}
                <button
                  type="button"
                  onClick={() => setPolicyModal('terms')}
                  className="text-primary hover:underline cursor-pointer"
                >
                  Terms of Service
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => setPolicyModal('privacy')}
                  className="text-primary hover:underline cursor-pointer"
                >
                  Privacy Policy
                </button>
                .
              </span>
            </label>

            {/* Primary Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 cursor-pointer"
            >
              {submitting
                ? 'Creating Account...'
                : isSeeker
                  ? 'Create Student Account'
                  : 'Create Recruiter Account'}
            </button>
          </form>

          <p className="font-body text-body-sm text-on-surface-variant text-center">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className="font-label text-label-lg text-primary hover:underline cursor-pointer"
            >
              Sign In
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

      {policyModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-secondary/40 flex items-center justify-center p-gutter-md"
        >
          <div className="bg-surface border border-outline rounded-lg max-w-md w-full p-gutter-xl shadow-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm text-secondary">
              {policyModal === 'terms' ? 'Terms of Service' : 'Privacy Policy'}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {policyModal === 'terms'
                ? 'CareerConnect connects verified hiring teams with students and graduates. Recruiters must post accurate roles and compensation details.'
                : 'Your account profile, saved roles, and application statuses are stored privately and shared only with employers you apply to.'}
            </p>
            <button
              type="button"
              onClick={() => setPolicyModal(null)}
              className="self-end bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-xs rounded font-label text-label-lg cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
