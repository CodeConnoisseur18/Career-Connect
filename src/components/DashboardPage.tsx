import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  createJobListing,
  deleteJobListing,
  updateJobApplicationByRecruiter,
  updateJobListingStatus,
  withdrawJobApplication,
} from '../lib/storage';
import type {
  ApplicationStatus,
  AppRoute,
  JobApplication,
  JobCategory,
  JobListing,
  JobStatus,
  JobType,
  SavedJob,
} from '../types/career';
import { BrandMark } from './BrandMark';

interface DashboardPageProps {
  recruiterJobs: JobListing[];
  applications: JobApplication[];
  savedJobs: SavedJob[];
  onNavigate: (route: AppRoute) => void;
  onRefreshData: () => Promise<void>;
  onRemoveSavedJob: (jobId: string) => Promise<void>;
  onOpenApplyForSaved: (saved: SavedJob) => void;
}

const CATEGORIES: JobCategory[] = [
  'Software & IT',
  'Data Science & AI',
  'Product & Design',
  'Finance & Consulting',
  'Marketing & Growth',
  'Engineering & Hardware',
];

const JOB_TYPES: JobType[] = ['Internship', 'Full-Time', 'Part-Time', 'Remote'];

const STATUS_BADGE: Record<
  ApplicationStatus,
  { label: string; classes: string }
> = {
  applied: {
    label: 'Applied',
    classes: 'bg-primary-container text-on-primary-container',
  },
  shortlisted: {
    label: 'Shortlisted',
    classes: 'bg-secondary-container text-on-secondary-container',
  },
  interview: {
    label: 'Interview Scheduled',
    classes: 'bg-success-container text-on-success-container',
  },
  offer: {
    label: 'Offer Extended',
    classes: 'bg-success-container text-on-success-container',
  },
  rejected: {
    label: 'Not Selected',
    classes: 'bg-error-container text-on-error-container',
  },
  withdrawn: {
    label: 'Withdrawn',
    classes: 'bg-surface-container-low text-on-surface-variant',
  },
};

