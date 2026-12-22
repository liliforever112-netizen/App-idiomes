import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Error inesperat',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8F9FB] dark:bg-[#0D111A] p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-8 text-center">
            <h1 className="font-display text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Alguna cosa no ha anat bé
            </h1>
            <p className="mt-3 text-sm text-[#5B6679] dark:text-[#94A3B8] leading-relaxed">
              No hem pogut carregar aquesta vista. El teu progrés local està desat de manera segura.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
            >
              Recarregar Glossa
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
