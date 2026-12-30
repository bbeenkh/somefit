/**
 * # SettingsScreen 테스트
 * ---
 * - 간단설명: 테마 선택·데이터 초기화 경고·앱 정보 노출 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SettingsScreen } from '../SettingsScreen';
import { useProfileStore } from '@/entities/user';
import { usePartnerStore } from '@/entities/partner';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore } from '@/entities/chat';
import type { IProfileFields } from '@/shared/types';
import { version as appVersion } from '../../../../../package.json';

/** 초기화 대상 데이터 */
const PROFILE: IProfileFields = {
  name: '보빈',
  gender: '여성',
  birthDate: '1996-03-02',
  mbti: 'ENFP',
  job: '직장인',
  datingStyle: '리드형',
};

/** 모든 스토어에 데이터를 채운다 */
function seedAllStores() {
  useProfileStore.getState().setProfile(PROFILE);
  const partnerId = usePartnerStore.getState().add(PROFILE);
  const situationId = useSituationStore
    .getState()
    .add({ relationship: '썸 2주차', place: '카페' });
  useChatSessionStore.getState().createSession(partnerId, situationId);
}

describe('SettingsScreen', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    useProfileStore.getState().clear();
    usePartnerStore.getState().clear();
    useSituationStore.getState().clear();
    useChatSessionStore.getState().clear();
  });
  it('테마 3종을 설명과 함께 보여준다', async () => {
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText('화이트')).toBeTruthy();
    expect(getByText('밝은 화면으로 사용')).toBeTruthy();
    expect(getByText('다크')).toBeTruthy();
    expect(getByText('어두운 화면으로 사용')).toBeTruthy();
    expect(getByText('시스템')).toBeTruthy();
    expect(getByText('기기 설정에 따라 적용')).toBeTruthy();
  });

  it('처음에는 화이트 테마가 선택돼 있다', async () => {
    const { getByLabelText } = await render(<SettingsScreen />);

    expect(getByLabelText('화이트 테마').props.accessibilityState).toEqual({
      selected: true,
    });
  });

  it('다른 테마를 누르면 선택이 옮겨간다', async () => {
    const { getByLabelText } = await render(<SettingsScreen />);

    await fireEvent.press(getByLabelText('다크 테마'));

    expect(getByLabelText('다크 테마').props.accessibilityState).toEqual({
      selected: true,
    });
    expect(getByLabelText('화이트 테마').props.accessibilityState).toEqual({
      selected: false,
    });
  });

  it('데이터 초기화를 누르면 경고 다이얼로그를 띄운다', async () => {
    const { getByText, queryByText } = await render(<SettingsScreen />);

    expect(queryByText('데이터를 초기화할까요?')).toBeNull();

    await fireEvent.press(getByText('데이터 초기화'));

    expect(getByText('데이터를 초기화할까요?')).toBeTruthy();
    expect(getByText('삭제한 데이터는 복구할 수 없어요.')).toBeTruthy();
  });

  it('경고 다이얼로그에서 취소를 누르면 닫힌다', async () => {
    const { getByText, queryByText } = await render(<SettingsScreen />);

    await fireEvent.press(getByText('데이터 초기화'));
    await fireEvent.press(getByText('취소'));

    expect(queryByText('데이터를 초기화할까요?')).toBeNull();
  });

  it('앱 버전 정보를 보여준다', async () => {
    const { getByText } = await render(<SettingsScreen />);

    expect(getByText('버전 정보')).toBeTruthy();
    expect(getByText(`v${appVersion}`)).toBeTruthy();
  });

  it('초기화를 확정하면 내 정보·상대방·상황·대화가 모두 삭제된다', async () => {
    seedAllStores();

    const { getByText } = await render(<SettingsScreen />);

    await fireEvent.press(getByText('데이터 초기화'));
    await fireEvent.press(getByText('확인'));

    expect(useProfileStore.getState().profile).toBeNull();
    expect(usePartnerStore.getState().partners).toEqual([]);
    expect(useSituationStore.getState().situations).toEqual([]);
    expect(useChatSessionStore.getState().lastSessionId).toBeNull();
  });

  it('초기화를 취소하면 데이터가 남는다', async () => {
    seedAllStores();

    const { getByText } = await render(<SettingsScreen />);

    await fireEvent.press(getByText('데이터 초기화'));
    await fireEvent.press(getByText('취소'));

    expect(useProfileStore.getState().profile).not.toBeNull();
    expect(usePartnerStore.getState().partners).toHaveLength(1);
    expect(useSituationStore.getState().situations).toHaveLength(1);
  });
});
