/**
 * # ChatResultScreen 테스트
 * ---
 * - 간단설명: 세션 기반 상대·상황 표시와 다시 시도 동작 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ChatResultScreen } from '@/pages/chat-result';
import { usePartnerStore } from '@/entities/partner';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore } from '@/entities/chat';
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

/** 상대방 + 상황 + 메시지가 쌓인 세션을 만든다 */
function setupSession() {
  const partnerId = usePartnerStore.getState().add(PARTNER);
  const situationId = useSituationStore
    .getState()
    .add({ relationship: '썸 2주차', place: '카페' });
  const sessionId = useChatSessionStore
    .getState()
    .createSession(partnerId, situationId);
  useChatSessionStore
    .getState()
    .appendMessage(sessionId, { text: '안녕!', mine: true });
  global.mockRoute.params = { sessionId };
  return sessionId;
}

describe('ChatResultScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    usePartnerStore.getState().clear();
    useSituationStore.getState().clear();
    useChatSessionStore.getState().clear();
  });

  it('상단에 대화 상대와 상황을 보여준다', async () => {
    setupSession();

    const { getByText } = await render(<ChatResultScreen />);

    expect(getByText('채팅 결과')).toBeTruthy();
    expect(getByText('서연 · 썸 2주차 · 카페')).toBeTruthy();
    expect(getByText('서연과의 대화를 돌아봤어요')).toBeTruthy();
  });

  it('리포트 섹션을 보여준다', async () => {
    setupSession();

    const { getByText, queryByText } = await render(<ChatResultScreen />);

    expect(getByText('대화 요약')).toBeTruthy();
    expect(getByText('잘한 점')).toBeTruthy();
    expect(getByText('다음 대화 제안')).toBeTruthy();
    expect(getByText('한 줄 피드백')).toBeTruthy();
    expect(queryByText('AI 생성 결과 · 예시')).toBeNull();
  });

  it('다시 시도를 누르면 대화가 비워지고 대화 화면으로 돌아간다', async () => {
    const sessionId = setupSession();

    const { getByText } = await render(<ChatResultScreen />);

    await fireEvent.press(getByText('다시 시도'));

    const session = useChatSessionStore.getState().findById(sessionId);
    expect(session?.messages).toEqual([]);
    expect(session?.turn).toBe(0);
    expect(session?.partnerId).toBeTruthy();
    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('ChatRoom', {
      sessionId,
    });
  });

  it('세션을 찾지 못하면 안내 문구를 보여준다', async () => {
    global.mockRoute.params = { sessionId: '없는-id' };

    const { getByText } = await render(<ChatResultScreen />);

    expect(getByText('대화 결과를 찾을 수 없어요')).toBeTruthy();
  });
});
