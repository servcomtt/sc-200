'use client';

import { Component, ErrorInfo, ReactNode } from 'react';
import { EmptyState } from './ui';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  title?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Catches rendering errors in its child subtree and displays a friendly
 * fallback instead of a blank white screen.  Use it around page-level
 * content so one broken component does not take down the whole app.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // In development, also log to the console for debugging.
    console.error('ErrorBoundary caught:', error, info);
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <EmptyState
          title={this.props.title ?? 'Something went wrong'}
        >
          <p className="muted">
            {this.state.error?.message ?? 'An unexpected error occurred while loading this page.'}
          </p>
          <div className="button-row" style={{ marginTop: 'var(--space-2)' }}>
            <button type="button" className="button button-primary" onClick={this.reset}>
              Try again
            </button>
          </div>
        </EmptyState>
      );
    }
    return this.props.children;
  }
}

