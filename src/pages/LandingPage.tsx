import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { user } = useAuth();
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <AppHeader variant="landing" />

      <main className="flex-1 flex flex-col">
        {/* Electric Yellow Hero Band */}
        <section className="w-full bg-accent border-b border-outline-variant">
          <div className="max-w-6xl mx-auto px-6 py-16 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start px-3.5 py-1 rounded-full bg-surface-container-lowest border border-outline-variant text-on-surface">
                <span className="material-symbols-outlined text-[16px] text-on-surface" aria-hidden="true">
                  school
                </span>
                <span className="font-body text-label-sm">1:1 학습 상담 챗봇 서비스</span>
              </div>

              <h1 className="font-heejoy text-display-lg-mobile md:text-display-lg text-on-surface text-balance break-keep">
                막히는 순간, 질문으로 길을 찾는 학습 상담
              </h1>

              <p className="font-body text-body-lg text-on-surface max-w-prose text-pretty">
                물음표노트는 혼자 공부하며 마주치는 개념의 벽과 학습 계획의 고민을 대화로 풀어가는 웹 기반 학습 상담 챗봇입니다. 궁금한 내용을 편하게 입력하면 눈높이에 맞춘 답변으로 다음 단계를 안내해 드립니다.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/chat"
                  className="minecraft-box-button focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                >
                  <span className="minecraft-button-inner">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      chat_bubble
                    </span>
                    <span className="minecraft-button-label font-body">학습 상담 시작하기</span>
                  </span>
                </Link>

                {user ? (
                  <Link
                    to="/account"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0"
                  >
                    <span>내 계정 관리</span>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-lowest text-on-surface border border-outline-variant font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0"
                  >
                    <span>기존 계정 로그인</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Right Column: Sharp Featured Card */}
            <div className="lg:col-span-6">
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] overflow-hidden">
                <div className="bg-secondary border-b border-outline-variant px-5 py-3 flex items-center justify-between gap-4">
                  <span className="font-body text-label-sm text-on-secondary">상담 미리보기</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface">
                    note.chat
                  </span>
                </div>

                <div className="p-5 flex flex-col gap-4">
                  {imgError ? (
                    <div className="w-full h-64 border border-outline-variant bg-surface-container-low flex flex-col items-center justify-center gap-2 text-on-surface">
                      <span className="material-symbols-outlined text-[40px]" aria-hidden="true">
                        menu_book
                      </span>
                      <span className="font-body text-label-sm">차분한 서재 책상 위의 열린 노트</span>
                    </div>
                  ) : (
                    <img
                      src="/src/assets/images/landing_study_mentor_1796691940839.jpg"
                      alt="차분한 서재 책상 위의 열린 노트와 학습 상담을 상징하는 일러스트"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="w-full h-64 object-cover border border-outline-variant"
                    />
                  )}

                  <div className="bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-label-sm text-on-surface">실제 대화 예시</span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        Q&amp;A
                      </span>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      <div className="self-end bg-primary text-on-primary border border-outline-variant px-3.5 py-2 max-w-md">
                        <p className="font-body text-body-md">
                          자료구조에서 스택과 큐의 핵심 차이가 헷갈려요.
                        </p>
                      </div>
                      <div className="self-start bg-surface-container-lowest border border-outline-variant text-on-surface px-3.5 py-2 max-w-md">
                        <p className="font-body text-body-md text-pretty">
                          스택은 마지막에 넣은 것이 먼저 나오는 책 더미, 큐는 먼저 줄 선 사람이 먼저 들어가는 대기열로 생각하면 쉽습니다.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Off-White Band: Two Sharp Offset-Shadow Capability Cards */}
        <section className="max-w-6xl mx-auto px-6 py-16 w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          <article className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] p-8 flex flex-col justify-between gap-6 h-full">
            <div className="flex flex-col gap-3">
              <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-primary border border-outline-variant text-on-primary font-body text-label-sm">
                학습 상담 챗봇
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                질문하고 바로 이해하는 1:1 대화
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                개념 설명부터 학습 순서 정리까지, 궁금한 점을 입력하면 대화 흐름 속에서 차근차근 답변을 확인할 수 있습니다.
              </p>
            </div>
            <div>
              <Link
                to="/chat"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-accent text-on-primary border border-outline-variant font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <span>챗봇 화면 열기</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </article>

          <article className="bg-surface-container-lowest border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] p-8 flex flex-col justify-between gap-6 h-full">
            <div className="flex flex-col gap-3">
              <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-secondary border border-outline-variant text-on-secondary font-body text-label-sm">
                계정 및 프로필
              </span>
              <h2 className="font-headline text-headline-md text-on-surface">
                간편한 가입과 투명한 계정 관리
              </h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                회원가입과 로그인으로 내 학습 정보를 관리하고, 필요할 때 언제든 계정 정보를 수정하거나 삭제할 수 있습니다.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary border border-outline-variant font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <span>새 계정 만들기</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
              <Link
                to="/account"
                className="font-body text-label-lg text-on-surface underline hover:text-link whitespace-nowrap shrink-0"
              >
                계정 관리
              </Link>
            </div>
          </article>
        </section>
      </main>

      <footer className="w-full border-t border-outline-variant bg-surface-container-lowest">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-body text-label-sm text-on-surface-variant">
            © 2026 물음표노트. 학습 상담 챗봇 웹 서비스.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/chat" className="font-body text-label-sm text-on-surface underline hover:text-link">
              챗봇 상담
            </Link>
            <Link to="/account" className="font-body text-label-sm text-on-surface underline hover:text-link">
              계정 관리
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
