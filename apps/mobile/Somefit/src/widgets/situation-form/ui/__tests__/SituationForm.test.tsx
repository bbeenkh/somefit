/**
 * # 상황 입력 폼 위젯 테스트
 * ---
 * - 간단설명: 관계 단계·장소 선택과 제출값 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SituationForm } from '../SituationForm';

describe('SituationForm', () => {
  it('안내 문구와 관계 단계·장소 선택지를 보여준다', async () => {
    const { getByText } = await render(
      <SituationForm
        guideMessage="어떤 상황에서 대화할까요?"
        ctaLabel="상황 저장"
        onSubmit={jest.fn()}
      />,
    );

    expect(getByText('어떤 상황에서 대화할까요?')).toBeTruthy();
    expect(getByText('첫 소개팅')).toBeTruthy();
    expect(getByText('권태기')).toBeTruthy();
    expect(getByText('카페')).toBeTruthy();
    expect(getByText('메신저')).toBeTruthy();
  });

  it('관계와 장소를 모두 고르기 전에는 제출할 수 없다', async () => {
    const onSubmit = jest.fn();
    const { getByText, getByLabelText } = await render(
      <SituationForm
        guideMessage="어떤 상황에서 대화할까요?"
        ctaLabel="상황 저장"
        onSubmit={onSubmit}
      />,
    );

    await fireEvent.press(getByLabelText('카페 선택'));
    await fireEvent.press(getByText('상황 저장'));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('둘 다 고르고 제출하면 선택값을 넘긴다', async () => {
    const onSubmit = jest.fn();
    const { getByText, getByLabelText } = await render(
      <SituationForm
        guideMessage="어떤 상황에서 대화할까요?"
        ctaLabel="상황 저장"
        onSubmit={onSubmit}
      />,
    );

    await fireEvent.press(getByLabelText('썸 2주차 선택'));
    await fireEvent.press(getByLabelText('카페 선택'));
    await fireEvent.press(getByText('상황 저장'));

    expect(onSubmit).toHaveBeenCalledWith({
      relationship: '썸 2주차',
      place: '카페',
    });
  });

  it('initial을 주면 기존 선택이 채워진 채로 시작한다', async () => {
    const onSubmit = jest.fn();
    const { getByText, getByLabelText } = await render(
      <SituationForm
        guideMessage="상황을 수정해 주세요"
        ctaLabel="상황 수정"
        initial={{ relationship: '권태기', place: '식당' }}
        onSubmit={onSubmit}
      />,
    );

    expect(getByLabelText('권태기 선택').props.accessibilityState).toEqual({
      selected: true,
    });

    await fireEvent.press(getByText('상황 수정'));

    expect(onSubmit).toHaveBeenCalledWith({
      relationship: '권태기',
      place: '식당',
    });
  });
});
