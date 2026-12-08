import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || '예기치 않은 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6 font-body">
          <div className="max-w-lg w-full bg-surface-container-lowest border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] p-8 flex flex-col gap-5">
            <div className="flex items-center gap-2 text-error">
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                error
              </span>
              <h1 className="font-headline text-headline-md text-on-surface">
                화면을 불러오는 중 문제가 발생했습니다
              </h1>
            </div>
            <p className="font-body text-body-md text-on-surface-variant break-words">
              잠시 후 다시 시도하거나 페이지를 새로고침해 주세요.
            </p>
            <div>
              <button
                type="button"
                onClick={() => window.location.assign('/')}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-primary text-on-primary border border-outline-variant shadow-[4px_4px_0px_0px_#000000] font-body text-label-lg cursor-pointer"
              >
                홈으로 돌아가기
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
