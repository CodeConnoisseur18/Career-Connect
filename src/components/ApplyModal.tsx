import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { submitJobApplication } from '../lib/storage';
import type { JobListing } from '../types/career';

interface ApplyModalProps {
  job: JobListing | null;
  onClose: () => void;
  onSubmitted: () => Promise<void>;
}

export function ApplyModal({ job, onClose, onSubmitted }: ApplyModalProps) {
  const { currentUser, profile } = useAuth();
  const [coverNote, setCoverNote] = useState('');
  const [resumeSummary, setResumeSummary] = useState(profile?.resumeSummary || '');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!job || !currentUser) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      submitJobApplication({
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        location: job.location,
        applicantId: currentUser.uid,
        applicantName:
          profile?.fullName || currentUser.fullName || 'CareerConnect Applicant',
        applicantEmail:
          profile?.email || currentUser.email || 'applicant@careerconnect.app',
        recruiterId: job.recruiterId,
        coverNote,
        resumeSummary,
        source: job.source,
      });

      await onSubmitted();
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to submit application right now.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      className="fixed inset-0 z-50 bg-secondary/40 flex items-center justify-center p-gutter-md"
    >
      <div className="bg-surface border border-outline rounded-lg max-w-lg w-full p-gutter-xl shadow-lg flex flex-col gap-gutter-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-gutter-md">
          <div>
            <h2 id="apply-modal-title" className="font-headline text-headline-sm text-secondary">
              Apply for {job.title}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {job.company} · {job.location} · {job.compensation}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close application modal"
            className="text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-headline-sm">close</span>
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
          <div className="bg-background border border-outline rounded-md p-gutter-md flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant">Applying as</span>
            <span className="font-title text-title-md text-on-surface">
              {profile?.fullName || currentUser.fullName || 'CareerConnect Member'}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              {profile?.email || currentUser.email}
            </span>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-on-surface">
              Resume Summary / Portfolio Link
            </span>
            <textarea
              rows={3}
              maxLength={2000}
              value={resumeSummary}
              onChange={(e) => setResumeSummary(e.target.value)}
              placeholder="B.S. Computer Science (2026), React/TypeScript projects, GitHub or portfolio URL..."
              className="w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-on-surface">
              Why are you a strong fit?
            </span>
            <textarea
              rows={4}
              required
              maxLength={1500}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Highlight relevant coursework, internships, or projects..."
              className="w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="bg-surface hover:bg-surface-container-low text-on-surface border border-outline-variant px-gutter-md py-gutter-sm rounded font-label text-label-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary hover:bg-primary-hover disabled:opacity-60 text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
