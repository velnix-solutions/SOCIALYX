import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('SOCIALYX ErrorBoundary caught:', error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-gutter-lg">
          <div className="w-full max-w-md rounded-lg border border-outline bg-surface-card p-gutter-xl shadow-sm flex flex-col gap-gutter-md text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-error-soft text-error inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                error_outline
              </span>
            </div>
            <h1 className="font-headline text-title-lg text-deep-navy">Something went wrong</h1>
            <p className="font-body text-body-sm text-on-surface-secondary break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mx-auto rounded bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg min-h-[40px] font-label text-label-md"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
