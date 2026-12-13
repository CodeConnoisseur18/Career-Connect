import type { JobCategory, JobListing } from '../types/career';

export const HERO_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDv4u7K9oWAJ3LHUSraR1YPFOBiRuSYdJafLA_ZKTyDJvM5fgdJpt7FV5Veb5OZCfXD9QKd5ypnhIO6oh5fDG2JpwTk7M_VyVT09OeDxofuPsknUGPyCO31AVtfy_VI6Acaq2OU2yxqZh1T64FsS7KbIoUwEceHUYD6V1KWP-xkpTQ1lbUxsfGSkAo4x66bxta0PPvmJsWCa9B5aYmRSmOM78CW_tHPjjDlpgxBmQX39CGr2ZBWnm3xG75l_w';

export const PLATFORM_STATS = [
  { value: '12,480+', label: 'Active Jobs & Internships' },
  { value: '3,240+', label: 'Verified Hiring Companies' },
  { value: '185,000+', label: 'Registered Applicants' },
  { value: '91%', label: 'Interview Response Rate' },
] as const;

export interface CategoryItem {
  name: JobCategory;
  icon: string;
  countLabel: string;
}

export const JOB_CATEGORIES: CategoryItem[] = [
  { name: 'Software & IT', icon: 'code', countLabel: '3,420 open positions' },
  { name: 'Data Science & AI', icon: 'analytics', countLabel: '1,890 open positions' },
  { name: 'Product & Design', icon: 'palette', countLabel: '1,240 open positions' },
  { name: 'Finance & Consulting', icon: 'account_balance', countLabel: '2,150 open positions' },
  { name: 'Marketing & Growth', icon: 'campaign', countLabel: '1,510 open positions' },
  { name: 'Engineering & Hardware', icon: 'precision_manufacturing', countLabel: '2,270 open positions' },
];

export interface FeaturedCompany {
  initials: string;
  name: string;
  subtitle: string;
  openRolesLabel: string;
  avatarColor: 'secondary' | 'primary';
}

export const FEATURED_COMPANIES: FeaturedCompany[] = [
  {
    initials: 'NC',
    name: 'Northstar Cloud',
    subtitle: 'Enterprise SaaS · Seattle, WA',
    openRolesLabel: '18 open roles',
    avatarColor: 'secondary',
  },
  {
    initials: 'MH',
    name: 'Meridian Health',
    subtitle: 'HealthTech · Boston, MA',
    openRolesLabel: '12 open roles',
    avatarColor: 'primary',
  },
  {
    initials: 'LP',
    name: 'LatticePay',
    subtitle: 'FinTech · New York, NY',
    openRolesLabel: '9 open roles',
    avatarColor: 'secondary',
  },
  {
    initials: 'VR',
    name: 'Veloce Robotics',
    subtitle: 'Automation · Austin, TX',
    openRolesLabel: '14 open roles',
    avatarColor: 'primary',
  },
];

export const SHOWCASE_JOBS: JobListing[] = [
  {
    id: 'showcase-frontend-intern',
    title: 'Frontend Engineering Intern',
    company: 'Northstar Cloud',
    companyInitials: 'NC',
    location: 'Remote',
    category: 'Software & IT',
    jobType: 'Internship',
    compensation: '₹2,890 / hr',
    description:
      'Build accessible React and TypeScript interfaces alongside senior product engineers.',
    status: 'open',
    recruiterId: 'showcase',
    verified: true,
    source: 'showcase',
    badgeLabel: 'Internship',
    badgeTone: 'primary',
  },
  {
    id: 'showcase-product-analyst',
    title: 'Associate Product Analyst',
    company: 'LatticePay',
    companyInitials: 'LP',
    location: 'New York, NY',
    category: 'Finance & Consulting',
    jobType: 'Full-Time',
    compensation: '₹74,80,000 / yr',
    description:
      'Partner with payments squads to model funnel conversion and merchant retention metrics.',
    status: 'open',
    recruiterId: 'showcase',
    verified: true,
    source: 'showcase',
    badgeLabel: 'Full-Time',
    badgeTone: 'secondary',
  },
  {
    id: 'showcase-ux-fellow',
    title: 'UX Design Graduate Fellow',
    company: 'Meridian Health',
    companyInitials: 'MH',
    location: 'Boston, MA',
    category: 'Product & Design',
    jobType: 'Internship',
    compensation: '₹2,550 / hr',
    description:
      'Design patient-facing care workflows and conduct usability studies with clinical teams.',
    status: 'open',
    recruiterId: 'showcase',
    verified: true,
    source: 'showcase',
    badgeLabel: 'Internship',
    badgeTone: 'primary',
  },
  {
    id: 'showcase-embedded-engineer',
    title: 'Embedded Systems Engineer I',
    company: 'Veloce Robotics',
    companyInitials: 'VR',
    location: 'Austin, TX',
    category: 'Engineering & Hardware',
    jobType: 'Full-Time',
    compensation: '₹89,25,000 / yr',
    description:
      'Write C++ firmware and real-time telemetry diagnostics for autonomous warehouse fleets.',
    status: 'open',
    recruiterId: 'showcase',
    verified: true,
    source: 'showcase',
    badgeLabel: 'Full-Time',
    badgeTone: 'secondary',
  },
  {
    id: 'showcase-growth-marketing',
    title: 'Growth Marketing Coordinator',
    company: 'Harbor Labs',
    companyInitials: 'HL',
    location: 'Remote',
    category: 'Marketing & Growth',
    jobType: 'Full-Time',
    compensation: '₹54,40,000 / yr',
    description:
      'Manage lifecycle email campaigns, campus ambassador programs, and product launch content.',
    status: 'open',
    recruiterId: 'showcase',
    verified: true,
    source: 'showcase',
    badgeLabel: 'Full-Time',
    badgeTone: 'secondary',
  },
  {
    id: 'showcase-data-intern',
    title: 'Data Engineering Summer Intern',
    company: 'CivicGrid',
    companyInitials: 'CG',
    location: 'Chicago, IL',
    category: 'Data Science & AI',
    jobType: 'Internship',
    compensation: '₹2,635 / hr',
    description:
      'Build Python and SQL pipelines powering municipal clean-energy forecasting dashboards.',
    status: 'closing-soon',
    recruiterId: 'showcase',
    verified: true,
    source: 'showcase',
    badgeLabel: 'Closing Soon',
    badgeTone: 'warning',
  },
];

