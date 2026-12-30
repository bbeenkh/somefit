/**
 * # HomeScreen 테스트
 * ---
 * - 간단설명: 내 정보 요약/빈 상태, 대화 시작 가드, 최근 결과 카드 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { HomeScreen } from '@/pages/home';
import { useProfileStore } from '@/entities/user';
import { usePartnerStore } from '@/entities/partner';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore } from '@/entities/chat';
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

/** 상대방 입력값 */
const PARTNER: IProfileFields = { ...PROFILE, name: '서연', mbti: 'INFJ' };

describe('HomeScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    useProfileStore.getState().clear();
    usePartnerStore.getState().clear();
    useSituationStore.getState().clear();
    useChatSessionStore.getState().clear();
  });

  it('내 정보가 없으면 등록 안내 카드를 보여준다', async () => {
    const { getByText } = await render(<HomeScreen />);

    expect(getByText('아직 등록된 정보가 없어요')).toBeTruthy();
    expect(getByText('내 정보 등록하기')).toBeTruthy();
  });

  it('내 정보가 있으면 MBTI·성별·나이 요약을 보여준다', async () => {
    useProfileStore.getState().setProfile(PROFILE);

    const { getByText, queryByText } = await render(<HomeScreen />);

    expect(getByText('ENFP')).toBeTruthy();
    expect(getByText('여성')).toBeTruthy();
    expect(getByText(/^만 \d+세$/)).toBeTruthy();
    expect(queryByText('내 정보 등록하기')).toBeNull();
  });

  it('내 정보가 없으면 대화를 시작할 수 없다', async () => {
    usePartnerStore.getState().add(PARTNER);

    const { getByText } = await render(<HomeScreen />);

    expect(getByText('내 정보를 먼저 등록해 주세요.')).toBeTruthy();

    await fireEvent.press(getByText('대화 시작하기'));

    expect(global.mockNavigation.navigate).not.toHaveBeenCalled();
  });

  it('상대방이 없으면 대화를 시작할 수 없다', async () => {
    useProfileStore.getState().setProfile(PROFILE);

    const { getByText } = await render(<HomeScreen />);

    expect(getByText('상대방 정보를 1개 이상 등록해 주세요.')).toBeTruthy();

    await fireEvent.press(getByText('대화 시작하기'));

    expect(global.mockNavigation.navigate).not.toHaveBeenCalled();
  });

  it('내 정보와 상대방이 모두 있으면 상대 선택으로 이동한다', async () => {
    useProfileStore.getState().setProfile(PROFILE);
    usePartnerStore.getState().add(PARTNER);

    const { getByText } = await render(<HomeScreen />);

    await fireEvent.press(getByText('대화 시작하기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
      'ChatPartnerSelect',
    );
  });

  it('최근 대화가 있으면 결과 카드를 보여주고 누르면 결과로 이동한다', async () => {
    useProfileStore.getState().setProfile(PROFILE);
    const partnerId = usePartnerStore.getState().add(PARTNER);
    const situationId = useSituationStore
      .getState()
      .add({ relationship: '썸 2주차', place: '카페' });
    const sessionId = useChatSessionStore
      .getState()
      .createSession(partnerId, situationId);

    const { getByText, getByLabelText } = await render(<HomeScreen />);

    expect(getByText('INFJ · 서연')).toBeTruthy();
    expect(getByText('썸 2주차 · 카페')).toBeTruthy();

    await fireEvent.press(getByLabelText('최근 대화 결과 보기'));

    expect(global.mockNavigation.navigate).toHaveBeenCalledWith('ChatResult', {
      sessionId,
    });
  });
});
