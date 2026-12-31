import { useChatSessionStore, MAX_CHAT_TURN } from '../chatSessionStore';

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