export function DashboardPage({
  recruiterJobs,
  applications,
  savedJobs,
  onNavigate,
  onRefreshData,
  onRemoveSavedJob,
  onOpenApplyForSaved,
}: DashboardPageProps) {
  const {
    authReady,
    currentUser,
    profile,
    profileLoading,
    saveUserProfile,
    signOutUser,
  } = useAuth();
  const isRecruiter = profile?.role === 'recruiter';

  const [seekerTab, setSeekerTab] = useState<'applications' | 'saved' | 'profile'>(
    'applications',
  );
  const [recruiterTab, setRecruiterTab] = useState<'listings' | 'pipeline' | 'post'>(
    'listings',
  );

  // Seeker profile form state
  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [headline, setHeadline] = useState(profile?.headline || '');
  const [organization, setOrganization] = useState(profile?.organization || '');
  const [skillsText, setSkillsText] = useState((profile?.skills || []).join(', '));
  const [resumeSummary, setResumeSummary] = useState(profile?.resumeSummary || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);

  // Recruiter new job form state
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState(profile?.organization || '');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<JobCategory>('Software & IT');
  const [jobType, setJobType] = useState<JobType>('Internship');
  const [compensation, setCompensation] = useState('');
  const [description, setDescription] = useState('');
  const [jobStatus, setJobStatus] = useState<'open' | 'closing-soon'>('open');
  const [postingJob, setPostingJob] = useState(false);
  const [postMessage, setPostMessage] = useState<string | null>(null);

  // Pipeline edits
  const [pipelineEdits, setPipelineEdits] = useState<
    Record<string, { status: ApplicationStatus; interviewSlot: string; recruiterNotes: string }>
  >({});
  const [savingAppId, setSavingAppId] = useState<string | null>(null);
  const [seedingSamples, setSeedingSamples] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.fullName || '');
    setHeadline(profile.headline || '');
    setOrganization(profile.organization || '');
    setSkillsText((profile.skills || []).join(', '));
    setResumeSummary(profile.resumeSummary || '');
    if (profile.organization) {
      setCompany((prev) => prev || profile.organization || '');
    }
  }, [profile]);

  if (!authReady || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-gutter-md">
        <div className="bg-surface border border-outline rounded-lg p-gutter-xl max-w-sm w-full text-center flex flex-col gap-gutter-sm">
          <p className="font-headline text-headline-sm text-secondary">Loading Workspace...</p>
          <p className="font-body text-body-sm text-on-surface-variant">
            Syncing your CareerConnect profile and applications.
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser || !profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-gutter-md">
        <div className="bg-surface border border-outline rounded-lg p-gutter-xl max-w-md w-full text-center flex flex-col gap-gutter-md">
          <h1 className="font-headline text-headline-md text-secondary">Sign in required</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Sign in to access your CareerConnect workspace.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg cursor-pointer"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage(null);
    try {
      await saveUserProfile({
        fullName,
        headline,
        organization,
        resumeSummary,
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setProfileMessage('Profile saved successfully.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleWithdrawApplication = async (app: JobApplication) => {
    setSavingAppId(app.id);
    try {
      withdrawJobApplication(app.id);
      await onRefreshData();
    } finally {
      setSavingAppId(null);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostingJob(true);
    setPostMessage(null);

    const initials =
      company
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('')
        .slice(0, 4) || 'CC';

    try {
      createJobListing({
        title: jobTitle,
        company,
        companyInitials: initials,
        location,
        category,
        jobType,
        compensation,
        description,
        status: jobStatus,
        recruiterId: currentUser.uid,
      });
      setJobTitle('');
      setLocation('');
      setCompensation('');
      setDescription('');
      setPostMessage('Job opening published to CareerConnect.');
      await onRefreshData();
      setRecruiterTab('listings');
    } finally {
      setPostingJob(false);
    }
  };

  const handlePublishStarterOpenings = async () => {
    setSeedingSamples(true);
    const samples = [
      {
        title: 'Product Engineering Intern',
        company: company.trim() || 'Northstar Cloud',
        companyInitials: 'NC',
        location: 'Remote',
        category: 'Software & IT' as JobCategory,
        jobType: 'Internship' as JobType,
        compensation: '₹2,975 / hr',
        description:
          'Collaborate with product squads building TypeScript, React, and accessible design systems.',
        status: 'open' as const,
      },
      {
        title: 'Junior Data Analyst',
        company: company.trim() || 'Northstar Cloud',
        companyInitials: 'NC',
        location: 'Seattle, WA',
        category: 'Data Science & AI' as JobCategory,
        jobType: 'Full-Time' as JobType,
        compensation: '₹69,70,000 / yr',
        description:
          'Analyze hiring funnel metrics, retention cohorts, and employer conversion trends.',
        status: 'open' as const,
      },
    ];

    try {
      for (const sample of samples) {
        createJobListing({
          ...sample,
          recruiterId: currentUser.uid,
        });
      }
      await onRefreshData();
    } finally {
      setSeedingSamples(false);
    }
  };

  const handleUpdateJobStatus = async (job: JobListing, nextStatus: JobStatus) => {
    updateJobListingStatus(job.id, nextStatus);
    await onRefreshData();
  };

  const handleDeleteJob = async (job: JobListing) => {
    deleteJobListing(job.id);
    await onRefreshData();
  };

  const handleSavePipelineUpdate = async (app: JobApplication) => {
    const edit = pipelineEdits[app.id] || {
      status: app.status,
      interviewSlot: app.interviewSlot,
      recruiterNotes: app.recruiterNotes,
    };
    setSavingAppId(app.id);
    try {
      updateJobApplicationByRecruiter(app.id, {
        status: edit.status,
        interviewSlot: edit.interviewSlot,
        recruiterNotes: edit.recruiterNotes,
      });
      await onRefreshData();
    } finally {
      setSavingAppId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-surface border-b border-outline">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-xl h-16 flex items-center justify-between gap-gutter-lg">
          <BrandMark onClick={() => onNavigate('landing')} />

          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface whitespace-nowrap cursor-pointer"
            >
              Browse Jobs
            </button>
            <button
              type="button"
              onClick={() => {
                void signOutUser().then(() => onNavigate('landing'));
              }}
              className="inline-flex items-center justify-center bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-md py-gutter-xs rounded font-label text-label-lg whitespace-nowrap cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md md:px-gutter-xl py-section-sm flex flex-col gap-gutter-xl">
        {/* Workspace Header */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-body text-body-sm text-on-surface-variant">
              {isRecruiter ? 'Recruiter Workspace' : 'Student & Job Seeker Workspace'} ·{' '}
              {profile.email}
            </p>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-secondary">
              Welcome, {profile.fullName}
            </h1>
          </div>

          {isRecruiter ? (
            <button
              type="button"
              onClick={() => setRecruiterTab('post')}
              className="inline-flex items-center gap-gutter-xs bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg self-start md:self-auto whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Post New Opening</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('landing')}
              className="inline-flex items-center gap-gutter-xs bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg self-start md:self-auto whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                search
              </span>
              <span>Explore Open Roles</span>
            </button>
          )}
        </section>

        {/* KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
          {isRecruiter ? (
            <>
              <div className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-on-surface-variant">
                  Published Openings
                </span>
                <span className="font-headline text-headline-lg text-secondary tabular-nums">
                  {recruiterJobs.length}
                </span>
              </div>
              <div className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-on-surface-variant">
                  Total Applicants
                </span>
                <span className="font-headline text-headline-lg text-secondary tabular-nums">
                  {applications.length}
                </span>
              </div>
              <div className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-on-surface-variant">
                  Shortlisted &amp; Interviews
                </span>
                <span className="font-headline text-headline-lg text-secondary tabular-nums">
                  {
                    applications.filter(
                      (a) => a.status === 'shortlisted' || a.status === 'interview',
                    ).length
                  }
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-on-surface-variant">
                  Submitted Applications
                </span>
                <span className="font-headline text-headline-lg text-secondary tabular-nums">
                  {applications.length}
                </span>
              </div>
              <div className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-on-surface-variant">
                  Shortlisted &amp; Interviews
                </span>
                <span className="font-headline text-headline-lg text-secondary tabular-nums">
                  {
                    applications.filter(
                      (a) => a.status === 'shortlisted' || a.status === 'interview',
                    ).length
                  }
                </span>
              </div>
              <div className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-on-surface-variant">Saved Roles</span>
                <span className="font-headline text-headline-lg text-secondary tabular-nums">
                  {savedJobs.length}
                </span>
              </div>
            </>
          )}
        </section>

        {/* Tabs */}
        {isRecruiter ? (
          <div className="flex flex-col gap-gutter-lg">
            <div
              role="tablist"
              aria-label="Recruiter sections"
              className="inline-flex flex-wrap items-center gap-gutter-xs bg-surface-container-low p-gutter-xs rounded-md border border-outline self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={recruiterTab === 'listings'}
                onClick={() => setRecruiterTab('listings')}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-lg whitespace-nowrap cursor-pointer ${
                  recruiterTab === 'listings'
                    ? 'bg-surface text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Job Listings ({recruiterJobs.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={recruiterTab === 'pipeline'}
                onClick={() => setRecruiterTab('pipeline')}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-lg whitespace-nowrap cursor-pointer ${
                  recruiterTab === 'pipeline'
                    ? 'bg-surface text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Applicant Pipeline ({applications.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={recruiterTab === 'post'}
                onClick={() => setRecruiterTab('post')}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-lg whitespace-nowrap cursor-pointer ${
                  recruiterTab === 'post'
                    ? 'bg-surface text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Post New Job
              </button>
            </div>

            {recruiterTab === 'listings' && (
              <div className="flex flex-col gap-gutter-md">
                {recruiterJobs.length === 0 ? (
                  <div className="bg-surface border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                    <h2 className="font-title text-title-md text-on-surface">
                      No job openings published yet
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant max-w-md">
                      Create your first internship or graduate role, or import two starter openings
                      to preview candidate applications.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => setRecruiterTab('post')}
                        className="bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg cursor-pointer"
                      >
                        Post a Job Opening
                      </button>
                      <button
                        type="button"
                        disabled={seedingSamples}
                        onClick={() => void handlePublishStarterOpenings()}
                        className="bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-lg py-gutter-sm rounded font-label text-label-lg cursor-pointer"
                      >
                        {seedingSamples ? 'Adding...' : 'Add 2 Starter Openings'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                    {recruiterJobs.map((job) => (
                      <article
                        key={job.id}
                        className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
                      >
                        <div className="flex flex-col gap-gutter-xs">
                          <div className="flex items-start justify-between gap-gutter-sm">
                            <div>
                              <h3 className="font-title text-title-md text-on-surface">
                                {job.title}
                              </h3>
                              <p className="font-body text-body-sm text-on-surface-variant">
                                {job.company} · {job.location} · {job.jobType}
                              </p>
                            </div>
                            <span className="font-mono text-mono-md text-on-surface tabular-nums">
                              {job.compensation}
                            </span>
                          </div>
                          <p className="font-body text-body-md text-on-surface-variant">
                            {job.description}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-outline">
                          <select
                            aria-label={`Status for ${job.title}`}
                            value={job.status}
                            onChange={(e) =>
                              void handleUpdateJobStatus(job, e.target.value as JobStatus)
                            }
                            className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-label text-label-md text-on-surface"
                          >
                            <option value="open">Open</option>
                            <option value="closing-soon">Closing Soon</option>
                            <option value="closed">Closed</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => void handleDeleteJob(job)}
                            className="font-label text-label-md text-error hover:underline cursor-pointer"
                          >
                            Delete Listing
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {recruiterTab === 'pipeline' && (
              <div className="flex flex-col gap-gutter-md">
                {applications.length === 0 ? (
                  <div className="bg-surface border border-outline rounded-md p-gutter-xl text-center">
                    <h2 className="font-title text-title-md text-on-surface">No applicants yet</h2>
                    <p className="font-body text-body-md text-on-surface-variant mt-1">
                      Applications submitted to your open listings will appear here for
                      shortlisting and interview scheduling.
                    </p>
                  </div>
                ) : (
                  applications.map((app) => {
                    const isTerminal =
                      app.status === 'offer' ||
                      app.status === 'rejected' ||
                      app.status === 'withdrawn';
                    const draft = pipelineEdits[app.id] || {
                      status: app.status,
                      interviewSlot: app.interviewSlot,
                      recruiterNotes: app.recruiterNotes,
                    };
                    const badge = STATUS_BADGE[app.status];

                    return (
                      <article
                        key={app.id}
                        className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-md"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                          <div>
                            <h3 className="font-title text-title-md text-on-surface">
                              {app.applicantName}
                            </h3>
                            <p className="font-body text-body-sm text-on-surface-variant">
                              {app.applicantEmail} · Applied for {app.jobTitle}
                            </p>
                          </div>
                          <span
                            role="status"
                            className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-md ${badge.classes}`}
                          >
                            {badge.label}
                          </span>
                        </div>

                        {app.resumeSummary && (
                          <p className="font-body text-body-sm text-on-surface bg-background border border-outline rounded p-gutter-sm">
                            {app.resumeSummary}
                          </p>
                        )}
                        {app.coverNote && (
                          <p className="font-body text-body-md text-on-surface-variant">
                            {app.coverNote}
                          </p>
                        )}

                        {!isTerminal && (
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-sm pt-gutter-md border-t border-outline items-end">
                            <label className="md:col-span-3 flex flex-col gap-gutter-xs">
                              <span className="font-label text-label-md text-on-surface">
                                Stage
                              </span>
                              <select
                                value={draft.status}
                                onChange={(e) =>
                                  setPipelineEdits((prev) => ({
                                    ...prev,
                                    [app.id]: {
                                      ...draft,
                                      status: e.target.value as ApplicationStatus,
                                    },
                                  }))
                                }
                                className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm"
                              >
                                <option value="applied">Applied</option>
                                <option value="shortlisted">Shortlisted</option>
                                <option value="interview">Interview Scheduled</option>
                                <option value="offer">Offer Extended</option>
                                <option value="rejected">Not Selected</option>
                              </select>
                            </label>

                            <label className="md:col-span-4 flex flex-col gap-gutter-xs">
                              <span className="font-label text-label-md text-on-surface">
                                Interview Slot
                              </span>
                              <input
                                type="text"
                                maxLength={120}
                                value={draft.interviewSlot}
                                onChange={(e) =>
                                  setPipelineEdits((prev) => ({
                                    ...prev,
                                    [app.id]: { ...draft, interviewSlot: e.target.value },
                                  }))
                                }
                                placeholder="Thu, Dec 17 · 2:00 PM EST"
                                className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm"
                              />
                            </label>

                            <label className="md:col-span-3 flex flex-col gap-gutter-xs">
                              <span className="font-label text-label-md text-on-surface">
                                Recruiter Note
                              </span>
                              <input
                                type="text"
                                maxLength={500}
                                value={draft.recruiterNotes}
                                onChange={(e) =>
                                  setPipelineEdits((prev) => ({
                                    ...prev,
                                    [app.id]: { ...draft, recruiterNotes: e.target.value },
                                  }))
                                }
                                placeholder="Zoom link or feedback"
                                className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-sm"
                              />
                            </label>

                            <div className="md:col-span-2">
                              <button
                                type="button"
                                disabled={savingAppId === app.id}
                                onClick={() => void handleSavePipelineUpdate(app)}
                                className="w-full bg-primary hover:bg-primary-hover text-on-primary px-gutter-md py-gutter-xs rounded font-label text-label-lg cursor-pointer"
                              >
                                {savingAppId === app.id ? 'Saving...' : 'Update'}
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {recruiterTab === 'post' && (
              <form
                onSubmit={(e) => void handleCreateJob(e)}
                className="bg-surface border border-outline rounded-lg p-gutter-xl max-w-2xl flex flex-col gap-gutter-md"
              >
                <h2 className="font-headline text-headline-sm text-secondary">
                  Publish a Verified Role
                </h2>
                {postMessage && (
                  <p
                    role="status"
                    className="rounded bg-success-container text-on-success-container px-gutter-md py-gutter-sm font-body text-body-sm"
                  >
                    {postMessage}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Job Title</span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={140}
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="Backend Engineering Intern"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Company Name</span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Northstar Cloud"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Location</span>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Remote or Austin, TX"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Compensation</span>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={compensation}
                      onChange={(e) => setCompensation(e.target.value)}
                      placeholder="₹3,060 / hr or ₹80,75,000 / yr"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Category</span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as JobCategory)}
                      className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-sm font-body text-body-md"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Job Type</span>
                    <select
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value as JobType)}
                      className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-sm font-body text-body-md"
                    >
                      {JOB_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Listing Status</span>
                    <select
                      value={jobStatus}
                      onChange={(e) => setJobStatus(e.target.value as 'open' | 'closing-soon')}
                      className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-sm font-body text-body-md"
                    >
                      <option value="open">Open</option>
                      <option value="closing-soon">Closing Soon</option>
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Role Summary</span>
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    maxLength={2000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe responsibilities, tech stack, and mentorship details..."
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                  />
                </label>

                <button
                  type="submit"
                  disabled={postingJob}
                  className="self-start bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg cursor-pointer"
                >
                  {postingJob ? 'Publishing...' : 'Publish Job Opening'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-lg">
            <div
              role="tablist"
              aria-label="Student dashboard sections"
              className="inline-flex flex-wrap items-center gap-gutter-xs bg-surface-container-low p-gutter-xs rounded-md border border-outline self-start"
            >
              <button
                type="button"
                role="tab"
                aria-selected={seekerTab === 'applications'}
                onClick={() => setSeekerTab('applications')}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-lg whitespace-nowrap cursor-pointer ${
                  seekerTab === 'applications'
                    ? 'bg-surface text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                My Applications ({applications.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={seekerTab === 'saved'}
                onClick={() => setSeekerTab('saved')}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-lg whitespace-nowrap cursor-pointer ${
                  seekerTab === 'saved'
                    ? 'bg-surface text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Saved Jobs ({savedJobs.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={seekerTab === 'profile'}
                onClick={() => setSeekerTab('profile')}
                className={`px-gutter-md py-gutter-xs rounded font-label text-label-lg whitespace-nowrap cursor-pointer ${
                  seekerTab === 'profile'
                    ? 'bg-surface text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Profile &amp; Resume
              </button>
            </div>

            {seekerTab === 'applications' && (
              <div className="flex flex-col gap-gutter-md">
                {applications.length === 0 ? (
                  <div className="bg-surface border border-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                    <h2 className="font-title text-title-md text-on-surface">
                      No applications submitted yet
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Explore verified internships and graduate roles on the job board to track your
                      status here.
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('landing')}
                      className="bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg cursor-pointer"
                    >
                      Browse Openings
                    </button>
                  </div>
                ) : (
                  applications.map((app) => {
                    const badge = STATUS_BADGE[app.status];
                    const canWithdraw =
                      app.status === 'applied' ||
                      app.status === 'shortlisted' ||
                      app.status === 'interview';

                    return (
                      <article
                        key={app.id}
                        className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                          <div>
                            <h3 className="font-title text-title-md text-on-surface">
                              {app.jobTitle}
                            </h3>
                            <p className="font-body text-body-sm text-on-surface-variant">
                              {app.company}
                              {app.location ? ` · ${app.location}` : ''}
                            </p>
                          </div>
                          <span
                            role="status"
                            className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-md ${badge.classes}`}
                          >
                            {badge.label}
                          </span>
                        </div>

                        {app.interviewSlot && (
                          <div className="bg-success-container/60 text-on-success-container rounded px-gutter-md py-gutter-xs font-body text-body-sm">
                            Interview Slot: {app.interviewSlot}
                          </div>
                        )}
                        {app.recruiterNotes && (
                          <p className="font-body text-body-sm text-on-surface-variant">
                            Recruiter Note: {app.recruiterNotes}
                          </p>
                        )}
                        {app.coverNote && (
                          <p className="font-body text-body-md text-on-surface-variant">
                            {app.coverNote}
                          </p>
                        )}

                        {canWithdraw && (
                          <div className="pt-gutter-sm border-t border-outline flex justify-end">
                            <button
                              type="button"
                              disabled={savingAppId === app.id}
                              onClick={() => void handleWithdrawApplication(app)}
                              className="font-label text-label-md text-on-surface-variant hover:text-error cursor-pointer"
                            >
                              {savingAppId === app.id ? 'Withdrawing...' : 'Withdraw Application'}
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {seekerTab === 'saved' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                {savedJobs.length === 0 ? (
                  <div className="md:col-span-2 lg:col-span-3 bg-surface border border-outline rounded-md p-gutter-xl text-center">
                    <h2 className="font-title text-title-md text-on-surface">No saved jobs yet</h2>
                    <p className="font-body text-body-md text-on-surface-variant mt-1">
                      Click the bookmark icon on any listing to save it for later.
                    </p>
                  </div>
                ) : (
                  savedJobs.map((saved) => (
                    <article
                      key={saved.jobId}
                      className="bg-surface border border-outline rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
                    >
                      <div>
                        <h3 className="font-title text-title-md text-on-surface">{saved.title}</h3>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {saved.company} · {saved.location}
                        </p>
                        <p className="font-mono text-mono-md text-on-surface mt-2 tabular-nums">
                          {saved.compensation}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-gutter-md border-t border-outline gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => void onRemoveSavedJob(saved.jobId)}
                          className="font-label text-label-md text-on-surface-variant hover:text-error cursor-pointer"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenApplyForSaved(saved)}
                          className="bg-primary hover:bg-primary-hover text-on-primary px-gutter-md py-gutter-xs rounded font-label text-label-lg cursor-pointer"
                        >
                          Apply Now
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}

            {seekerTab === 'profile' && (
              <form
                onSubmit={(e) => void handleSaveProfile(e)}
                className="bg-surface border border-outline rounded-lg p-gutter-xl max-w-2xl flex flex-col gap-gutter-md"
              >
                <h2 className="font-headline text-headline-sm text-secondary">
                  Student Profile &amp; Resume
                </h2>

                {profileMessage && (
                  <p
                    role="status"
                    className="rounded bg-success-container text-on-success-container px-gutter-md py-gutter-sm font-body text-body-sm"
                  >
                    {profileMessage}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">Full Name</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </label>
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-lg text-on-surface">
                      University / College
                    </span>
                    <input
                      type="text"
                      maxLength={120}
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="University of Washington"
                      className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">Headline</span>
                  <input
                    type="text"
                    maxLength={160}
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder="B.S. Computer Science · Seeking Summer 2026 Frontend Internship"
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">
                    Skills (comma-separated, up to 15)
                  </span>
                  <input
                    type="text"
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="React, TypeScript, Python, SQL, Figma"
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface">
                    Resume Summary &amp; Links
                  </span>
                  <textarea
                    rows={4}
                    maxLength={2000}
                    value={resumeSummary}
                    onChange={(e) => setResumeSummary(e.target.value)}
                    placeholder="Summarize key projects, coursework, GPA, and portfolio/GitHub URLs..."
                    className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md"
                  />
                </label>

                <button
                  type="submit"
                  disabled={profileSaving}
                  className="self-start bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg cursor-pointer"
                >
                  {profileSaving ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
