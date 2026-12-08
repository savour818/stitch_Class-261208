import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  studyGoal: string;
  joinedAt: string;
  provider: 'google' | 'password';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  lead?: string;
  content: string;
  timestamp: string;
  createdAtMs?: number;
}

const DEFAULT_STUDY_GOAL = '개념 이해 및 주간 학습 루틴 정리';

const INITIAL_PREVIEW_MESSAGES: ChatMessage[] = [
  {
    id: 'preview-1',
    role: 'assistant',
    content:
      '안녕하세요, 김서연님! 오늘 어떤 주제를 함께 정리해 볼까요? 이해가 잘 안 되는 개념이나 주간 학습 계획 고민이 있다면 편하게 말씀해 주세요.',
    timestamp: '오후 02:10',
  },
  {
    id: 'preview-2',
    role: 'user',
    content:
      '파이썬으로 웹 개발을 처음 공부하고 있는데, 비동기 처리(async/await)가 왜 필요한지 감이 잘 안 잡혀요.',
    timestamp: '오후 02:12',
  },
  {
    id: 'preview-3',
    role: 'assistant',
    lead: '카페에서 음료를 주문하는 상황으로 생각하면 이해가 빠릅니다.',
    content:
      '동기 방식은 한 손님의 커피가 다 나올 때까지 다음 손님 주문을 아예 받지 않고 기다리는 방식이고, 비동기 방식은 진동벨을 드린 뒤 기다리는 시간 동안 다른 손님 주문을 받는 방식입니다. 데이터베이스 조회나 외부 API 요청처럼 기다림이 긴 작업이 많을 때 전체 응답 속도를 크게 높일 수 있습니다.',
    timestamp: '오후 02:13',
  },
];

