/**
 * # 프로필 입력 플로우 화면 테스트
 * ---
 * - 간단설명: 내 정보/상대방 정보 2단계 화면이 입력값을 모아 저장하고 다음 화면으로 넘기는지 검증
 * - 제약사항 및 특이사항:
 *   - 폼 본문 동작은 widgets/profile-form 테스트가 담당하고, 여기서는 배선만 본다
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { PartnerAddStep1Screen } from '@/pages/partner-add-step1';
import { PartnerAddStep2Screen } from '@/pages/partner-add-step2';
import { MyInfoStep1Screen } from '@/pages/my-info-step1';
import { MyInfoStep2Screen } from '@/pages/my-info-step2';
import { useProfileStore } from '@/entities/user';
import { usePartnerStore } from '@/entities/partner';
import type { IProfileFields } from '@/shared/types';

/** 1단계에서 모이는 값 */
const BASIC = { gender: '여성', mbti: 'ENFP' };

/** 2단계에서 모이는 값 */
const DETAIL = {
  name: '서연',
  birthDate: '1996-03-02',
  datingStyle: '리드형',
  job: '직장인',
};

/** 완성된 프로필 */
const PROFILE: IProfileFields = { ...BASIC, ...DETAIL };

/** 2단계 폼을 모두 채운다 */
async function fillDetailStep(utils: Awaited<ReturnType<typeof render>>) {
  await fireEvent.changeText(
    utils.getByPlaceholderText('이름을 입력해 주세요'),
    DETAIL.name,
  );
  await fireEvent.press(utils.getByLabelText('생년월일 선택'));
  await fireEvent.press(utils.getByLabelText('날짜 선택기'));
  await fireEvent.press(utils.getByLabelText(`${DETAIL.datingStyle} 선택`));
  await fireEvent.press(utils.getByLabelText(`${DETAIL.job} 선택`));
}

describe('프로필 입력 플로우 화면', () => {
  beforeEach(() => {
    global.mockRoute.params = {};
    useProfileStore.getState().clear();
    usePartnerStore.getState().clear();
  });

  describe('1단계', () => {
    it('내 정보 1단계는 고른 값을 담아 2단계로 넘긴다', async () => {
      const utils = await render(<MyInfoStep1Screen />);

      expect(utils.getByText('나를 알려주세요')).toBeTruthy();

      await fireEvent.press(utils.getByLabelText(`${BASIC.gender} 선택`));
      await fireEvent.press(utils.getByLabelText(`${BASIC.mbti} 선택`));
      await fireEvent.press(utils.getByText('다음'));

      expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
        'MyInfoStep2',
        { draft: BASIC },
      );
    });

    it('상대방 1단계는 고른 값을 담아 2단계로 넘긴다', async () => {
      const utils = await render(<PartnerAddStep1Screen />);

      expect(utils.getByText('상대방을 알려주세요')).toBeTruthy();

      await fireEvent.press(utils.getByLabelText(`${BASIC.gender} 선택`));
      await fireEvent.press(utils.getByLabelText(`${BASIC.mbti} 선택`));
      await fireEvent.press(utils.getByText('다음'));

      expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
        'PartnerAddStep2',
        { partnerId: undefined, draft: BASIC },
      );
    });

    it('수정 진입이면 기존 값이 채워진 채로 시작한다', async () => {
      global.mockRoute.params = { draft: PROFILE };

      const utils = await render(<MyInfoStep1Screen />);

      expect(
        utils.getByLabelText(`${BASIC.mbti} 선택`).props.accessibilityState,
      ).toEqual({ selected: true });
    });
  });

  describe('내 정보 2단계', () => {
    beforeEach(() => {
      global.mockRoute.params = { draft: BASIC };
    });

    it('저장하면 내 정보가 보관되고 내 정보 화면으로 간다', async () => {
      const utils = await render(<MyInfoStep2Screen />);

      expect(utils.getByText('내 정보를 더 알려주세요')).toBeTruthy();

      await fillDetailStep(utils);
      await fireEvent.press(utils.getByText('내 정보 저장'));

      expect(useProfileStore.getState().profile).toEqual(PROFILE);
      expect(global.mockNavigation.navigate).toHaveBeenCalledWith('MyInfo');
    });

    it('이미 내 정보가 있으면 교체한다 (1개만 유지)', async () => {
      useProfileStore.getState().setProfile({ ...PROFILE, name: '이전' });

      const utils = await render(<MyInfoStep2Screen />);
      await fillDetailStep(utils);
      await fireEvent.press(utils.getByText('내 정보 저장'));

      expect(useProfileStore.getState().profile?.name).toBe(DETAIL.name);
    });
  });

  describe('상대방 2단계', () => {
    it('저장하면 목록에 추가되고 목록으로 돌아간다', async () => {
      global.mockRoute.params = { draft: BASIC };

      const utils = await render(<PartnerAddStep2Screen />);

      expect(utils.getByText('상대방 정보를 더 알려주세요')).toBeTruthy();

      await fillDetailStep(utils);
      await fireEvent.press(utils.getByText('상대방 정보 저장'));

      expect(usePartnerStore.getState().partners).toHaveLength(1);
      expect(usePartnerStore.getState().partners[0]).toMatchObject(PROFILE);
      expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
        'PartnerList',
      );
    });

    it('partnerId가 있으면 추가 대신 수정하고 상세로 돌아간다', async () => {
      const partnerId = usePartnerStore
        .getState()
        .add({ ...PROFILE, name: '이전' });
      global.mockRoute.params = { partnerId, draft: BASIC };

      const utils = await render(<PartnerAddStep2Screen />);
      await fillDetailStep(utils);
      await fireEvent.press(utils.getByText('상대방 정보 저장'));

      expect(usePartnerStore.getState().partners).toHaveLength(1);
      expect(usePartnerStore.getState().findById(partnerId)?.name).toBe(
        DETAIL.name,
      );
      expect(global.mockNavigation.navigate).toHaveBeenCalledWith(
        'PartnerDetail',
        { partnerId },
      );
    });
  });
});
