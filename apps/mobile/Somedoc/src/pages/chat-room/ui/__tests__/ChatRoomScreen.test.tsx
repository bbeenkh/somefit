/**
 * # ChatRoomScreen 테스트
 * ---
 * - 간단설명: 세션 연결, 전송 동작(서버 응답), 턴 표시, 10턴 종료 전환 검증
 * - 제약사항 및 특이사항:
 *   - /api/chat 호출은 global.fetch를 목으로 대체한다
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ChatRoomScreen } from '@/pages/chat-room';
import { usePartnerStore } from '@/entities/partner';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore, MAX_CHAT_TURN } from '@/entities/chat';
import type { IProfileFields } from '@/shared/types';

/** 테스트용 상대방 */
const PARTNER: IProfileFields = {
  name: '서연',
  gender: '여성',
  birthDate: '1997-07-11',
  mbti: 'ENFP',
  job: '전문직',
  datingStyle: '맞춤형',
};

/** 재시도 없이 즉시 실패하는 테스트용 QueryClient로 감싸 렌더한다 */
function renderScreen() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <ChatRoomScreen />
    </QueryClientProvider>,
  );
}

/** /api/chat 성공 응답을 흉내낸다 */
function mockReply(content: string) {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      status: 200,
      json: () =>
        Promise.resolve({
          success: true,
          data: { message: { role: 'model', content } },
        }),
    }),
  ) as unknown as typeof fetch;
}

/** 상대방 + 상황 + 세션을 만들고 라우트 파라미터를 맞춘다 */
function setupSession() {
  const partnerId = usePartnerStore.getState().add(PARTNER);
  const situationId = useSituationStore
    .getState()
    .add({ relationship: '썸 2주차', place: '카페' });
  const sessionId = useChatSessionStore
    .getState()
    .createSession(partnerId, situationId);
  global.mockRoute.params = { sessionId };
  return sessionId;
}

describe('ChatRoomScreen', () => {
  beforeEach(() => {
    mockReply('오늘 카페 분위기 좋다');
    global.mockRoute.params = {};
    usePartnerStore.getState().clear();
    useSituationStore.getState().clear();
    useChatSessionStore.getState().clear();
  });

  it('상단에 대화 상대와 상황을 보여준다', async () => {
    setupSession();

    const { getByText } = await renderScreen();

    expect(getByText('서연')).toBeTruthy();
    expect(getByText('썸 2주차 · 카페')).toBeTruthy();
  });

  it('새 대화는 메시지 없이 0턴으로 시작한다', async () => {
    setupSession();

    const { getByText } = await renderScreen();

    expect(getByText(`0 / ${MAX_CHAT_TURN}턴`)).toBeTruthy();
  });

  it('빈 입력이면 전송되지 않는다', async () => {
    const sessionId = setupSession();

    const { getByText } = await renderScreen();

    await fireEvent.press(getByText('전송'));

    expect(
      useChatSessionStore.getState().findById(sessionId)?.messages,
    ).toEqual([]);
  });

  it('메시지를 전송하면 내 말풍선과 서버 응답이 쌓인다', async () => {
    const sessionId = setupSession();

    const { getByText, getByPlaceholderText } = await renderScreen();

    await fireEvent.changeText(
      getByPlaceholderText('메시지를 입력하세요'),
      '안녕!',
    );
    await fireEvent.press(getByText('전송'));

    await waitFor(() => {
      expect(
        useChatSessionStore.getState().findById(sessionId)?.messages,
      ).toHaveLength(2);
    });

    const session = useChatSessionStore.getState().findById(sessionId);
    expect(session?.messages[0]).toMatchObject({ text: '안녕!', mine: true });
    expect(session?.messages[1]).toMatchObject({
      text: '오늘 카페 분위기 좋다',
      mine: false,
    });
    expect(getByText('안녕!')).toBeTruthy();
  });

  it('상대·상황 정보를 담아 /api/chat에 요청한다', async () => {
    setupSession();

    const { getByText, getByPlaceholderText } = await renderScreen();

    await fireEvent.changeText(
      getByPlaceholderText('메시지를 입력하세요'),
      '안녕!',
    );
    await fireEvent.press(getByText('전송'));

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());

    const [url, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(url).toContain('/api/chat');
    expect(JSON.parse(init.body)).toMatchObject({
      messages: [{ role: 'user', content: '안녕!' }],
      context: {
        partner: { name: '서연', mbti: 'ENFP' },
        relationship: '썸 2주차',
        place: '카페',
      },
    });
  });

  it('응답을 받지 못하면 안내 문구를 보여준다', async () => {
    const sessionId = setupSession();
    global.fetch = jest.fn(() =>
      Promise.reject(new Error('network error')),
    ) as unknown as typeof fetch;

    const { getByText, getByPlaceholderText, findByText } =
      await renderScreen();

    await fireEvent.changeText(
      getByPlaceholderText('메시지를 입력하세요'),
      '안녕!',
    );
    await fireEvent.press(getByText('전송'));

    expect(
      await findByText('답장을 받지 못했어요. 다시 보내보세요.'),
    ).toBeTruthy();
    expect(
      useChatSessionStore.getState().findById(sessionId)?.messages,
    ).toHaveLength(1);
  });

  it('전송할 때마다 턴 수가 올라간다', async () => {
    setupSession();

    const { getByText, getByPlaceholderText } = await renderScreen();

    await fireEvent.changeText(
      getByPlaceholderText('메시지를 입력하세요'),
      '안녕!',
    );
    await fireEvent.press(getByText('전송'));

    expect(getByText(`1 / ${MAX_CHAT_TURN}턴`)).toBeTruthy();
  });

  it('10턴을 채우면 입력창 대신 결과 확인 버튼이 나온다', async () => {
    const sessionId = setupSession();
    for (let i = 0; i < MAX_CHAT_TURN; i += 1) {
      useChatSessionStore
        .getState()
        .appendMessage(sessionId, { text: `내 말 ${i}`, mine: true });
    }

    const { getByText, queryByText, queryByPlaceholderText } =
      await renderScreen();

    expect(queryByPlaceholderText('메시지를 입력하세요')).toBeNull();
    expect(queryByText('전송')).toBeNull();
    expect(getByText('결과 확인하기')).toBeTruthy();
  });

  it('결과 확인을 누르면 결과 화면으로 이동한다', async () => {
    const sessionId = setupSession();
    for (let i = 0; i < MAX_CHAT_TURN; i += 1) {
      useChatSessionStore
        .getState()
        .appendMessage(sessionId, { text: `내 말 ${i}`, mine: true });
    }

    const { getByText } = await renderScreen();

    await fireEvent.press(getByText('결과 확인하기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('ChatResult', {
      sessionId,
    });
  });
});
