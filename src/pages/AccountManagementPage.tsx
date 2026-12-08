import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';

export function AccountManagementPage() {
  const navigate = useNavigate();
  const { authReady, user, loginWithGoogle, logout, updateAccount, deleteAccount } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [studyGoal, setStudyGoal] = useState(user?.studyGoal || '');
  const [savedVisible, setSavedVisible] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setStudyGoal(user.studyGoal);
    }
  }, [user]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSavedVisible(false);
    setSaving(true);
    try {
      await updateAccount(name, email, studyGoal);
      setSavedVisible(true);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '변경사항 저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setFormError(null);
    setDeleting(true);
    try {
      await deleteAccount();
      navigate('/');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '계정 삭제에 실패했습니다.');
      setConfirmingDelete(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleGoogleConnect = async () => {
    setFormError(null);
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Google 로그인에 실패했습니다.');
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <AppHeader variant="workspace" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-12 flex flex-col gap-8">
        {/* Page Title */}
        <div className="flex flex-col gap-1 pb-4 border-b border-outline-variant">
          <h1 className="font-headline text-headline-lg text-on-surface">계정 관리</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            등록된 계정 정보를 확인하고 수정하거나 계정을 삭제할 수 있습니다.
          </p>
        </div>

        {!authReady ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] p-8 max-w-xl">
            <p className="font-body text-body-md text-on-surface-variant">
              계정 인증 상태를 확인하고 있습니다...
            </p>
          </div>
        ) : !user ? (
          <section className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] p-8 flex flex-col gap-6 max-w-2xl">
            <div className="flex flex-col gap-2">
              <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-accent border border-outline-variant font-body text-label-sm text-on-surface">
                로그인 필요
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                계정 정보를 확인하려면 로그인해 주세요
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Google 계정이나 이메일 계정으로 로그인하면 이름, 이메일, 학습 목표를 수정하고 상담 기록을 관리할 수 있습니다.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="px-4 py-3 rounded bg-error-container border border-outline-variant text-on-error-container font-body text-label-sm"
              >
                {formError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                disabled={googleLoading}
                onClick={handleGoogleConnect}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-2.5 rounded bg-surface-container-lowest text-on-surface border border-outline-variant shadow-[4px_4px_0px_0px_#000000] font-body text-label-lg hover:bg-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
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
                <span>{googleLoading ? '연결 중...' : 'Google 계정으로 로그인'}</span>
              </button>

              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-primary text-on-primary border border-outline-variant shadow-[4px_4px_0px_0px_#000000] font-body text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <span>이메일 로그인</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-surface-container-low text-on-surface border border-outline-variant font-body text-label-lg hover:bg-surface-container-high transition-colors whitespace-nowrap shrink-0"
              >
                <span>회원가입</span>
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Account Information Display Area */}
            <section
              aria-label="현재 계정 정보"
              className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] overflow-hidden flex flex-col"
            >
              <div className="bg-secondary border-b border-outline-variant px-6 py-4 flex items-center justify-between gap-2">
                <span className="font-body text-label-sm text-on-secondary">현재 계정 정보</span>
                <span className="px-2.5 py-0.5 rounded-full bg-accent border border-outline-variant font-body text-label-sm text-on-primary-container">
                  활성
                </span>
              </div>

              <div className="p-6 flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary border border-outline-variant flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[28px] text-on-primary" aria-hidden="true">
                      person
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <h2 className="font-body text-title-md text-on-surface truncate">{user.name}</h2>
                    <p className="font-body text-body-md text-on-surface-variant truncate">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-outline-variant flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-label-sm text-on-surface-variant">가입일</span>
                    <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                      {user.joinedAt}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-label-sm text-on-surface-variant">연결 방식</span>
                    <span className="font-body text-label-sm text-on-surface">
                      {user.provider === 'google' ? 'Google 계정' : '이메일 계정'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void logout().then(() => navigate('/'));
                  }}
                  className="w-full py-2 px-4 rounded bg-surface-container-low border border-outline-variant text-on-surface font-body text-label-sm hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  로그아웃
                </button>
              </div>
            </section>

            {/* Right Column: Account Editing + Destructive Action */}
            <div className="lg:col-span-8 flex flex-col gap-8">
              {/* Account Information Editing Area */}
              <section
                aria-label="계정 정보 수정"
                className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] p-8 flex flex-col gap-6"
              >
                <header className="flex flex-col gap-1">
                  <h2 className="font-body text-title-md text-on-surface">계정 정보 수정</h2>
                  <p className="font-body text-body-md text-on-surface-variant">
                    이름과 이메일, 학습 관심 분야를 변경한 뒤 저장 버튼을 눌러 반영하세요.
                  </p>
                </header>

                {formError && (
                  <div
                    role="alert"
                    className="px-4 py-3 rounded bg-error-container border border-outline-variant text-on-error-container font-body text-label-sm flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      error
                    </span>
                    <span>{formError}</span>
                  </div>
                )}

                <form onSubmit={handleSave} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-body text-label-lg text-on-surface">이름</span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setSavedVisible(false);
                        }}
                        className="w-full h-12 px-4 rounded bg-surface-container-low border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                      />
                    </label>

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
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setSavedVisible(false);
                          }}
                          inputMode="email"
                          className="w-full h-12 pl-10 pr-4 rounded bg-surface-container-low border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                        />
                      </div>
                    </label>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-body text-label-lg text-on-surface">주요 학습 목표</span>
                    <input
                      type="text"
                      value={studyGoal}
                      onChange={(e) => {
                        setStudyGoal(e.target.value);
                        setSavedVisible(false);
                      }}
                      className="w-full h-12 px-4 rounded bg-surface-container-low border border-outline-variant text-on-surface font-body text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                    />
                  </label>

                  <footer className="pt-4 border-t border-outline-variant flex items-center justify-between gap-4">
                    {savedVisible ? (
                      <span
                        role="status"
                        className="font-body text-label-sm text-on-surface inline-flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          check_circle
                        </span>
                        <span>변경사항이 저장되었습니다.</span>
                      </span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="submit"
                      disabled={saving}
                      className="ml-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-primary text-on-primary border border-outline-variant shadow-[4px_4px_0px_0px_#000000] font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{saving ? '저장 중...' : '변경사항 저장'}</span>
                    </button>
                  </footer>
                </form>
              </section>

              {/* Destructive Action: Delete Account Area */}
              <section
                aria-label="계정 삭제"
                className="bg-error-container border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] p-6 flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-on-error-container">
                      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                        warning
                      </span>
                      <h2 className="font-body text-title-md text-on-error-container">계정 삭제</h2>
                    </div>
                    <p className="font-body text-body-md text-on-error-container text-pretty">
                      계정을 삭제하면 모든 학습 상담 기록과 계정 정보가 영구적으로 삭제되며 복구할 수 없습니다.
                    </p>
                  </div>

                  {!confirmingDelete && (
                    <button
                      type="button"
                      onClick={() => setConfirmingDelete(true)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-error text-on-error border border-outline-variant shadow-[4px_4px_0px_0px_#000000] font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error shrink-0 whitespace-nowrap cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete_forever
                      </span>
                      <span>계정 삭제</span>
                    </button>
                  )}
                </div>

                {confirmingDelete && (
                  <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-between gap-3">
                    <p className="font-body text-label-sm text-on-error-container">
                      정말로 계정을 영구 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
                    </p>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => setConfirmingDelete(false)}
                        className="px-4 py-2 rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-body text-label-sm hover:bg-surface-container-low cursor-pointer whitespace-nowrap shrink-0"
                      >
                        취소
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={handleDeleteConfirm}
                        className="px-4 py-2 rounded bg-error text-on-error border border-outline-variant shadow-[4px_4px_0px_0px_#000000] font-body text-label-sm hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                      >
                        {deleting ? '삭제 중...' : '영구 삭제 확인'}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
