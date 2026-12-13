export type UserRole = 'seeker' | 'recruiter';

export type JobCategory =
  | 'Software & IT'
  | 'Data Science & AI'
  | 'Product & Design'
  | 'Finance & Consulting'
  | 'Marketing & Growth'
  | 'Engineering & Hardware';

export type JobType = 'Internship' | 'Full-Time' | 'Part-Time' | 'Remote';

export type JobStatus = 'open' | 'closing-soon' | 'closed';

export type ApplicationStatus =
  | 'applied'
  | 'shortlisted'
  | 'interview'
  | 'offer'
  | 'rejected'
  | 'withdrawn';

export interface AuthUser {
  uid: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  headline?: string;
  organization?: string;
  resumeSummary?: string;
  skills?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  companyInitials: string;
  location: string;
  category: JobCategory;
  jobType: JobType;
  compensation: string;
  description: string;
  status: JobStatus;
  recruiterId: string;
  verified: boolean;
  source: 'showcase' | 'local';
  badgeLabel?: string;
  badgeTone?: 'primary' | 'secondary' | 'warning';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavedJob {
  jobId: string;
  userId: string;
  title: string;
  company: string;
  location: string;
  jobType: JobType;
  compensation: string;
  savedAt?: unknown;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  recruiterId: string;
  coverNote: string;
  resumeSummary: string;
  status: ApplicationStatus;
  interviewSlot: string;
  recruiterNotes: string;
  source: 'local' | 'showcase';
  location?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppRoute = 'landing' | 'login' | 'signup' | 'dashboard';
