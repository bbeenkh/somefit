import {
  CHAT_SCORE_MAX,
  CHAT_SCORE_MIN,
  GRADE_MIN_SCORE,
} from '@somedoc/enums';
import {
  useChatSessionStore,
  getSessionScore,
  MAX_CHAT_TURN,
} from '../chatSessionStore';

/** 10턴을 채운다 (사용자 메시지 + 상대 응답 1쌍 = 1턴) */
function playUntilCompleted(sessionId: string) {
  for (let i = 0; i < MAX_CHAT_TURN; i += 1) {
    useChatSessionStore
      .getState()
      .appendMessage(sessionId, { text: `내 말 ${i}`, mine: true });
    useChatSessionStore
      .getState()
      .appendMessage(sessionId, { text: `상대 말 ${i}`, mine: false });
  }
}

describe('useChatSessionStore', () => {
  beforeEach(() => {
    useChatSessionStore.getState().clear();
  });

  it('createSession하면 세션이 만들어지고 id를 돌려준다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');

    expect(useChatSessionStore.getState().findById(id)?.partnerId).toBe('p1');
    expect(useChatSessionStore.getState().findById(id)?.situationId).toBe('s1');
  });

  it('새 세션의 메시지는 비어 있고 턴은 0이다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');
    const session = useChatSessionStore.getState().findById(id);

    expect(session?.messages).toEqual([]);
    expect(session?.turn).toBe(0);
    expect(session?.completed).toBe(false);
  });

  it('appendMessage하면 메시지가 쌓인다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '안녕', mine: true });

    const [message] = useChatSessionStore.getState().findById(id)!.messages;
    expect(message?.text).toBe('안녕');
    expect(message?.id).toBeTruthy();
    expect(message?.time).toBeTruthy();
  });

  it('내 메시지를 보내면 턴이 1 오른다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '안녕', mine: true });

    expect(useChatSessionStore.getState().findById(id)?.turn).toBe(1);
  });

  it('상대 응답은 턴을 올리지 않는다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '안녕', mine: true });
    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '반가워', mine: false });

    expect(useChatSessionStore.getState().findById(id)?.turn).toBe(1);
  });

  it('10턴에 도달하면 세션이 완료 상태가 된다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');

    playUntilCompleted(id);

    expect(useChatSessionStore.getState().findById(id)?.turn).toBe(
      MAX_CHAT_TURN,
    );
    expect(useChatSessionStore.getState().findById(id)?.completed).toBe(true);
  });

  it('10턴을 다 쓰면 내 메시지를 더 보낼 수 없다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');
    playUntilCompleted(id);
    const countBefore = useChatSessionStore.getState().findById(id)!.messages
      .length;

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '한 마디 더', mine: true });

    expect(useChatSessionStore.getState().findById(id)!.messages).toHaveLength(
      countBefore,
    );
  });

  it('마지막 턴의 상대 응답은 들어간다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');
    for (let i = 0; i < MAX_CHAT_TURN; i += 1) {
      useChatSessionStore
        .getState()
        .appendMessage(id, { text: `내 말 ${i}`, mine: true });
    }

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '마지막 응답', mine: false });

    const { messages } = useChatSessionStore.getState().findById(id)!;
    expect(messages[messages.length - 1]?.text).toBe('마지막 응답');
  });

  describe('AC-2 채팅 취소', () => {
    it('취소하면 마지막 메시지가 사라지고 턴이 되돌아간다', () => {
      const id = useChatSessionStore.getState().createSession('p1', 's1');
      useChatSessionStore
        .getState()
        .appendMessage(id, { text: '안녕', mine: true });

      useChatSessionStore.getState().cancelLastMessage(id);

      const session = useChatSessionStore.getState().findById(id);
      expect(session?.messages).toEqual([]);
      expect(session?.turn).toBe(0);
    });

    it('상대 메시지를 취소해도 턴은 줄지 않는다', () => {
      const id = useChatSessionStore.getState().createSession('p1', 's1');
      useChatSessionStore
        .getState()
        .appendMessage(id, { text: '안녕', mine: true });
      useChatSessionStore
        .getState()
        .appendMessage(id, { text: '반가워', mine: false });

      useChatSessionStore.getState().cancelLastMessage(id);

      expect(useChatSessionStore.getState().findById(id)?.turn).toBe(1);
    });

    it('메시지가 없으면 취소해도 아무 일도 일어나지 않는다', () => {
      const id = useChatSessionStore.getState().createSession('p1', 's1');

      useChatSessionStore.getState().cancelLastMessage(id);

      const session = useChatSessionStore.getState().findById(id);
      expect(session?.messages).toEqual([]);
      expect(session?.turn).toBe(0);
    });
  });

  describe('AC-4 마지막 턴 실패', () => {
    it('마지막 턴을 취소하면 종료 상태가 풀린다', () => {
      const id = useChatSessionStore.getState().createSession('p1', 's1');
      playUntilCompleted(id);

      useChatSessionStore.getState().cancelLastMessage(id);

      expect(useChatSessionStore.getState().findById(id)?.completed).toBe(true);

      useChatSessionStore.getState().cancelLastMessage(id);

      const session = useChatSessionStore.getState().findById(id);
      expect(session?.turn).toBe(MAX_CHAT_TURN - 1);
      expect(session?.completed).toBe(false);
    });
  });

  it('reset하면 메시지와 턴이 초기화되고 상대·상황은 유지된다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');
    playUntilCompleted(id);

    useChatSessionStore.getState().reset(id);

    const session = useChatSessionStore.getState().findById(id);
    expect(session?.messages).toEqual([]);
    expect(session?.turn).toBe(0);
    expect(session?.completed).toBe(false);
    expect(session?.partnerId).toBe('p1');
    expect(session?.situationId).toBe('s1');
  });

  it('clear하면 모든 세션이 비워진다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');

    useChatSessionStore.getState().clear();

    expect(useChatSessionStore.getState().findById(id)).toBeUndefined();
    expect(useChatSessionStore.getState().lastSessionId).toBeNull();
  });
});

