import type {
  ApplicationStatus,
  AuthUser,
  JobApplication,
  JobCategory,
  JobListing,
  JobStatus,
  JobType,
  SavedJob,
  UserProfile,
  UserRole,
} from '../types/career';

const ACCOUNTS_KEY = 'careerconnect_accounts_v1';
const SESSION_KEY = 'careerconnect_session_v1';
const PROFILES_KEY = 'careerconnect_profiles_v1';
const JOBS_KEY = 'careerconnect_jobs_v1';
const APPLICATIONS_KEY = 'careerconnect_applications_v1';
const SAVED_JOBS_KEY = 'careerconnect_saved_jobs_v1';
const NEWSLETTER_KEY = 'careerconnect_newsletter_v1';

interface StoredAccount {
  uid: string;
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  createdAt: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// --- Local Auth Accounts & Session ---
export function getCurrentSessionUser(): AuthUser | null {
  const uid = localStorage.getItem(SESSION_KEY);
  if (!uid) return null;
  const accounts = readJson<StoredAccount[]>(ACCOUNTS_KEY, []);
  const account = accounts.find((acc) => acc.uid === uid);
  if (!account) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  return {
    uid: account.uid,
    email: account.email,
    fullName: account.fullName,
    role: account.role,
  };
}

export function registerLocalAccount(input: {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}): { user: AuthUser; profile: UserProfile } {
  const normalizedEmail = input.email.trim().toLowerCase().slice(0, 160);
  const cleanName = input.fullName.trim().slice(0, 120) || 'CareerConnect Member';
  const accounts = readJson<StoredAccount[]>(ACCOUNTS_KEY, []);

  if (accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists. Try signing in instead.');
  }

  const uid = createId('user');
  const now = new Date().toISOString();
  const account: StoredAccount = {
    uid,
    email: normalizedEmail,
    password: input.password,
    fullName: cleanName,
    role: input.role,
    createdAt: now,
  };

  writeJson(ACCOUNTS_KEY, [account, ...accounts]);
  localStorage.setItem(SESSION_KEY, uid);

  const profile = getOrCreateUserProfile(uid, {
    fullName: cleanName,
    email: normalizedEmail,
    role: input.role,
  });

  return {
    user: {
      uid,
      email: normalizedEmail,
      fullName: cleanName,
      role: input.role,
    },
    profile,
  };
}

export function signInLocalAccount(
  email: string,
  password: string,
): { user: AuthUser; profile: UserProfile } {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = readJson<StoredAccount[]>(ACCOUNTS_KEY, []);
  const account = accounts.find((acc) => acc.email.toLowerCase() === normalizedEmail);

  if (!account || account.password !== password) {
    throw new Error('Invalid email or password. Please check your credentials and try again.');
  }

  localStorage.setItem(SESSION_KEY, account.uid);
  const profile = getOrCreateUserProfile(account.uid, {
    fullName: account.fullName,
    email: account.email,
    role: account.role,
  });

  return {
    user: {
      uid: account.uid,
      email: account.email,
      fullName: account.fullName,
      role: account.role,
    },
    profile,
  };
}

export function signOutLocalSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

// --- Profiles ---
export function getUserProfile(uid: string): UserProfile | null {
  const profiles = readJson<Record<string, UserProfile>>(PROFILES_KEY, {});
  return profiles[uid] || null;
}

export function getOrCreateUserProfile(
  uid: string,
  defaults: { fullName: string; email: string; role: UserRole },
): UserProfile {
  const profiles = readJson<Record<string, UserProfile>>(PROFILES_KEY, {});
  if (profiles[uid]) {
    return profiles[uid];
  }
  const now = new Date().toISOString();
  const created: UserProfile = {
    uid,
    fullName: defaults.fullName.trim().slice(0, 120) || 'CareerConnect Member',
    email: defaults.email.trim().slice(0, 160),
    role: defaults.role,
    headline: '',
    organization: '',
    resumeSummary: '',
    skills: [],
    createdAt: now,
    updatedAt: now,
  };
  profiles[uid] = created;
  writeJson(PROFILES_KEY, profiles);
  return created;
}

export function updateUserProfileRecord(
  uid: string,
  updates: {
    fullName: string;
    headline: string;
    organization: string;
    resumeSummary: string;
    skills: string[];
  },
): UserProfile | null {
  const profiles = readJson<Record<string, UserProfile>>(PROFILES_KEY, {});
  const existing = profiles[uid];
  if (!existing) return null;

  const updated: UserProfile = {
    ...existing,
    fullName: (updates.fullName.trim() || existing.fullName).slice(0, 120),
    headline: updates.headline.trim().slice(0, 160),
    organization: updates.organization.trim().slice(0, 120),
    resumeSummary: updates.resumeSummary.trim().slice(0, 2000),
    skills: updates.skills
      .map((s) => s.trim().slice(0, 40))
      .filter(Boolean)
      .slice(0, 15),
    updatedAt: new Date().toISOString(),
  };
  profiles[uid] = updated;
  writeJson(PROFILES_KEY, profiles);

  const accounts = readJson<StoredAccount[]>(ACCOUNTS_KEY, []);
  const nextAccounts = accounts.map((acc) =>
    acc.uid === uid ? { ...acc, fullName: updated.fullName } : acc,
  );
  writeJson(ACCOUNTS_KEY, nextAccounts);

  return updated;
}

// --- Jobs ---
export function getOpenCustomJobs(): JobListing[] {
  const all = readJson<JobListing[]>(JOBS_KEY, []);
  return all.filter((job) => job.status === 'open' || job.status === 'closing-soon');
}

export function getRecruiterJobs(recruiterId: string): JobListing[] {
  const all = readJson<JobListing[]>(JOBS_KEY, []);
  return all.filter((job) => job.recruiterId === recruiterId);
}

export function createJobListing(input: {
  title: string;
  company: string;
  companyInitials: string;
  location: string;
  category: JobCategory;
  jobType: JobType;
  compensation: string;
  description: string;
  status: 'open' | 'closing-soon';
  recruiterId: string;
}): JobListing {
  const all = readJson<JobListing[]>(JOBS_KEY, []);
  const now = new Date().toISOString();
  const created: JobListing = {
    id: createId('job'),
    title: input.title.trim().slice(0, 140),
    company: input.company.trim().slice(0, 120),
    companyInitials: input.companyInitials.slice(0, 4),
    location: input.location.trim().slice(0, 120),
    category: input.category,
    jobType: input.jobType,
    compensation: input.compensation.trim().slice(0, 60),
    description: input.description.trim().slice(0, 2000),
    status: input.status,
    recruiterId: input.recruiterId,
    verified: true,
    source: 'local',
    createdAt: now,
    updatedAt: now,
  };
  writeJson(JOBS_KEY, [created, ...all]);
  return created;
}

export function updateJobListingStatus(jobId: string, status: JobStatus): void {
  const all = readJson<JobListing[]>(JOBS_KEY, []);
  const next = all.map((job) =>
    job.id === jobId ? { ...job, status, updatedAt: new Date().toISOString() } : job,
  );
  writeJson(JOBS_KEY, next);
}

export function deleteJobListing(jobId: string): void {
  const all = readJson<JobListing[]>(JOBS_KEY, []);
  writeJson(
    JOBS_KEY,
    all.filter((job) => job.id !== jobId),
  );
}

// --- Saved Jobs ---
export function getSavedJobsForUser(userId: string): SavedJob[] {
  const map = readJson<Record<string, SavedJob[]>>(SAVED_JOBS_KEY, {});
  return map[userId] || [];
}

export function toggleSavedJobForUser(userId: string, job: JobListing): SavedJob[] {
  const map = readJson<Record<string, SavedJob[]>>(SAVED_JOBS_KEY, {});
  const current = map[userId] || [];
  const exists = current.some((s) => s.jobId === job.id);
  const next = exists
    ? current.filter((s) => s.jobId !== job.id)
    : [
        {
          jobId: job.id,
          userId,
          title: job.title.slice(0, 140),
          company: job.company.slice(0, 120),
          location: job.location.slice(0, 120),
          jobType: job.jobType,
          compensation: job.compensation.slice(0, 60),
          savedAt: new Date().toISOString(),
        },
        ...current,
      ];
  map[userId] = next;
  writeJson(SAVED_JOBS_KEY, map);
  return next;
}

export function removeSavedJobForUser(userId: string, jobId: string): SavedJob[] {
  const map = readJson<Record<string, SavedJob[]>>(SAVED_JOBS_KEY, {});
  const current = map[userId] || [];
  const next = current.filter((s) => s.jobId !== jobId);
  map[userId] = next;
  writeJson(SAVED_JOBS_KEY, map);
  return next;
}

// --- Applications ---
export function getApplicationsForApplicant(applicantId: string): JobApplication[] {
  const all = readJson<JobApplication[]>(APPLICATIONS_KEY, []);
  return all.filter((app) => app.applicantId === applicantId);
}

export function getApplicationsForRecruiter(recruiterId: string): JobApplication[] {
  const all = readJson<JobApplication[]>(APPLICATIONS_KEY, []);
  return all.filter((app) => app.recruiterId === recruiterId);
}

export function submitJobApplication(input: {
  jobId: string;
  jobTitle: string;
  company: string;
  location: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  recruiterId: string;
  coverNote: string;
  resumeSummary: string;
  source: 'local' | 'showcase';
}): JobApplication {
  const all = readJson<JobApplication[]>(APPLICATIONS_KEY, []);
  const now = new Date().toISOString();
  const created: JobApplication = {
    id: createId('app'),
    jobId: input.jobId,
    jobTitle: input.jobTitle.slice(0, 140),
    company: input.company.slice(0, 120),
    location: input.location.slice(0, 120),
    applicantId: input.applicantId,
    applicantName: input.applicantName.slice(0, 120),
    applicantEmail: input.applicantEmail.slice(0, 160),
    recruiterId: input.recruiterId,
    coverNote: input.coverNote.trim().slice(0, 1500),
    resumeSummary: input.resumeSummary.trim().slice(0, 2000),
    status: 'applied',
    interviewSlot: '',
    recruiterNotes: '',
    source: input.source,
    createdAt: now,
    updatedAt: now,
  };
  writeJson(APPLICATIONS_KEY, [created, ...all]);
  return created;
}

export function withdrawJobApplication(applicationId: string): void {
  const all = readJson<JobApplication[]>(APPLICATIONS_KEY, []);
  const next = all.map((app) =>
    app.id === applicationId
      ? { ...app, status: 'withdrawn' as ApplicationStatus, updatedAt: new Date().toISOString() }
      : app,
  );
  writeJson(APPLICATIONS_KEY, next);
}

export function updateJobApplicationByRecruiter(
  applicationId: string,
  updates: {
    status: ApplicationStatus;
    interviewSlot: string;
    recruiterNotes: string;
  },
): void {
  const all = readJson<JobApplication[]>(APPLICATIONS_KEY, []);
  const next = all.map((app) =>
    app.id === applicationId
      ? {
          ...app,
          status: updates.status,
          interviewSlot: updates.interviewSlot.trim().slice(0, 120),
          recruiterNotes: updates.recruiterNotes.trim().slice(0, 500),
          updatedAt: new Date().toISOString(),
        }
      : app,
  );
  writeJson(APPLICATIONS_KEY, next);
}

// --- Newsletter ---
export function addNewsletterSubscriber(email: string): void {
  const list = readJson<{ email: string; createdAt: string }[]>(NEWSLETTER_KEY, []);
  const cleaned = email.trim().toLowerCase().slice(0, 160);
  if (!list.some((item) => item.email === cleaned)) {
    writeJson(NEWSLETTER_KEY, [{ email: cleaned, createdAt: new Date().toISOString() }, ...list]);
  }
}
