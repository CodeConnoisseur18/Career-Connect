import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          friendly = parsed.error;
        }
      } catch {
        // Use raw error message
      }

      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-gutter-lg">
          <div className="max-w-md w-full bg-surface border border-outline rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-md text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-error-container text-on-error-container flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                error_outline
              </span>
            </div>
            <h1 className="font-headline text-headline-md text-secondary">
              Something went wrong
            </h1>
            <p className="font-body text-body-md text-on-surface-variant break-words">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change"
            >
              Reload CareerConnect
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