describe('누적 점수', () => {
  beforeEach(() => {
    useChatSessionStore.getState().clear();
  });

  it('시작값을 주면 그 점수에서 시작한다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1', 45);
    const session = useChatSessionStore.getState().findById(id);

    expect(session?.startScore).toBe(45);
    expect(getSessionScore(session)).toBe(45);
  });

  it('시작값을 주지 않으면 중간 등급 점수에서 시작한다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1');

    expect(getSessionScore(useChatSessionStore.getState().findById(id))).toBe(
      GRADE_MIN_SCORE.neutral,
    );
  });

  it('상대 응답에 실려 온 점수를 누적한다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1', 50);

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '안녕', mine: true });
    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '안녕!', mine: false, score: 5 });
    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '뭐해', mine: true });
    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '바빠', mine: false, score: -2 });

    expect(getSessionScore(useChatSessionStore.getState().findById(id))).toBe(
      53,
    );
  });

  it('점수가 없는 메시지는 누적 점수를 바꾸지 않는다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1', 50);

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '안녕', mine: true });

    expect(getSessionScore(useChatSessionStore.getState().findById(id))).toBe(
      50,
    );
  });

  it('누적 점수는 상한을 넘지 않는다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1', 95);

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '최고야', mine: false, score: 50 });

    expect(getSessionScore(useChatSessionStore.getState().findById(id))).toBe(
      CHAT_SCORE_MAX,
    );
  });

  it('누적 점수는 하한 아래로 내려가지 않는다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1', 5);

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '최악이야', mine: false, score: -50 });

    expect(getSessionScore(useChatSessionStore.getState().findById(id))).toBe(
      CHAT_SCORE_MIN,
    );
  });

  it('cancelLastMessage하면 그 메시지가 더한 점수도 되돌린다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1', 50);

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '좋아', mine: false, score: 7 });
    expect(getSessionScore(useChatSessionStore.getState().findById(id))).toBe(
      57,
    );

    useChatSessionStore.getState().cancelLastMessage(id);

    expect(getSessionScore(useChatSessionStore.getState().findById(id))).toBe(
      50,
    );
  });

  it('reset하면 점수가 시작값으로 돌아간다', () => {
    const id = useChatSessionStore.getState().createSession('p1', 's1', 20);

    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '안녕', mine: true });
    useChatSessionStore
      .getState()
      .appendMessage(id, { text: '반가워', mine: false, score: 9 });

    useChatSessionStore.getState().reset(id);

    expect(getSessionScore(useChatSessionStore.getState().findById(id))).toBe(
      20,
    );
  });
});

describe('getSessionScore', () => {
  it('세션이 없으면 중간 등급 점수를 돌려준다', () => {
    expect(getSessionScore(undefined)).toBe(GRADE_MIN_SCORE.neutral);
  });

  it('점수가 없는 옛 세션은 중간 등급 점수로 본다', () => {
    expect(
      getSessionScore({
        id: 'old',
        partnerId: 'p1',
        situationId: 's1',
        messages: [],
        turn: 0,
        completed: true,
      }),
    ).toBe(GRADE_MIN_SCORE.neutral);
  });
});
