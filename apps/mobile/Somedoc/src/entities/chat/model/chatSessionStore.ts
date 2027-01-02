import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MAX_CHAT_TURN } from '@somedoc/schemas';
import { GRADE_MIN_SCORE, clampChatScore } from '@somedoc/enums';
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
 * # getSessionScore
 * ---
 * - 간단설명: 세션의 누적 점수를 돌려준다
 * - 제약사항 및 특이사항:
 *   - 점수가 들어오기 전에 저장된 세션에는 score·startScore가 없다. 읽는 쪽마다
 *     폴백을 흩뿌리지 않도록 여기 한 곳에서 처리한다
 *   - 옛 세션은 시작값을 알 수 없으므로 중간 등급 점수로 본다. 없던 기록을 최하
 *     등급으로 단정하지 않는다
 * ---
 * @param session 대화 세션 (없으면 중간 등급 점수)
 * ---
 * @example
 * getSessionScore(session) // 52
 */
export function getSessionScore(session?: IChatSession): number {
  return clampChatScore(
    session?.score ?? session?.startScore ?? GRADE_MIN_SCORE.neutral,
  );
}

/**
 * 대화 세션 상태 인터페이스
 */
interface IChatSessionState {
  /** 생성된 세션들 (id → 세션) */
  sessions: Record<string, IChatSession>;
  /** 가장 마지막에 만든 세션 id (홈의 최근 결과용) */
  lastSessionId: string | null;
  /**
   * 상대·상황 조합으로 새 세션을 만들고 id를 돌려준다
   * - startScore를 주지 않으면 중간 등급 점수에서 시작한다
   */
  createSession: (
    partnerId: string,
    situationId: string,
    startScore?: number,
  ) => string;
  /** 메시지를 세션에 덧붙인다 (완료된 세션에는 추가되지 않는다) */
  appendMessage: (
    sessionId: string,
    message: Pick<IChatMessageItem, 'text' | 'mine'> &
      Partial<Pick<IChatMessageItem, 'score'>>,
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
 *   - 점수는 상대 응답에 실려 오는 증감분을 더해 누적한다. 등급 판정은 결과 화면이 한다
 *   - 암호화 저장소(iOS Keychain / Android EncryptedSharedPreferences)에 영속화된다
 * ---
 * @example
 * const start = RELATIONSHIP_START_SCORE[situation.relationship];
 * const sessionId = useChatSessionStore.getState().createSession(partnerId, situationId, start);
 */
export const useChatSessionStore = create<IChatSessionState>()(
  persist(
    (set, get) => ({
      sessions: {},
      lastSessionId: null,

      createSession: (partnerId, situationId, startScore) => {
        const id = createId();
        const start = clampChatScore(startScore ?? GRADE_MIN_SCORE.neutral);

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
              startScore: start,
              score: start,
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
        const delta = message.score ?? 0;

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
              score: clampChatScore(getSessionScore(session) + delta),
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
              score: clampChatScore(
                getSessionScore(session) - (last.score ?? 0),
              ),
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
              score: session.startScore ?? getSessionScore(session),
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
