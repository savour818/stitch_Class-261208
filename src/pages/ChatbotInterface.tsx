import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';

export function ChatbotInterface() {
  const { user, messages, isSending, chatError, sendMessage, resetChat, clearChatError } =
    useAuth();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const userName = user?.name || '김서연';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isSending]);

  const submitCurrentMessage = async () => {
    const text = input.trim();
    if (!text || isSending) return;
    setInput('');
    await sendMessage(text);
    inputRef.current?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await submitCurrentMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void submitCurrentMessage();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <AppHeader variant="workspace" sticky />

      <main className="flex-1 flex flex-col max-w-5xl w-full mx-auto px-6 py-10 gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-on-surface">학습 상담 챗봇</h1>
            <p className="font-body text-body-md text-on-surface-variant">
              공부하다 궁금한 개념, 문제 풀이 방향, 학습 계획에 대해 자유롭게 질문해 보세요.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void resetChat()}
            disabled={isSending}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-surface-container-lowest text-on-surface border border-outline-variant font-body text-label-sm hover:bg-surface-container-high transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              refresh
            </span>
            <span>새 상담 시작</span>
          </button>
        </div>

        {/* Sharp Container */}
        <div className="flex-1 flex flex-col bg-surface-container-lowest border border-outline-variant rounded-md shadow-[4px_4px_0px_0px_#000000] overflow-hidden min-h-[540px]">
          {/* Periwinkle Header Bar */}
          <div className="bg-secondary border-b border-outline-variant px-6 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="font-body text-label-sm text-on-secondary">학습 상담 세션</span>
              <span className="font-mono text-mono-sm text-on-secondary hidden sm:inline">
                1:1 멘토링
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-accent border border-outline-variant font-mono text-mono-sm text-on-primary-container">
              {isSending ? '답변 작성 중' : '상담 가능'}
            </span>
          </div>

          {/* Chat Conversation Area */}
          <section
            id="chat-messages"
            aria-label="대화 내용"
            className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto max-h-[60vh]"
          >
            {messages.map((msg) =>
              msg.role === 'assistant' ? (
                <div key={msg.id} className="flex items-start gap-3 max-w-2xl">
                  <div className="w-9 h-9 rounded-full bg-accent border border-outline-variant flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[18px] text-on-surface" aria-hidden="true">
                      smart_toy
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-body text-label-sm text-on-surface">
                        물음표노트 상담사
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {msg.timestamp}
                      </span>
                    </div>
                    <div className="bg-surface-container-low text-on-surface px-4 py-3 rounded-md border border-outline-variant flex flex-col gap-2">
                      {msg.lead ? (
                        <>
                          <p className="font-body text-body-lg text-pretty">{msg.lead}</p>
                          <p className="font-body text-body-md text-on-surface-variant text-pretty whitespace-pre-line">
                            {msg.content}
                          </p>
                        </>
                      ) : (
                        <p className="font-body text-body-lg text-pretty whitespace-pre-line">
                          {msg.content}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  key={msg.id}
                  className="flex items-start justify-end gap-3 self-end max-w-2xl"
                >
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {msg.timestamp}
                      </span>
                      <span className="font-body text-label-sm text-on-surface">{userName}</span>
                    </div>
                    <div className="bg-primary text-on-primary border border-outline-variant px-4 py-3 rounded-md">
                      <p className="font-body text-body-lg text-pretty whitespace-pre-line">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                </div>
              )
            )}

            {isSending && (
              <div className="flex items-start gap-3 max-w-2xl">
                <div className="w-9 h-9 rounded-full bg-accent border border-outline-variant flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px] text-on-surface" aria-hidden="true">
                    smart_toy
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-body text-label-sm text-on-surface">
                      물음표노트 상담사
                    </span>
                  </div>
                  <div className="bg-surface-container-low text-on-surface-variant px-4 py-3 rounded-md border border-outline-variant">
                    <p className="font-body text-body-md">질문을 정리하고 답변을 작성하고 있습니다...</p>
                  </div>
                </div>
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="px-4 py-3 rounded bg-error-container border border-outline-variant text-on-error-container font-body text-label-sm flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    error
                  </span>
                  <span>{chatError}</span>
                </div>
                <button
                  type="button"
                  onClick={clearChatError}
                  className="underline font-body text-label-sm shrink-0 cursor-pointer"
                >
                  닫기
                </button>
              </div>
            )}

            <div ref={bottomRef} />
          </section>

          {/* Message Input Area */}
          <form
            onSubmit={handleSubmit}
            className="bg-surface border-t border-outline-variant p-4 flex items-end gap-3"
          >
            <textarea
              ref={inputRef}
              aria-label="학습 질문 입력"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isSending}
              placeholder="학습 관련 질문을 입력하세요 (예: 주간 복습 루틴을 어떻게 짜면 좋을까요?)"
              className="flex-1 resize-none rounded border border-outline-variant bg-surface-container-lowest px-4 py-2.5 text-on-surface placeholder:text-on-surface-variant font-body text-body-lg focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              aria-label="메시지 전송"
              className="inline-flex items-center justify-center gap-1.5 px-6 h-12 rounded bg-primary text-on-primary border border-outline-variant shadow-[4px_4px_0px_0px_#000000] font-body text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary shrink-0 disabled:opacity-50 cursor-pointer"
            >
              <span>{isSending ? '전송 중' : '전송'}</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                send
              </span>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
