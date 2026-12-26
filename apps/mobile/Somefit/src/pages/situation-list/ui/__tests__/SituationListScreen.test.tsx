/**
 * # SituationListScreen 테스트
 * ---
 * - 간단설명: 상황 목록의 빈 상태/목록 상태와 추가·상세 이동 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SituationListScreen } from '@/pages/situation-list';
import { useSituationStore } from '@/entities/situation';

/** 테스트용 상황 입력값 */
const INPUT = { relationship: '썸 2주차', place: '카페' };

describe('SituationListScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    useSituationStore.getState().clear();
  });

  it('등록된 상황이 없으면 안내 카드와 등록 버튼을 보여준다', async () => {
    const { getByText } = await render(<SituationListScreen />);

    expect(getByText('등록된 상황 0개')).toBeTruthy();
    expect(getByText('아직 등록된 정보가 없어요')).toBeTruthy();
    expect(getByText('상황 등록하기')).toBeTruthy();
  });

  it('등록된 상황이 있으면 관계 단계와 장소를 카드로 보여준다', async () => {
    useSituationStore.getState().add(INPUT);

    const { getByText, queryByText } = await render(<SituationListScreen />);

    expect(getByText('등록된 상황 1개')).toBeTruthy();
    expect(getByText('썸 2주차')).toBeTruthy();
    expect(getByText('카페')).toBeTruthy();
    expect(queryByText('아직 등록된 정보가 없어요')).toBeNull();
  });

  it('우측 상단 추가 버튼을 누르면 상황 작성으로 이동한다', async () => {
    useSituationStore.getState().add(INPUT);

    const { getByLabelText } = await render(<SituationListScreen />);

    await fireEvent.press(getByLabelText('상황 추가하기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'SituationForm',
    );
  });

  it('목록 항목을 누르면 상세로 이동한다', async () => {
    const situationId = useSituationStore.getState().add(INPUT);

    const { getByLabelText } = await render(<SituationListScreen />);

    await fireEvent.press(getByLabelText('썸 2주차 · 카페 상세 보기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'SituationDetail',
      { situationId },
    );
  });
});
