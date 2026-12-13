import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApplyModal } from './components/ApplyModal';
import { DashboardPage } from './components/DashboardPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { SignUpPage } from './components/SignUpPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SHOWCASE_JOBS } from './data/catalog';
import {
  getApplicationsForApplicant,
  getApplicationsForRecruiter,
  getOpenCustomJobs,
  getRecruiterJobs,
  getSavedJobsForUser,
  removeSavedJobForUser,
  toggleSavedJobForUser,
} from './lib/storage';
import type {
  AppRoute,
  JobApplication,
  JobListing,
  SavedJob,
  UserRole,
} from './types/career';

function getRouteFromPath(): AppRoute {
  const path = window.location.pathname.toLowerCase();
  if (path === '/login') return 'login';
  if (path === '/signup') return 'signup';
  if (path === '/dashboard') return 'dashboard';
  return 'landing';
}

function CareerConnectApp() {
  const { authReady, currentUser, profile } = useAuth();

  const [route, setRoute] = useState<AppRoute>(getRouteFromPath);
  const [signUpInitialRole, setSignUpInitialRole] = useState<UserRole>('seeker');
  const [customJobs, setCustomJobs] = useState<JobListing[]>([]);
  const [recruiterJobs, setRecruiterJobs] = useState<JobListing[]>([]);
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [activeApplyJob, setActiveApplyJob] = useState<JobListing | null>(null);

  useEffect(() => {
    const onPopState = () => setRoute(getRouteFromPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (nextRoute: AppRoute, options?: { role?: UserRole }) => {
      if (options?.role) {
        setSignUpInitialRole(options.role);
      }
      setRoute(nextRoute);
      const pathMap: Record<AppRoute, string> = {
        landing: '/',
        login: '/login',
        signup: '/signup',
        dashboard: '/dashboard',
      };
      if (window.location.pathname !== pathMap[nextRoute]) {
        window.history.pushState({}, '', pathMap[nextRoute]);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const loadPublicJobs = useCallback(async () => {
    setCustomJobs(getOpenCustomJobs());
  }, []);

  const loadUserData = useCallback(async () => {
    if (!authReady || !currentUser) {
      setSavedJobs([]);
      setApplications([]);
      setRecruiterJobs([]);
      return;
    }

    const uid = currentUser.uid;
    setSavedJobs(getSavedJobsForUser(uid));

    if (profile?.role === 'recruiter') {
      setRecruiterJobs(getRecruiterJobs(uid));
      setApplications(getApplicationsForRecruiter(uid));
    } else {
      setRecruiterJobs([]);
      setApplications(getApplicationsForApplicant(uid));
    }
  }, [authReady, currentUser, profile]);

  const refreshAll = useCallback(async () => {
    await Promise.all([loadPublicJobs(), loadUserData()]);
  }, [loadPublicJobs, loadUserData]);

  useEffect(() => {
    void loadPublicJobs();
  }, [loadPublicJobs]);

  useEffect(() => {
    if (authReady) {
      void loadUserData();
    }
  }, [authReady, loadUserData]);

  const allJobs = useMemo(
    () => [...customJobs, ...SHOWCASE_JOBS],
    [customJobs],
  );

  const savedJobIds = useMemo(
    () => new Set(savedJobs.map((s) => s.jobId)),
    [savedJobs],
  );

  const appliedJobIds = useMemo(
    () =>
      new Set(
        applications.filter((a) => a.status !== 'withdrawn').map((a) => a.jobId),
      ),
    [applications],
  );

  const handleToggleSaveJob = async (job: JobListing) => {
    if (!currentUser) {
      navigate('login');
      return;
    }
    const next = toggleSavedJobForUser(currentUser.uid, job);
    setSavedJobs(next);
  };

  const handleRemoveSavedJob = async (jobId: string) => {
    if (!currentUser) return;
    const next = removeSavedJobForUser(currentUser.uid, jobId);
    setSavedJobs(next);
  };

  const handleOpenApplyForSaved = (saved: SavedJob) => {
    const matched = allJobs.find((j) => j.id === saved.jobId);
    if (matched) {
      setActiveApplyJob(matched);
      return;
    }
    setActiveApplyJob({
      id: saved.jobId,
      title: saved.title,
      company: saved.company,
      companyInitials: saved.company.slice(0, 2).toUpperCase(),
      location: saved.location,
      category: 'Software & IT',
      jobType: saved.jobType,
      compensation: saved.compensation,
      description: '',
      status: 'open',
      recruiterId: 'showcase',
      verified: true,
      source: 'showcase',
    });
  };

  return (
    <>
      {route === 'landing' && (
        <LandingPage
          jobs={allJobs}
          savedJobIds={savedJobIds}
          appliedJobIds={appliedJobIds}
          onNavigate={navigate}
          onToggleSaveJob={handleToggleSaveJob}
          onOpenApplyModal={(job) => setActiveApplyJob(job)}
        />
      )}

      {route === 'login' && (
        <LoginPage
          onNavigate={navigate}
          onAuthSuccess={() => navigate('dashboard')}
        />
      )}

      {route === 'signup' && (
        <SignUpPage
          initialRole={signUpInitialRole}
          onNavigate={navigate}
          onAuthSuccess={() => navigate('dashboard')}
        />
      )}

      {route === 'dashboard' && (
        <DashboardPage
          recruiterJobs={recruiterJobs}
          applications={applications}
          savedJobs={savedJobs}
          onNavigate={navigate}
          onRefreshData={refreshAll}
          onRemoveSavedJob={handleRemoveSavedJob}
          onOpenApplyForSaved={handleOpenApplyForSaved}
        />
      )}

      <ApplyModal
        job={activeApplyJob}
        onClose={() => setActiveApplyJob(null)}
        onSubmitted={refreshAll}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CareerConnectApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
