/**
 * # PartnerListScreen 테스트
 * ---
 * - 간단설명: 상대방 목록의 빈 상태/목록 상태, 추가·상세 이동, 선택 모드 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PartnerListScreen } from '../PartnerListScreen';
import { usePartnerStore } from '@/entities/partner';
import type { IProfileFields } from '@/shared/types';

/** 테스트용 상대방 입력값 */
const INPUT: IProfileFields = {
  name: '서연',
  gender: '여성',
  birthDate: '1997-07-11',
  mbti: 'ENFP',
  job: '전문직',
  datingStyle: '맞춤형',
};

describe('PartnerListScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    usePartnerStore.getState().clear();
  });

  it('등록된 상대방이 없으면 안내 카드와 등록 버튼을 보여준다', async () => {
    const { getByText } = await render(<PartnerListScreen />);

    expect(getByText('등록된 상대방 0명')).toBeTruthy();
    expect(getByText('아직 등록된 정보가 없어요')).toBeTruthy();
    expect(getByText('상대방 정보 등록하기')).toBeTruthy();
  });

  it('등록된 상대방이 있으면 이름과 MBTI를 카드로 보여준다', async () => {
    usePartnerStore.getState().add(INPUT);

    const { getByText, queryByText } = await render(<PartnerListScreen />);

    expect(getByText('등록된 상대방 1명')).toBeTruthy();
    expect(getByText('서연')).toBeTruthy();
    expect(getByText('ENFP')).toBeTruthy();
    expect(queryByText('아직 등록된 정보가 없어요')).toBeNull();
  });

  it('상대방이 늘면 인원수도 늘어난다', async () => {
    usePartnerStore.getState().add(INPUT);
    usePartnerStore.getState().add({ ...INPUT, name: '지후' });

    const { getByText } = await render(<PartnerListScreen />);

    expect(getByText('등록된 상대방 2명')).toBeTruthy();
  });

  it('등록 버튼을 누르면 추가 1단계로 이동한다', async () => {
    const { getByText } = await render(<PartnerListScreen />);

    await fireEvent.press(getByText('상대방 정보 등록하기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'PartnerAddStep1',
    );
  });

  it('우측 상단 추가 버튼을 누르면 추가 1단계로 이동한다', async () => {
    usePartnerStore.getState().add(INPUT);

    const { getByLabelText } = await render(<PartnerListScreen />);

    await fireEvent.press(getByLabelText('상대방 정보 추가하기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'PartnerAddStep1',
    );
  });

  it('목록 항목을 누르면 상세로 이동한다', async () => {
    const partnerId = usePartnerStore.getState().add(INPUT);

    const { getByLabelText } = await render(<PartnerListScreen />);

    await fireEvent.press(getByLabelText('서연 정보 보기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'PartnerDetail',
      { partnerId },
    );
  });

  it('선택 모드에서는 항목을 누르면 상황 선택으로 이동한다', async () => {
    const partnerId = usePartnerStore.getState().add(INPUT);
    global.mockRoute.params = { mode: 'select' };

    const { getByLabelText } = await render(<PartnerListScreen />);

    await fireEvent.press(getByLabelText('서연 선택'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('ChatContext', {
      partnerId,
    });
  });
});
