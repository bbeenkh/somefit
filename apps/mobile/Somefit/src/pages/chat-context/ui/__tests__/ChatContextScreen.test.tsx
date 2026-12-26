/**
 * # ChatContextScreen 테스트
 * ---
 * - 간단설명: 상황 불러오기/새로 만들기 분기와 대화 세션 생성 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ChatContextScreen } from '@/pages/chat-context';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore } from '@/entities/chat';

describe('ChatContextScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = { partnerId: 'p1' };
    useSituationStore.getState().clear();
    useChatSessionStore.getState().clear();
  });

  it('등록된 상황이 없으면 안내와 새로 만들기 버튼을 보여준다', async () => {
    const { getByText } = await render(<ChatContextScreen />);

    expect(getByText('불러올 상황이 없어요')).toBeTruthy();
    expect(getByText('새 상황 만들기')).toBeTruthy();
  });

  it('새로 만들기를 누르면 상대방 정보를 들고 상황 작성으로 이동한다', async () => {
    const { getByText } = await render(<ChatContextScreen />);

    await fireEvent.press(getByText('새 상황 만들기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'ChatSituationForm',
      { partnerId: 'p1' },
    );
  });

  it('등록된 상황을 불러오기 목록으로 보여준다', async () => {
    useSituationStore
      .getState()
      .add({ relationship: '썸 2주차', place: '카페' });

    const { getByText, queryByText } = await render(<ChatContextScreen />);

    expect(getByText('썸 2주차')).toBeTruthy();
    expect(getByText('카페')).toBeTruthy();
    expect(queryByText('불러올 상황이 없어요')).toBeNull();
  });

  it('상황을 고르면 세션이 만들어지고 대화 화면으로 이동한다', async () => {
    const situationId = useSituationStore
      .getState()
      .add({ relationship: '썸 2주차', place: '카페' });

    const { getByLabelText } = await render(<ChatContextScreen />);

    await fireEvent.press(getByLabelText('썸 2주차 · 카페 상황으로 대화 시작'));

    const sessionId = useChatSessionStore.getState().lastSessionId;
    expect(useChatSessionStore.getState().findById(sessionId!)).toMatchObject({
      partnerId: 'p1',
      situationId,
    });
    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('ChatRoom', {
      sessionId,
    });
  });
});
