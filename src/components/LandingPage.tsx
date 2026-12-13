import React, { useMemo, useState } from 'react';
import { addNewsletterSubscriber } from '../lib/storage';
import {
  FEATURED_COMPANIES,
  HERO_IMAGE_URL,
  HOW_IT_WORKS_STEPS,
  JOB_CATEGORIES,
  PLATFORM_STATS,
  SUCCESS_STORIES,
  WHY_CHOOSE_FEATURES,
} from '../data/catalog';
import { useAuth } from '../context/AuthContext';
import type { AppRoute, JobCategory, JobListing, JobType } from '../types/career';
import { BrandMark } from './BrandMark';
import { ResilientImage } from './ResilientImage';

interface LandingPageProps {
  jobs: JobListing[];
  savedJobIds: Set<string>;
  appliedJobIds: Set<string>;
  onNavigate: (route: AppRoute, options?: { role?: 'seeker' | 'recruiter' }) => void;
  onToggleSaveJob: (job: JobListing) => Promise<void>;
  onOpenApplyModal: (job: JobListing) => void;
}

export function LandingPage({
  jobs,
  savedJobIds,
  appliedJobIds,
  onNavigate,
  onToggleSaveJob,
  onOpenApplyModal,
}: LandingPageProps) {
  const { currentUser, profile, signOutUser } = useAuth();

  const [keyword, setKeyword] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<JobCategory | ''>('');
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  // Inline legal info modal for footer links
  const [legalNotice, setLegalNotice] = useState<'privacy' | 'terms' | null>(null);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (job.status === 'closed') return false;
      const kw = keyword.trim().toLowerCase();
      if (kw) {
        const matchKeyword =
          job.title.toLowerCase().includes(kw) ||
          job.company.toLowerCase().includes(kw) ||
          job.description.toLowerCase().includes(kw) ||
          job.category.toLowerCase().includes(kw);
        if (!matchKeyword) return false;
      }
      const loc = locationFilter.trim().toLowerCase();
      if (loc && !job.location.toLowerCase().includes(loc)) {
        return false;
      }
      if (jobTypeFilter) {
        const normalizedType = job.jobType.toLowerCase();
        const normalizedLoc = job.location.toLowerCase();
        if (jobTypeFilter === 'remote') {
          if (normalizedType !== 'remote' && !normalizedLoc.includes('remote')) return false;
        } else if (normalizedType !== jobTypeFilter) {
          return false;
        }
      }
      if (categoryFilter && job.category !== categoryFilter) {
        return false;
      }
      if (companyFilter && job.company !== companyFilter) {
        return false;
      }
      return true;
    });
  }, [jobs, keyword, locationFilter, jobTypeFilter, categoryFilter, companyFilter]);

  const hasActiveFilters = Boolean(
    keyword.trim() ||
      locationFilter.trim() ||
      jobTypeFilter ||
      categoryFilter ||
      companyFilter,
  );

  const scrollToJobs = () => {
    const el = document.getElementById('latest-jobs');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToJobs();
  };

  const handleCategoryClick = (category: JobCategory) => {
    setCompanyFilter('');
    setCategoryFilter((prev) => (prev === category ? '' : category));
    scrollToJobs();
  };

  const handleCompanyClick = (companyName: string) => {
    setCategoryFilter('');
    setCompanyFilter((prev) => (prev === companyName ? '' : companyName));
    scrollToJobs();
  };

  const clearAllFilters = () => {
    setKeyword('');
    setLocationFilter('');
    setJobTypeFilter('');
    setCategoryFilter('');
    setCompanyFilter('');
  };

  const handleBookmarkClick = async (job: JobListing) => {
    if (!currentUser) {
      onNavigate('login');
      return;
    }
    setSavingId(job.id);
    try {
      await onToggleSaveJob(job);
    } finally {
      setSavingId(null);
    }
  };

  const handleApplyClick = (job: JobListing) => {
    if (!currentUser) {
      onNavigate('login');
      return;
    }
    onOpenApplyModal(job);
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newsletterEmail.trim().toLowerCase();
    const validEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleaned);
    if (!validEmail) {
      setNewsletterStatus('error');
      setNewsletterMessage('Please enter a valid email address.');
      return;
    }

    setNewsletterStatus('submitting');
    setNewsletterMessage('');
    try {
      addNewsletterSubscriber(cleaned);
      setNewsletterStatus('success');
      setNewsletterMessage('Subscribed. Watch your inbox this Tuesday morning.');
      setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
      setNewsletterMessage('Unable to subscribe right now. Please try again.');
    }
  };

  const getBadgeStyle = (job: JobListing) => {
    if (job.status === 'closing-soon' || job.badgeTone === 'warning') {
      return {
        wrapper: 'bg-warning-container text-on-warning-container',
        label: job.badgeLabel || 'Closing Soon',
      };
    }
    if (job.jobType === 'Internship' || job.badgeTone === 'primary') {
      return {
        wrapper: 'bg-primary-container text-on-primary-container',
        label: job.badgeLabel || 'Internship',
      };
    }
    return {
      wrapper: 'bg-secondary-container text-on-secondary-container',
      label: job.badgeLabel || (job.jobType as JobType),
    };
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-lg">
          <BrandMark onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-gutter-lg">
            <a
              href="#top"
              className="font-label text-label-lg text-primary whitespace-nowrap shrink-0"
            >
              Home
            </a>
            <a
              href="#latest-jobs"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Find Jobs
            </a>
            <a
              href="#featured-companies"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Companies
            </a>
            <a
              href="#how-it-works"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Career Resources
            </a>
            <a
              href="#why-careerconnect"
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              About Us
            </a>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center justify-center gap-gutter-xs bg-primary hover:bg-primary-hover text-on-primary px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    dashboard
                  </span>
                  <span>{profile?.role === 'recruiter' ? 'Recruiter Portal' : 'My Dashboard'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="hidden sm:inline-flex items-center justify-center bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="inline-flex items-center justify-center bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('signup', { role: 'seeker' })}
                  className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden border-t border-outline bg-surface px-gutter-md py-gutter-md flex flex-col gap-gutter-sm"
          >
            <a
              href="#top"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-primary py-1"
            >
              Home
            </a>
            <a
              href="#latest-jobs"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant py-1"
            >
              Find Jobs
            </a>
            <a
              href="#featured-companies"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant py-1"
            >
              Companies
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant py-1"
            >
              Career Resources
            </a>
            <a
              href="#why-careerconnect"
              onClick={() => setMobileMenuOpen(false)}
              className="font-label text-label-lg text-on-surface-variant py-1"
            >
              About Us
            </a>
            {currentUser && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signOutUser();
                }}
                className="text-left font-label text-label-lg text-error py-1 cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </nav>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="bg-surface border-b border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section-sm md:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-md">
                <h1 className="font-display text-display-lg-mobile md:text-display-lg text-secondary text-balance">
                  Build Your Future. Find Your Opportunity.
                </h1>
                <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                  CareerConnect brings college students, fresh graduates, and experienced job
                  seekers together with verified companies and hiring teams—making every application
                  transparent from first click to offer.
                </p>
              </div>

              {/* Job Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="bg-background border border-outline rounded-md p-gutter-sm shadow-sm grid grid-cols-1 md:grid-cols-12 gap-gutter-sm items-center"
              >
                <div className="md:col-span-4 relative flex items-center">
                  <span
                    className="material-symbols-outlined text-title-md text-on-surface-variant absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    aria-label="Job title or keyword"
                    placeholder="Job title or keyword"
                    className="w-full rounded border-0 bg-surface pl-10 pr-gutter-sm py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3 relative flex items-center">
                  <span
                    className="material-symbols-outlined text-title-md text-on-surface-variant absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    location_on
                  </span>
                  <input
                    type="text"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    aria-label="Location"
                    placeholder="Location"
                    className="w-full rounded border-0 bg-surface pl-10 pr-gutter-sm py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3 relative flex items-center">
                  <span
                    className="material-symbols-outlined text-title-md text-on-surface-variant absolute left-3 pointer-events-none"
                    aria-hidden="true"
                  >
                    work_outline
                  </span>
                  <select
                    aria-label="Job type"
                    value={jobTypeFilter}
                    onChange={(e) => setJobTypeFilter(e.target.value)}
                    className="w-full rounded border-0 bg-surface pl-10 pr-gutter-lg py-gutter-sm font-body text-body-md text-on-surface focus:ring-2 focus:ring-primary focus:outline-none"
                  >
                    <option value="">All Job Types</option>
                    <option value="full-time">Full-Time</option>
                    <option value="internship">Internship</option>
                    <option value="part-time">Part-Time</option>
                    <option value="remote">Remote</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-xs bg-primary hover:bg-primary-hover text-on-primary px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary whitespace-nowrap cursor-pointer"
                  >
                    Search Jobs
                  </button>
                </div>
              </form>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-gutter-md">
                <a
                  href="#latest-jobs"
                  className="inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 whitespace-nowrap"
                >
                  Explore Jobs
                </a>
                <button
                  type="button"
                  onClick={() => {
                    if (currentUser) {
                      onNavigate('dashboard');
                    } else {
                      onNavigate('signup', { role: 'recruiter' });
                    }
                  }}
                  className="inline-flex items-center justify-center gap-gutter-sm bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-lg py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                >
                  Post a Job
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg overflow-hidden border border-outline bg-background p-gutter-sm shadow-sm">
                <ResilientImage
                  src={HERO_IMAGE_URL}
                  alt="College graduates and recruiters connecting on CareerConnect"
                  className="w-full h-auto object-cover rounded-md aspect-[4/3]"
                  fallbackIcon="groups"
                  fallbackLabel="CareerConnect Campus & Hiring Network"
                  fallbackClassName="w-full aspect-[4/3] rounded-md"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Platform Statistics */}
        <section aria-label="Platform statistics" className="bg-secondary text-on-secondary">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-gutter-xl grid grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {PLATFORM_STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-secondary tabular-nums">
                  {stat.value}
                </span>
                <span className="font-body text-body-md text-primary-container">{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Popular Job Categories */}
        <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section-sm md:py-section-lg">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
                Popular Job Categories
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Browse open roles and structured internships across high-demand fields.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                clearAllFilters();
                scrollToJobs();
              }}
              className="font-label text-label-lg text-primary hover:underline inline-flex items-center gap-gutter-xs whitespace-nowrap cursor-pointer"
            >
              <span>View all categories</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {JOB_CATEGORIES.map((category) => {
              const isSelected = categoryFilter === category.name;
              return (
                <button
                  key={category.name}
                  type="button"
                  onClick={() => handleCategoryClick(category.name)}
                  className={`h-full text-left bg-surface border rounded-md p-gutter-lg shadow-sm hover:shadow-md transition-all duration-card-hover ease-card-hover flex items-center gap-gutter-md cursor-pointer ${
                    isSelected
                      ? 'border-primary ring-2 ring-primary/15'
                      : 'border-outline hover:border-primary'
                  }`}
                >
                  <div className="w-12 h-12 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                      {category.icon}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-title text-title-md text-on-surface">{category.name}</h3>
                    <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                      {category.countLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured Companies */}
        <section id="featured-companies" className="bg-surface border-y border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section-sm md:py-section-lg">
            <div className="flex flex-col gap-gutter-xs mb-gutter-xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
                Featured Companies
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Verified employers actively recruiting students and early-career talent.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {FEATURED_COMPANIES.map((company) => {
                const isSelected = companyFilter === company.name;
                return (
                  <article
                    key={company.name}
                    className={`h-full bg-background border rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change ${
                      isSelected ? 'border-primary ring-2 ring-primary/15' : 'border-outline'
                    }`}
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <div
                          className={`w-11 h-11 rounded flex items-center justify-center font-headline text-title-md ${
                            company.avatarColor === 'secondary'
                              ? 'bg-secondary text-on-secondary'
                              : 'bg-primary text-on-primary'
                          }`}
                        >
                          {company.initials}
                        </div>
                        <span
                          role="status"
                          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container"
                        >
                          <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                            verified
                          </span>
                          <span className="font-label text-label-md">Verified</span>
                        </span>
                      </div>
                      <div>
                        <h3 className="font-title text-title-md text-on-surface">{company.name}</h3>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {company.subtitle}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCompanyClick(company.name)}
                      className="text-left font-label text-label-lg text-primary hover:underline tabular-nums cursor-pointer"
                    >
                      {company.openRolesLabel}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Latest Job Opportunities */}
        <section
          id="latest-jobs"
          className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section-sm md:py-section-lg"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
                Latest Job Opportunities
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Freshly posted internships and graduate roles from verified recruitment teams.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-gutter-xs bg-surface border border-outline-variant hover:bg-surface-container-low text-on-surface px-gutter-md py-gutter-xs rounded font-label text-label-md cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                  <span>Clear filters ({filteredJobs.length})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate(currentUser ? 'dashboard' : 'login')}
                className="font-label text-label-lg text-primary hover:underline inline-flex items-center gap-gutter-xs whitespace-nowrap cursor-pointer"
              >
                <span>Browse all 12,480 jobs</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>

          {filteredJobs.length === 0 ? (
            <div className="bg-surface border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  search_off
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-on-surface">
                  No matching roles found
                </h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  Try adjusting your keyword, location, or category filter to see more openings.
                </p>
              </div>
              <button
                type="button"
                onClick={clearAllFilters}
                className="bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change cursor-pointer"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {filteredJobs.map((job) => {
                const badge = getBadgeStyle(job);
                const isSaved = savedJobIds.has(job.id);
                const isApplied = appliedJobIds.has(job.id);

                return (
                  <article
                    key={job.id}
                    className="h-full bg-surface border border-outline rounded-md p-gutter-lg shadow-sm hover:shadow-md hover:border-outline-variant transition-all duration-card-hover ease-card-hover flex flex-col justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <div>
                          <h3 className="font-title text-title-md text-on-surface text-balance">
                            {job.title}
                          </h3>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {job.company} · {job.location}
                          </p>
                        </div>
                        <span
                          role="status"
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full shrink-0 ${badge.wrapper}`}
                        >
                          <span className="font-label text-label-md whitespace-nowrap">
                            {badge.label}
                          </span>
                        </span>
                      </header>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {job.description}
                      </p>
                    </div>
                    <footer className="flex items-center justify-between pt-gutter-md border-t border-outline gap-gutter-sm">
                      <span className="font-mono text-mono-md text-on-surface tabular-nums">
                        {job.compensation}
                      </span>
                      <div className="flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          disabled={savingId === job.id}
                          onClick={() => void handleBookmarkClick(job)}
                          aria-label={isSaved ? `Remove ${job.title} from saved` : `Save ${job.title}`}
                          aria-pressed={isSaved}
                          className={`inline-flex items-center justify-center w-9 h-9 rounded border transition-colors duration-state-change cursor-pointer ${
                            isSaved
                              ? 'bg-primary-container text-primary border-primary/30'
                              : 'bg-surface hover:bg-surface-container-low text-on-surface-variant hover:text-primary border-outline'
                          }`}
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {isSaved ? 'bookmark' : 'bookmark_border'}
                          </span>
                        </button>
                        {isApplied ? (
                          <button
                            type="button"
                            onClick={() => onNavigate('dashboard')}
                            className="inline-flex items-center justify-center gap-gutter-xs bg-success-container text-on-success-container px-gutter-md py-gutter-xs rounded font-label text-label-lg whitespace-nowrap cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              check_circle
                            </span>
                            <span>Applied</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApplyClick(job)}
                            className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary px-gutter-md py-gutter-xs rounded font-label text-label-lg transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                          >
                            Apply Now
                          </button>
                        )}
                      </div>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Why Choose CareerConnect */}
        <section id="why-careerconnect" className="bg-surface border-y border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section-sm md:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-5 flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary text-balance">
                Why Choose CareerConnect?
              </h2>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                Built from the ground up for students, fresh graduates, and modern recruitment
                teams—removing black-hole applications and unverified listings.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
              {WHY_CHOOSE_FEATURES.map((feature) => (
                <div
                  key={feature.title}
                  className="bg-background border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <div className="w-10 h-10 rounded bg-primary-container text-on-primary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                      {feature.icon}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">{feature.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section-sm md:py-section-lg"
        >
          <div className="flex flex-col gap-gutter-xs mb-gutter-xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
              How It Works
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Go from campus profile to confirmed interview in three clear steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.title}
                className="h-full bg-surface border border-outline rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
              >
                <div className="w-11 h-11 rounded-full bg-primary text-on-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                    {step.icon}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-on-surface">{step.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Student Success Stories */}
        <section className="bg-surface border-y border-outline">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section-sm md:py-section-lg">
            <div className="flex flex-col gap-gutter-xs mb-gutter-xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
                Student Success Stories
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Real graduates who launched their careers through CareerConnect.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {SUCCESS_STORIES.map((story) => (
                <article
                  key={story.name}
                  className="h-full bg-background border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-lg"
                >
                  <p className="font-body text-body-md text-on-surface text-pretty">
                    {story.quote}
                  </p>
                  <div className="flex items-center gap-gutter-md pt-gutter-md border-t border-outline">
                    <ResilientImage
                      src={story.avatarUrl}
                      alt={story.name}
                      className="w-12 h-12 rounded-full object-cover shrink-0"
                      fallbackIcon="person"
                      fallbackClassName="w-12 h-12 rounded-full shrink-0"
                    />
                    <div>
                      <h3 className="font-title text-title-md text-on-surface">{story.name}</h3>
                      <p className="font-body text-body-sm text-on-surface-variant">{story.role}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter Subscription */}
        <section className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section-sm md:py-section-lg">
          <div className="bg-secondary text-on-secondary rounded-lg p-gutter-xl md:p-section-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-on-secondary">
                Get Weekly Curated Internships &amp; Career Guides
              </h2>
              <p className="font-body text-body-md text-primary-container">
                Join 45,000+ students receiving new verified openings every Tuesday morning.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-gutter-xs">
              <form
                onSubmit={(e) => void handleNewsletterSubmit(e)}
                className="flex flex-col sm:flex-row gap-gutter-sm"
              >
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  aria-label="Email address for newsletter"
                  placeholder="you@university.edu"
                  className="flex-1 rounded border-0 bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:ring-2 focus:ring-primary focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={newsletterStatus === 'submitting'}
                  className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change shrink-0 whitespace-nowrap cursor-pointer"
                >
                  {newsletterStatus === 'submitting' ? 'Subscribing...' : 'Subscribe'}
                </button>
              </form>
              {newsletterMessage && (
                <p
                  role="status"
                  className={`font-body text-body-sm ${
                    newsletterStatus === 'error' ? 'text-warning-container' : 'text-primary-container'
                  }`}
                >
                  {newsletterMessage}
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Professional Footer */}
      <footer className="bg-surface border-t border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl py-section-sm grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
          <div className="md:col-span-4 flex flex-col gap-gutter-md">
            <BrandMark size="sm" />
            <p className="font-body text-body-sm text-on-surface-variant max-w-xs">
              Smart job and internship portal connecting ambitious students, graduates, and verified
              hiring teams.
            </p>
            <div className="flex items-center gap-gutter-md text-on-surface-variant">
              <a
                href="#top"
                aria-label="CareerConnect on LinkedIn"
                className="hover:text-primary transition-colors duration-state-change"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href="#top"
                aria-label="CareerConnect on X"
                className="hover:text-primary transition-colors duration-state-change"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="#top"
                aria-label="CareerConnect on GitHub"
                className="hover:text-primary transition-colors duration-state-change"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-on-surface">Job Seekers</h3>
            <a
              href="#latest-jobs"
              className="font-body text-body-sm text-on-surface-variant hover:text-primary"
            >
              Browse Jobs
            </a>
            <button
              type="button"
              onClick={() => {
                setJobTypeFilter('internship');
                scrollToJobs();
              }}
              className="text-left font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Internships
            </button>
            <a
              href="#how-it-works"
              className="font-body text-body-sm text-on-surface-variant hover:text-primary"
            >
              Career Resources
            </a>
          </div>

          <div className="md:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-on-surface">Recruiters</h3>
            <button
              type="button"
              onClick={() =>
                onNavigate(currentUser ? 'dashboard' : 'signup', { role: 'recruiter' })
              }
              className="text-left font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Post a Job Opening
            </button>
            <a
              href="#featured-companies"
              className="font-body text-body-sm text-on-surface-variant hover:text-primary"
            >
              Company Verification
            </a>
            <button
              type="button"
              onClick={() => onNavigate(currentUser ? 'dashboard' : 'login')}
              className="text-left font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Recruiter Portal
            </button>
          </div>

          <div className="md:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-lg text-on-surface">Company</h3>
            <a
              href="#why-careerconnect"
              className="font-body text-body-sm text-on-surface-variant hover:text-primary"
            >
              About CareerConnect
            </a>
            <button
              type="button"
              onClick={() => setLegalNotice('privacy')}
              className="text-left font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalNotice('terms')}
              className="text-left font-body text-body-sm text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Terms of Service
            </button>
          </div>
        </div>
        <div className="border-t border-outline py-gutter-md">
          <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-on-surface-variant">
              © 2026 CareerConnect Inc. All rights reserved.
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Connecting campus talent with verified employers.
            </p>
          </div>
        </div>
      </footer>

      {/* Legal Policy Dialog */}
      {legalNotice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-dialog-title"
          className="fixed inset-0 z-50 bg-secondary/40 flex items-center justify-center p-gutter-md"
        >
          <div className="bg-surface border border-outline rounded-lg max-w-md w-full p-gutter-xl shadow-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 id="legal-dialog-title" className="font-headline text-headline-sm text-secondary">
                {legalNotice === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalNotice(null)}
                aria-label="Close dialog"
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-headline-sm">close</span>
              </button>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              {legalNotice === 'privacy'
                ? 'CareerConnect stores your profile, saved jobs, and application updates securely in your private account. Your contact details are only shared with verified hiring teams when you submit an application.'
                : 'All job and internship listings on CareerConnect must represent genuine roles with transparent compensation and verified employer details. Applicants agree to provide accurate academic and professional records.'}
            </p>
            <button
              type="button"
              onClick={() => setLegalNotice(null)}
              className="self-end bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-xs rounded font-label text-label-lg cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