function formatKoreanDate(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}.${m}.${d}`;
}

function formatKoreanTime(date = new Date()): string {
  return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return '이메일 또는 비밀번호가 올바르지 않습니다.';
    case 'auth/invalid-email':
      return '올바른 이메일 주소 형식을 입력해 주세요.';
    case 'auth/email-already-in-use':
      return '이미 가입된 이메일 주소입니다. 로그인을 이용해 주세요.';
    case 'auth/weak-password':
      return '비밀번호는 6자 이상(권장 8자 이상)으로 설정해 주세요.';
    case 'auth/popup-closed-by-user':
      return 'Google 로그인 창이 닫혔습니다. 다시 시도해 주세요.';
    case 'auth/popup-blocked':
      return '브라우저에서 팝업이 차단되었습니다. 팝업 허용 후 다시 시도해 주세요.';
    case 'auth/too-many-requests':
      return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';
    case 'auth/operation-not-allowed':
      return 'Firebase 콘솔(Authentication > Sign-in method)에서 이메일/비밀번호 로그인 제공업체를 활성화해 주세요.';
    case 'auth/requires-recent-login':
      return '보안을 위해 다시 로그인한 뒤 계정 삭제를 진행해 주세요.';
    default:
      return error instanceof Error ? error.message : '인증 처리 중 오류가 발생했습니다.';
  }
}

interface AuthContextValue {
  authReady: boolean;
  user: UserProfile | null;
  messages: ChatMessage[];
  isSending: boolean;
  chatError: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateAccount: (name: string, email: string, studyGoal: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
  resetChat: () => Promise<void>;
  clearChatError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const inFlightProfileSync = new Map<string, Promise<UserProfile>>();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_PREVIEW_MESSAGES);
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const ensureUserDocumentAndLoad = useCallback(
    async (
      firebaseUser: User,
      overrideName?: string,
      overrideProvider?: 'google' | 'password'
    ): Promise<UserProfile> => {
      const uid = firebaseUser.uid;
      const existingSync = inFlightProfileSync.get(uid);
      if (existingSync) {
        return existingSync;
      }

      const syncPromise = (async (): Promise<UserProfile> => {
        const userPath = `users/${uid}`;
        const userRef = doc(db, 'users', uid);

        let profile: UserProfile | null = null;

        try {
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            profile = {
              uid,
              name: String(data.name || firebaseUser.displayName || '학습자'),
              email: String(data.email || firebaseUser.email || ''),
              studyGoal: String(data.studyGoal ?? DEFAULT_STUDY_GOAL),
              joinedAt: String(data.joinedAt || formatKoreanDate()),
              provider: data.provider === 'google' ? 'google' : 'password',
            };
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, userPath);
        }

        if (!profile) {
          const isGoogle =
            overrideProvider === 'google' ||
            firebaseUser.providerData.some((p) => p.providerId === 'google.com');
          const resolvedName = clampString(
            overrideName ||
              firebaseUser.displayName ||
              firebaseUser.email?.split('@')[0] ||
              '학습자',
            50
          );
          const resolvedEmail = clampString(firebaseUser.email || '', 120);
          const joinedAt = formatKoreanDate();
          const provider: 'google' | 'password' = isGoogle ? 'google' : 'password';

          try {
            await setDoc(userRef, {
              uid,
              name: resolvedName,
              email: resolvedEmail,
              studyGoal: DEFAULT_STUDY_GOAL,
              joinedAt,
              provider,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, userPath);
          }

          const welcomeId = `msg_${Date.now()}`;
          const welcomeTime = formatKoreanTime();
          const welcomeText = clampString(
            `안녕하세요, ${resolvedName}님! 오늘 어떤 주제를 함께 정리해 볼까요? 이해가 잘 안 되는 개념이나 주간 학습 계획 고민이 있다면 편하게 말씀해 주세요.`,
            4000
          );

          try {
            await setDoc(doc(db, 'users', uid, 'messages', welcomeId), {
              uid,
              role: 'assistant',
              content: welcomeText,
              timestamp: welcomeTime,
              createdAt: serverTimestamp(),
            });
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, `users/${uid}/messages/${welcomeId}`);
          }

          profile = {
            uid,
            name: resolvedName,
            email: resolvedEmail,
            studyGoal: DEFAULT_STUDY_GOAL,
            joinedAt,
            provider,
          };
        }

        // Load persisted messages from subcollection
        const messagesPath = `users/${uid}/messages`;
        try {
          const q = query(
            collection(db, 'users', uid, 'messages'),
            where('uid', '==', uid),
            limit(50)
          );
          const querySnap = await getDocs(q);
          const loaded: ChatMessage[] = querySnap.docs.map((d) => {
            const data = d.data();
            const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : 0;
            return {
              id: d.id,
              role: data.role === 'user' ? 'user' : 'assistant',
              lead: typeof data.lead === 'string' && data.lead ? data.lead : undefined,
              content: String(data.content || ''),
              timestamp: String(data.timestamp || ''),
              createdAtMs: ts,
            };
          });
          loaded.sort((a, b) => (a.createdAtMs ?? 0) - (b.createdAtMs ?? 0));
          setMessages(loaded);
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, messagesPath);
        }

        return profile;
      })();

      inFlightProfileSync.set(uid, syncPromise);
      try {
        return await syncPromise;
      } finally {
        inFlightProfileSync.delete(uid);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setMessages(INITIAL_PREVIEW_MESSAGES);
        setAuthReady(true);
        return;
      }

      try {
        const loadedProfile = await ensureUserDocumentAndLoad(firebaseUser);
        setUser(loadedProfile);
      } catch (err) {
        console.error('Failed to sync Firebase user profile:', err);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, [ensureUserDocumentAndLoad]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const loadedProfile = await ensureUserDocumentAndLoad(cred.user, undefined, 'password');
        setUser(loadedProfile);
        setChatError(null);
      } catch (error) {
        throw new Error(mapFirebaseAuthError(error));
      }
    },
    [ensureUserDocumentAndLoad]
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const cleanName = clampString(name, 50);
      if (!cleanName) {
        throw new Error('이름을 입력해 주세요.');
      }
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: cleanName });
        const loadedProfile = await ensureUserDocumentAndLoad(cred.user, cleanName, 'password');
        setUser(loadedProfile);
        setChatError(null);
      } catch (error) {
        throw new Error(mapFirebaseAuthError(error));
      }
    },
    [ensureUserDocumentAndLoad]
  );

  const loginWithGoogle = useCallback(async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const loadedProfile = await ensureUserDocumentAndLoad(cred.user, undefined, 'google');
      setUser(loadedProfile);
      setChatError(null);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }, [ensureUserDocumentAndLoad]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setMessages(INITIAL_PREVIEW_MESSAGES);
    setChatError(null);
  }, []);

  const updateAccount = useCallback(
    async (name: string, email: string, studyGoal: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !user) {
        throw new Error('로그인이 필요합니다.');
      }

      const cleanName = clampString(name, 50);
      const cleanEmail = clampString(email, 120);
      const cleanGoal = clampString(studyGoal, 200);

      if (!cleanName) {
        throw new Error('이름을 1~50자 이내로 입력해 주세요.');
      }
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new Error('올바른 이메일 주소를 입력해 주세요.');
      }

      const userPath = `users/${currentUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', currentUser.uid), {
          name: cleanName,
          email: cleanEmail,
          studyGoal: cleanGoal,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }

      if (currentUser.displayName !== cleanName) {
        await updateProfile(currentUser, { displayName: cleanName });
      }

      setUser({
        ...user,
        name: cleanName,
        email: cleanEmail,
        studyGoal: cleanGoal,
      });
    },
    [user]
  );

  const deleteAccount = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('로그인이 필요합니다.');
    }

    const uid = currentUser.uid;
    const messagesPath = `users/${uid}/messages`;

    // Delete messages subcollection first while parent still exists
    try {
      const q = query(
        collection(db, 'users', uid, 'messages'),
        where('uid', '==', uid),
        limit(50)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, messagesPath);
    }

    try {
      await deleteDoc(doc(db, 'users', uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
    }

    try {
      await deleteUser(currentUser);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/requires-recent-login' && user?.provider === 'google') {
        await reauthenticateWithPopup(currentUser, googleProvider);
        await deleteUser(currentUser);
      } else {
        throw new Error(mapFirebaseAuthError(error));
      }
    }

    setUser(null);
    setMessages(INITIAL_PREVIEW_MESSAGES);
  }, [user]);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = clampString(text, 2000);
      if (!trimmed || isSending) return;

      const nowTime = formatKoreanTime();
      const optimisticId = `temp-${Date.now()}`;
      const optimisticUserMsg: ChatMessage = {
        id: optimisticId,
        role: 'user',
        content: trimmed,
        timestamp: nowTime,
      };

      const historyBefore = messages;
      setMessages((prev) => [...prev, optimisticUserMsg]);
      setIsSending(true);
      setChatError(null);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            history: historyBefore,
            userContext: user
              ? { name: user.name, studyGoal: user.studyGoal }
              : undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || '답변을 가져오지 못했습니다.');
        }

        const nowMs = Date.now();
        const userMsgId = `msg_${nowMs}_u`;
        const assistantMsgId = `msg_${nowMs + 1}_a`;

        const savedUserMsg: ChatMessage = {
          id: userMsgId,
          role: 'user',
          content: clampString(data.userMessage?.content || trimmed, 4000),
          timestamp: data.userMessage?.timestamp || nowTime,
          createdAtMs: nowMs,
        };

        const rawLead =
          typeof data.assistantMessage?.lead === 'string' && data.assistantMessage.lead
            ? clampString(data.assistantMessage.lead, 500)
            : undefined;
        const savedAssistantMsg: ChatMessage = {
          id: assistantMsgId,
          role: 'assistant',
          lead: rawLead,
          content: clampString(data.assistantMessage?.content || '', 4000),
          timestamp: data.assistantMessage?.timestamp || nowTime,
          createdAtMs: nowMs + 1,
        };

        const currentUser = auth.currentUser;
        if (currentUser) {
          const uid = currentUser.uid;
          try {
            await setDoc(doc(db, 'users', uid, 'messages', userMsgId), {
              uid,
              role: 'user',
              content: savedUserMsg.content,
              timestamp: savedUserMsg.timestamp,
              createdAt: serverTimestamp(),
            });
            const assistantPayload: Record<string, unknown> = {
              uid,
              role: 'assistant',
              content: savedAssistantMsg.content,
              timestamp: savedAssistantMsg.timestamp,
              createdAt: serverTimestamp(),
            };
            if (savedAssistantMsg.lead) {
              assistantPayload.lead = savedAssistantMsg.lead;
            }
            await setDoc(
              doc(db, 'users', uid, 'messages', assistantMsgId),
              assistantPayload
            );
          } catch (error) {
            handleFirestoreError(error, OperationType.CREATE, `users/${uid}/messages`);
          }
        }

        setMessages((prev) => {
          const withoutTemp = prev.filter((m) => m.id !== optimisticId);
          return [...withoutTemp, savedUserMsg, savedAssistantMsg];
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : '네트워크 오류가 발생했습니다.';
        setChatError(message);
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      } finally {
        setIsSending(false);
      }
    },
    [isSending, messages, user]
  );

  const resetChat = useCallback(async () => {
    setChatError(null);
    const nowTime = formatKoreanTime();
    const currentUser = auth.currentUser;

    if (!currentUser || !user) {
      setMessages([
        {
          id: `preview-reset-${Date.now()}`,
          role: 'assistant',
          content:
            '안녕하세요! 새 상담 세션을 시작했습니다. 궁금한 개념이나 학습 계획을 편하게 질문해 주세요.',
          timestamp: nowTime,
        },
      ]);
      return;
    }

    const uid = currentUser.uid;
    const messagesPath = `users/${uid}/messages`;
    try {
      const q = query(
        collection(db, 'users', uid, 'messages'),
        where('uid', '==', uid),
        limit(50)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      }

      const resetId = `msg_${Date.now()}_reset`;
      const resetContent = clampString(
        `안녕하세요, ${user.name}님! 새 상담 세션을 시작했습니다. 궁금한 개념이나 학습 계획을 편하게 질문해 주세요.`,
        4000
      );
      await setDoc(doc(db, 'users', uid, 'messages', resetId), {
        uid,
        role: 'assistant',
        content: resetContent,
        timestamp: nowTime,
        createdAt: serverTimestamp(),
      });

      setMessages([
        {
          id: resetId,
          role: 'assistant',
          content: resetContent,
          timestamp: nowTime,
          createdAtMs: Date.now(),
        },
      ]);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, messagesPath);
    }
  }, [user]);

  const clearChatError = useCallback(() => setChatError(null), []);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        messages,
        isSending,
        chatError,
        login,
        register,
        loginWithGoogle,
        logout,
        updateAccount,
        deleteAccount,
        sendMessage,
        resetChat,
        clearChatError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
