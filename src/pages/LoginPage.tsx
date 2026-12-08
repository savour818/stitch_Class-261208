import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const navigate = useNavigate();
  const { authReady, user, login, loginWithGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authReady && user) {
      navigate('/chat', { replace: true });
    }
  }, [authReady, user, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/chat');
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      navigate('/chat');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google 로그인에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-6 py-8 bg-surface text-on-surface font-body">
      <AppHeader variant="auth" />

      <main className="max-w-5xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 border border-outline-variant bg-surface-container-lowest shadow-[4px_4px_0px_0px_#000000]">
        {/* Left Column: Electric Yellow Editorial Panel */}
        <section className="lg:col-span-5 bg-accent border-b lg:border-b-0 lg:border-r border-outline-variant p-8 lg:p-10 flex flex-col justify-between gap-8">
          <div className="flex flex-col gap-5">
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-surface-container-lowest border border-outline-variant font-body text-label-sm text-on-surface">
              학습 상담 이어하기
            </span>
            <h2 className="font-headline text-headline-lg text-on-surface text-balance">
              질문이 쌓일수록 선명해지는 나만의 학습 노트
            </h2>
            <p className="font-body text-body-lg text-on-surface text-pretty">
              기존 계정으로 로그인하면 학습 상담 챗봇과 계정 관리 화면으로 바로 이동할 수 있습니다.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-outline-variant">
            <div className="flex items-center gap-2.5 text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-on-surface" aria-hidden="true">
                check_circle
              </span>
              <span className="font-body text-body-md">이전 학습 고민과 이어지는 1:1 질문</span>
            </div>
            <div className="flex items-center gap-2.5 text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-on-surface" aria-hidden="true">
                manage_accounts
              </span>
              <span className="font-body text-body-md">프로필 및 학습 목표 언제든 수정</span>
            </div>
          </div>
        </section>

        {/* Right Column: Pure White Login Form Area */}
        <div className="lg:col-span-7 p-8 lg:p-10 flex flex-col justify-center">
          <article className="w-full max-w-md mx-auto bg-surface-container-lowest flex flex-col gap-6">
            <header className="flex flex-col gap-1.5">
              <h1 className="font-headline text-headline-lg text-on-surface">로그인</h1>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                물음표노트 계정으로 로그인하여 학습 상담을 이어가세요.
              </p>
            </header>

            {error && (
              <div
                role="alert"
                className="px-4 py-3 rounded bg-error-container border border-outline-variant text-on-error-container font-body text-label-sm flex items-start gap-2"
              >
                <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">
                  error
                </span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-on-surface">이메일 주소</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[18px] text-on-surface-variant absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seoyeon.kim@baeum.kr"
                    inputMode="email"
                    autoComplete="email"
                    className="w-full h-12 pl-10 pr-4 rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-on-surface">비밀번호</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="비밀번호를 입력하세요"
                  className="w-full h-12 px-4 rounded bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full h-12 inline-flex items-center justify-center gap-2 px-6 rounded bg-primary text-on-primary border border-outline-variant shadow-[4px_4px_0px_0px_#000000] font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary disabled:opacity-60 cursor-pointer"
              >
                <span>{submitting ? '로그인 중...' : '로그인하기'}</span>
              </button>
            </form>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-outline-variant" />
              <span className="font-body text-label-sm text-on-surface-variant">또는</span>
              <div className="flex-1 h-px bg-outline-variant" />
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleLogin}
              className="w-full h-12 inline-flex items-center justify-center gap-2.5 px-6 rounded bg-surface-container-lowest text-on-surface border border-outline-variant shadow-[4px_4px_0px_0px_#000000] font-body text-label-lg hover:bg-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary disabled:opacity-60 cursor-pointer"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.02v3.14C3.03 21.17 7.19 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.02 14.03c-.25-.74-.39-1.53-.39-2.34s.14-1.6.39-2.34V6.21H1.02A11.97 11.97 0 0 0 0 11.69c0 1.94.46 3.77 1.02 5.48l4-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.19 0 3.03 2.83 1.02 6.21l4 3.14C6 6.94 8.75 4.75 12 4.75Z"
                />
              </svg>
              <span>Google 계정으로 로그인</span>
            </button>

            <footer className="pt-4 border-t border-outline-variant flex items-center justify-center gap-2">
              <span className="font-body text-body-md text-on-surface-variant">
                아직 계정이 없으신가요?
              </span>
              <Link
                to="/register"
                className="font-body text-label-lg text-on-surface underline hover:text-link focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded"
              >
                회원가입
              </Link>
            </footer>
          </article>
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto text-center">
        <p className="font-body text-label-sm text-on-surface-variant">© 2026 물음표노트</p>
      </footer>
    </div>
  );
}
