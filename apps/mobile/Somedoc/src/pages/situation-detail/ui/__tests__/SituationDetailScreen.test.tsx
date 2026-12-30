/**
 * # SituationDetailScreen 테스트
 * ---
 * - 간단설명: 상황 상세 출력, 수정 이동, 삭제 dialog 동작 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SituationDetailScreen } from '@/pages/situation-detail';
import { useSituationStore } from '@/entities/situation';

/** 테스트용 상황 입력값 */
const INPUT = { relationship: '썸 2주차', place: '카페' };

/** 상황 1건을 등록하고 라우트 파라미터를 맞춘다 */
function setupSituation() {
  const situationId = useSituationStore.getState().add(INPUT);
  global.mockRoute.params = { situationId };
  return situationId;
}

describe('SituationDetailScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    useSituationStore.getState().clear();
  });

  it('등록된 상황을 보여준다', async () => {
    setupSituation();

    const { getByText } = await render(<SituationDetailScreen />);

    expect(getByText('썸 2주차')).toBeTruthy();
    expect(getByText('카페')).toBeTruthy();
  });

  it('수정을 누르면 해당 상황의 작성 화면으로 이동한다', async () => {
    const situationId = setupSituation();

    const { getByText } = await render(<SituationDetailScreen />);

    await fireEvent.press(getByText('상황 수정'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'SituationForm',
      { situationId },
    );
  });

  it('삭제를 누르면 확인 dialog가 뜬다', async () => {
    setupSituation();

    const { getByText, queryByText } = await render(<SituationDetailScreen />);

    expect(queryByText('상황을 삭제할까요?')).toBeNull();

    await fireEvent.press(getByText('상황 삭제'));

    expect(getByText('상황을 삭제할까요?')).toBeTruthy();
  });

  it('dialog에서 확인하면 목록에서 삭제되고 목록으로 돌아간다', async () => {
    const situationId = setupSituation();

    const { getByText } = await render(<SituationDetailScreen />);

    await fireEvent.press(getByText('상황 삭제'));
    await fireEvent.press(getByText('삭제'));

    expect(useSituationStore.getState().findById(situationId)).toBeUndefined();
    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'SituationList',
    );
  });

  it('dialog에서 취소하면 삭제되지 않는다', async () => {
    const situationId = setupSituation();

    const { getByText } = await render(<SituationDetailScreen />);

    await fireEvent.press(getByText('상황 삭제'));
    await fireEvent.press(getByText('취소'));

    expect(useSituationStore.getState().findById(situationId)).toBeTruthy();
  });

  it('상황을 찾지 못하면 안내 문구를 보여준다', async () => {
    global.mockRoute.params = { situationId: '없는-id' };

    const { getByText } = await render(<SituationDetailScreen />);

    expect(getByText('상황 정보를 찾을 수 없어요')).toBeTruthy();
  });
});