export const WHY_CHOOSE_FEATURES = [
  {
    icon: 'verified_user',
    title: 'Verified Employers Only',
    description:
      'Every company is reviewed by platform administrators before publishing openings.',
  },
  {
    icon: 'track_changes',
    title: 'Live Application Tracking',
    description:
      'Follow every stage from Applied and Shortlisted to Interview Scheduled in real time.',
  },
  {
    icon: 'description',
    title: 'One-Click Resume Apply',
    description:
      'Maintain your student profile and PDF resume once, then apply to roles in seconds.',
  },
  {
    icon: 'calendar_month',
    title: 'Built-In Interview Scheduling',
    description:
      'Recruiters shortlist candidates and book interview slots without endless email threads.',
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    icon: 'person_add',
    title: 'Create Profile & Upload Resume',
    description:
      'Highlight your degree, projects, skills, and availability so recruiters can discover your strengths.',
  },
  {
    icon: 'manage_search',
    title: 'Discover & Apply',
    description:
      'Filter verified internships and entry-level roles by location, job type, and compensation.',
  },
  {
    icon: 'event_available',
    title: 'Track & Interview',
    description:
      'Receive instant status updates, connect directly with recruiters, and confirm interview times.',
  },
] as const;

export const SUCCESS_STORIES = [
  {
    quote:
      '"Knowing exactly when my application moved to Shortlisted kept me focused. I landed my summer internship at Northstar Cloud in three weeks."',
    name: 'Priya Nair',
    role: 'CS Graduate · Frontend Intern at Northstar Cloud',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrBiuociLg3Z408qFLOoH-VZPffE8p8-vKxojAS-6UH9b6n0pGTpzM-AnFAW1KvmJtk-sn4wMdrs-Mxp5z556x0evZYdvdR2VxD_7WZlajRFOkqpYhq3u1e4faS2UPJm1OcQ5337qaWAO1i-zwgZwUHydHmNqoYd27Zsr7LLU5AOsg9bXMEZ9Nm2sCXlUwjeg0AlRDzm5_-d-RTH6CKnwvVlPmC22gw_ciQFmVcFCvIgHiDkWg',
  },
  {
    quote:
      '"Every listing was verified and included transparent salary ranges. CareerConnect connected me straight to the hiring manager at Veloce Robotics."',
    name: 'Marcus Cole',
    role: 'CE Graduate · Embedded Engineer at Veloce Robotics',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAidCs4t_wfr8yuoI8K8usp5GAdzJAvZsX0a1f3HpYm0za4wl6wVmO6y5etXzP6qTa6Fbj822JcGXDD6PnLzjIqxLcASWadvb-cmpr5tjPQxcKFh3kX7P5YiFpmsC5w6G2d-nv9mbSLTjaipfxuOOdP9vWjWRNlUwAJF2szqBvD3KX1QeBpPGvA0LP-z4IYiHh-wzE40mmVj8ezPX3VS60WmcqXwD60s3F-9b8CJcPJ2uixrhqu',
  },
  {
    quote:
      '"Uploading my portfolio once and tracking all six of my UX fellowship applications from one dashboard saved me hours during finals week."',
    name: 'Elena Ruiz',
    role: 'Design Senior · UX Fellow at Meridian Health',
    avatarUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAfR0rgCDT6SEFSh7iP9PrFm6iT8J9Fp0U0zUTWOQmhTgBdqpQPCB1NjTTVtK0aShXpdVQRnMTtEwFaP7J0ATZjNEKe1xuySsBUO-0E8e5wQBI4VlaxwL3-47ukbI6wB_xbyM8GU_g2SalO3S7b2rxi9JTb2Yw8ukP9kIDmSTw6qdN5AP8dk3EZOzNqByZOzP_8TtPgPvzdEpYLZIge9cFDo7ykMD1gf2uKj12LSjdBELxqLzQ',
  },
] as const;
