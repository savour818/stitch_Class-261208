import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface AppHeaderProps {
  variant?: 'landing' | 'workspace' | 'auth';
  sticky?: boolean;
}

export function AppHeader({ variant = 'workspace', sticky = false }: AppHeaderProps) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  const navLinkClass = (active: boolean) =>
    active
      ? 'px-3.5 py-1.5 rounded bg-accent text-on-surface border border-outline-variant font-body text-label-lg whitespace-nowrap shrink-0'
      : 'px-3.5 py-1.5 rounded font-body text-label-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors duration-state-change ease-out whitespace-nowrap shrink-0';

  if (variant === 'auth') {
    return (
      <header className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 sm:gap-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded whitespace-nowrap shrink-0"
        >
          <span className="w-8 h-8 rounded bg-primary text-on-primary inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              menu_book
            </span>
          </span>
          <span className="font-headline text-title-md text-on-surface">물음표노트</span>
        </Link>

        <nav aria-label="서비스 이동" className="flex items-center gap-1 sm:gap-2">
          <Link to="/" className={navLinkClass(pathname === '/')}>
            홈
          </Link>
          <Link to="/chat" className={navLinkClass(pathname === '/chat')}>
            챗봇상담
          </Link>
          <Link to="/account" className={navLinkClass(pathname === '/account')}>
            회원정보 관리
          </Link>
        </nav>
      </header>
    );
  }

  return (
    <header
      className={`w-full border-b border-outline-variant bg-surface-container-lowest ${
        sticky ? 'sticky top-0 z-10' : ''
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded whitespace-nowrap shrink-0"
        >
          <span className="w-8 h-8 rounded bg-primary text-on-primary inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              menu_book
            </span>
          </span>
          <span className="font-headline text-title-md text-on-surface">물음표노트</span>
        </Link>

        <nav
          aria-label={variant === 'landing' ? '주요 메뉴' : '서비스 이동'}
          className={`${variant === 'landing' ? 'hidden md:flex' : 'flex'} items-center gap-1 sm:gap-2`}
        >
          <Link to="/" className={navLinkClass(pathname === '/')}>
            홈
          </Link>
          <Link to="/chat" className={navLinkClass(pathname === '/chat')}>
            챗봇상담
          </Link>
          <Link to="/account" className={navLinkClass(pathname === '/account')}>
            회원정보 관리
          </Link>
        </nav>

        {variant === 'landing' ? (
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <>
                <Link
                  to="/account"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0"
                >
                  <span>{user.name}님</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-primary text-on-primary border border-outline-variant font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>로그아웃</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0"
                >
                  <span>로그인</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary border border-outline-variant font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0"
                >
                  <span>회원가입</span>
                </Link>
              </>
            )}
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="px-3.5 py-1.5 rounded bg-surface-container-low text-on-surface border border-outline-variant font-body text-label-sm hover:bg-surface-container-high transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                로그아웃
              </button>
            ) : (
              <Link
                to="/login"
                className="px-4 py-1.5 rounded bg-primary text-on-primary border border-outline-variant font-body text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                로그인
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
