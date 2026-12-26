/**
 * # PartnerDetailScreen 테스트
 * ---
 * - 간단설명: 상대방 상세 정보 출력, 수정 이동, 삭제 dialog 동작 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PartnerDetailScreen } from '@/pages/partner-detail';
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

/** 상대방 1건을 등록하고 라우트 파라미터를 맞춘다 */
function setupPartner() {
  const partnerId = usePartnerStore.getState().add(INPUT);
  global.mockRoute.params = { partnerId };
  return partnerId;
}

describe('PartnerDetailScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    usePartnerStore.getState().clear();
  });

  it('등록된 상대방 정보를 보여준다', async () => {
    setupPartner();

    const { getByText } = await render(<PartnerDetailScreen />);

    expect(getByText('서연')).toBeTruthy();
    expect(getByText('ENFP')).toBeTruthy();
    expect(getByText('전문직')).toBeTruthy();
    expect(getByText('맞춤형')).toBeTruthy();
  });

  it('수정을 누르면 기존 값과 함께 추가 1단계로 이동한다', async () => {
    const partnerId = setupPartner();

    const { getByText } = await render(<PartnerDetailScreen />);

    await fireEvent.press(getByText('정보 수정'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'PartnerAddStep1',
      { partnerId, draft: { ...INPUT, id: partnerId } },
    );
  });

  it('삭제를 누르기 전에는 확인 dialog가 없다', async () => {
    setupPartner();

    const { queryByText } = await render(<PartnerDetailScreen />);

    expect(queryByText('상대방 정보를 삭제할까요?')).toBeNull();
  });

  it('삭제를 누르면 확인 dialog가 뜬다', async () => {
    setupPartner();

    const { getByText } = await render(<PartnerDetailScreen />);

    await fireEvent.press(getByText('정보 삭제'));

    expect(getByText('상대방 정보를 삭제할까요?')).toBeTruthy();
  });

  it('dialog에서 확인하면 목록에서 삭제되고 목록으로 돌아간다', async () => {
    const partnerId = setupPartner();

    const { getByText } = await render(<PartnerDetailScreen />);

    await fireEvent.press(getByText('정보 삭제'));
    await fireEvent.press(getByText('삭제'));

    expect(usePartnerStore.getState().findById(partnerId)).toBeUndefined();
    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('PartnerList');
  });

  it('dialog에서 취소하면 삭제되지 않는다', async () => {
    const partnerId = setupPartner();

    const { getByText, queryByText } = await render(<PartnerDetailScreen />);

    await fireEvent.press(getByText('정보 삭제'));
    await fireEvent.press(getByText('취소'));

    expect(usePartnerStore.getState().findById(partnerId)).toBeTruthy();
    expect(queryByText('상대방 정보를 삭제할까요?')).toBeNull();
  });

  it('상대방을 찾지 못하면 안내 문구를 보여준다', async () => {
    global.mockRoute.params = { partnerId: '없는-id' };

    const { getByText } = await render(<PartnerDetailScreen />);

    expect(getByText('상대방 정보를 찾을 수 없어요')).toBeTruthy();
  });
});
