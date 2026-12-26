/**
 * # MyInfoScreen 테스트
 * ---
 * - 간단설명: 내 정보 없음/있음 상태 전환과 등록·수정 이동 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { MyInfoScreen } from '@/pages/my-info';
import { useProfileStore } from '@/entities/user';
import type { IProfileFields } from '@/shared/types';

/** 저장된 내 정보 */
const PROFILE: IProfileFields = {
  name: '보빈',
  gender: '여성',
  birthDate: '1996-03-02',
  mbti: 'ENFP',
  job: '직장인',
  datingStyle: '리드형',
};

describe('MyInfoScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    useProfileStore.getState().clear();
  });

  it('내 정보가 없으면 등록 안내를 보여준다', async () => {
    const { getByText } = await render(<MyInfoScreen />);

    expect(getByText('아직 등록된 내 정보가 없어요')).toBeTruthy();
    expect(getByText('내 정보 등록하기')).toBeTruthy();
  });

  it('등록 버튼을 누르면 1단계로 이동한다', async () => {
    const { getByText } = await render(<MyInfoScreen />);

    await fireEvent.press(getByText('내 정보 등록하기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('MyInfoStep1');
  });

  it('내 정보가 있으면 저장된 정보를 보여준다', async () => {
    useProfileStore.getState().setProfile(PROFILE);

    const { getByText, queryByText } = await render(<MyInfoScreen />);

    expect(getByText('보빈')).toBeTruthy();
    expect(getByText('ENFP')).toBeTruthy();
    expect(getByText('여성')).toBeTruthy();
    expect(getByText('직장인')).toBeTruthy();
    expect(getByText('리드형')).toBeTruthy();
    expect(queryByText('내 정보 등록하기')).toBeNull();
  });

  it('내 정보가 있으면 생년월일로 계산한 나이를 보여준다', async () => {
    useProfileStore.getState().setProfile(PROFILE);

    const { getByText } = await render(<MyInfoScreen />);

    expect(getByText(/^만 \d+세$/)).toBeTruthy();
  });

  it('수정 버튼을 누르면 기존 값과 함께 1단계로 이동한다', async () => {
    useProfileStore.getState().setProfile(PROFILE);

    const { getByText } = await render(<MyInfoScreen />);

    await fireEvent.press(getByText('정보 수정'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('MyInfoStep1', {
      draft: PROFILE,
    });
  });
});
