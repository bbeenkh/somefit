/**
 * # ChatRoomScreen 테스트
 * ---
 * - 간단설명: 세션 연결, 전송 동작, 턴 표시, 10턴 종료 전환 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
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
    global.mockRoute.params = {};
    usePartnerStore.getState().clear();
    useSituationStore.getState().clear();
    useChatSessionStore.getState().clear();
  });

  it('상단에 대화 상대와 상황을 보여준다', async () => {
    setupSession();

    const { getByText } = await render(<ChatRoomScreen />);

    expect(getByText('서연')).toBeTruthy();
    expect(getByText('썸 2주차 · 카페')).toBeTruthy();
  });

  it('새 대화는 메시지 없이 0턴으로 시작한다', async () => {
    setupSession();

    const { getByText } = await render(<ChatRoomScreen />);

    expect(getByText(`0 / ${MAX_CHAT_TURN}턴`)).toBeTruthy();
  });

  it('빈 입력이면 전송되지 않는다', async () => {
    const sessionId = setupSession();

    const { getByText } = await render(<ChatRoomScreen />);

    await fireEvent.press(getByText('전송'));

    expect(
      useChatSessionStore.getState().findById(sessionId)?.messages,
    ).toEqual([]);
  });

  it('메시지를 전송하면 내 말풍선과 상대 응답이 쌓인다', async () => {
    const sessionId = setupSession();

    const { getByText, getByPlaceholderText } = await render(
      <ChatRoomScreen />,
    );

    await fireEvent.changeText(
      getByPlaceholderText('메시지를 입력하세요'),
      '안녕!',
    );
    await fireEvent.press(getByText('전송'));

    const session = useChatSessionStore.getState().findById(sessionId);
    expect(session?.messages).toHaveLength(2);
    expect(session?.messages[0]).toMatchObject({ text: '안녕!', mine: true });
    expect(session?.messages[1]?.mine).toBe(false);
    expect(getByText('안녕!')).toBeTruthy();
  });

  it('전송할 때마다 턴 수가 올라간다', async () => {
    setupSession();

    const { getByText, getByPlaceholderText } = await render(
      <ChatRoomScreen />,
    );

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

    const { getByText, queryByText, queryByPlaceholderText } = await render(
      <ChatRoomScreen />,
    );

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

    const { getByText } = await render(<ChatRoomScreen />);

    await fireEvent.press(getByText('결과 확인하기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('ChatResult', {
      sessionId,
    });
  });
});
