/**
 * # SituationFormScreen 테스트
 * ---
 * - 간단설명: 상황 추가/수정과 대화 플로우에서의 '새 상황 만들기' 동작 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SituationFormScreen } from '@/pages/situation-form';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore } from '@/entities/chat';

/** 폼을 채우고 제출한다 */
async function fillAndSubmit(
  utils: Awaited<ReturnType<typeof render>>,
  ctaLabel: string,
) {
  await fireEvent.press(utils.getByLabelText('썸 2주차 선택'));
  await fireEvent.press(utils.getByLabelText('카페 선택'));
  await fireEvent.press(utils.getByText(ctaLabel));
}

describe('SituationFormScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    useSituationStore.getState().clear();
    useChatSessionStore.getState().clear();
  });

  it('새로 만들면 목록에 추가되고 목록으로 돌아간다', async () => {
    const utils = await render(<SituationFormScreen />);

    await fillAndSubmit(utils, '상황 저장');

    expect(useSituationStore.getState().situations).toHaveLength(1);
    expect(useSituationStore.getState().situations[0]).toMatchObject({
      relationship: '썸 2주차',
      place: '카페',
    });
    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'SituationList',
    );
  });

  it('수정 진입이면 기존 값이 채워진다', async () => {
    const situationId = useSituationStore
      .getState()
      .add({ relationship: '권태기', place: '식당' });
    global.mockRoute.params = { situationId };

    const { getByLabelText } = await render(<SituationFormScreen />);

    expect(getByLabelText('권태기 선택').props.accessibilityState).toEqual({
      selected: true,
    });
  });

  it('수정 후 저장하면 교체되고 상세로 돌아간다', async () => {
    const situationId = useSituationStore
      .getState()
      .add({ relationship: '권태기', place: '식당' });
    global.mockRoute.params = { situationId };

    const utils = await render(<SituationFormScreen />);
    await fillAndSubmit(utils, '수정 완료');

    expect(useSituationStore.getState().situations).toHaveLength(1);
    expect(useSituationStore.getState().findById(situationId)).toMatchObject({
      relationship: '썸 2주차',
      place: '카페',
    });
    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'SituationDetail',
      { situationId },
    );
  });

  it('대화 플로우에서 만들면 상황을 저장하고 바로 대화를 시작한다', async () => {
    global.mockRoute.params = { partnerId: 'p1' };

    const utils = await render(<SituationFormScreen />);
    await fillAndSubmit(utils, '대화 시작하기');

    const [situation] = useSituationStore.getState().situations;
    const sessionId = useChatSessionStore.getState().lastSessionId;

    expect(situation).toBeTruthy();
    expect(sessionId).toBeTruthy();
    expect(useChatSessionStore.getState().findById(sessionId!)).toMatchObject({
      partnerId: 'p1',
      situationId: situation!.id,
    });
    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('ChatRoom', {
      sessionId,
    });
  });
});
