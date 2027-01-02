import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MAX_CHAT_TURN } from '@somedoc/schemas';
import { STORAGE_KEYS, createId, encryptedStateStorage } from '@/shared/lib';
import type {
  IChatMessageItem,
  IChatSession,
} from '../types/chatSession.types';

/**
 * 한 대화에서 주고받을 수 있는 최대 턴 수 (내 메시지 기준)
 * - 서버 히스토리 상한과 같은 값을 써야 해서 @somedoc/schemas에 두고 여기서는 재노출만 한다
 */
export { MAX_CHAT_TURN };

/**
 * # formatMessageTime
 * ---
 * - 간단설명: 말풍선에 표시할 시각 문구를 만든다 (예: '오후 3:18')
 * - 제약사항 및 특이사항:
 *   - Intl 구현 차이를 타지 않도록 직접 계산한다
 * ---
 * @param date 기준 시각
 */
function formatMessageTime(date: Date): string {
  const hours = date.getHours();
  const meridiem = hours < 12 ? '오전' : '오후';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${meridiem} ${hour12}:${minutes}`;
}

/**
 * 대화 세션 상태 인터페이스
 */
interface IChatSessionState {
  /** 생성된 세션들 (id → 세션) */
  sessions: Record<string, IChatSession>;
  /** 가장 마지막에 만든 세션 id (홈의 최근 결과용) */
  lastSessionId: string | null;
  /** 상대·상황 조합으로 새 세션을 만들고 id를 돌려준다 */
  createSession: (partnerId: string, situationId: string) => string;
  /** 메시지를 세션에 덧붙인다 (완료된 세션에는 추가되지 않는다) */
  appendMessage: (
    sessionId: string,
    message: Pick<IChatMessageItem, 'text' | 'mine'>,
  ) => void;
  /** 마지막 메시지를 되돌린다 (전송 실패 취소용) */
  cancelLastMessage: (sessionId: string) => void;
  /** 메시지와 턴만 초기화한다 (다시 시도) */
  reset: (sessionId: string) => void;
  /** 모든 세션 삭제 */
  clear: () => void;
  /** id로 세션 1건 조회 */
  findById: (id: string) => IChatSession | undefined;
}

/**
 * # useChatSessionStore
 * ---
 * - 간단설명: 대화 세션(메시지·턴·종료 여부)을 보관하는 스토어
 * - 제약사항 및 특이사항:
 *   - 내 메시지를 보낼 때만 턴이 오르고, 10턴에 도달하면 자동으로 종료 상태가 된다
 *   - 종료된 세션에는 메시지를 더 추가할 수 없다
 *   - 전송이 실패하면 cancelLastMessage로 마지막 메시지와 턴을 되돌린다
 *   - 캐릭터 반응·채점은 이 스토어의 책임이 아니다 (별도 티켓)
 *   - 암호화 저장소(iOS Keychain / Android EncryptedSharedPreferences)에 영속화된다
 * ---
 * @example
 * const sessionId = useChatSessionStore.getState().createSession(partnerId, situationId);
 */
export const useChatSessionStore = create<IChatSessionState>()(
  persist(
    (set, get) => ({
      sessions: {},
      lastSessionId: null,

      createSession: (partnerId, situationId) => {
        const id = createId();

        set(state => ({
          sessions: {
            ...state.sessions,
            [id]: {
              id,
              partnerId,
              situationId,
              messages: [],
              turn: 0,
              completed: false,
            },
          },
          lastSessionId: id,
        }));

        return id;
      },

      appendMessage: (sessionId, message) => {
        const session = get().sessions[sessionId];
        if (!session) return;
        // 턴을 다 쓰면 내 메시지만 막는다. 마지막 턴의 상대 응답은 들어와야 한다
        if (message.mine && session.turn >= MAX_CHAT_TURN) return;

        const turn = message.mine ? session.turn + 1 : session.turn;

        set(state => ({
          sessions: {
            ...state.sessions,
            [sessionId]: {
              ...session,
              messages: [
                ...session.messages,
                {
                  ...message,
                  id: createId(),
                  time: formatMessageTime(new Date()),
                },
              ],
              turn,
              completed: turn >= MAX_CHAT_TURN,
            },
          },
        }));
      },

      cancelLastMessage: sessionId => {
        const session = get().sessions[sessionId];
        if (!session) return;

        const last = session.messages[session.messages.length - 1];
        if (!last) return;

        // 턴을 올린 건 내 메시지뿐이므로 되돌릴 때도 내 메시지만 내린다
        const turn = last.mine ? session.turn - 1 : session.turn;

        set(state => ({
          sessions: {
            ...state.sessions,
            [sessionId]: {
              ...session,
              messages: session.messages.slice(0, -1),
              turn,
              completed: turn >= MAX_CHAT_TURN,
            },
          },
        }));
      },

      reset: sessionId => {
        const session = get().sessions[sessionId];
        if (!session) return;

        set(state => ({
          sessions: {
            ...state.sessions,
            [sessionId]: {
              ...session,
              messages: [],
              turn: 0,
              completed: false,
            },
          },
        }));
      },

      clear: () => set({ sessions: {}, lastSessionId: null }),

      findById: id => get().sessions[id],
    }),
    {
      // ponytail: 세션을 전량 저장한다. 대화가 쌓이면 Keychain 쓰기가 느려지므로
      // 체감될 만큼 느려지면 partialize로 최근 N개만 남긴다
      name: STORAGE_KEYS.chatSessions,
      storage: createJSONStorage(() => encryptedStateStorage),
    },
  ),
);
