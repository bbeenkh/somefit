import EncryptedStorage from 'react-native-encrypted-storage';
import { useProfileStore } from '../profileStore';
import { STORAGE_KEYS } from '@/shared/lib';
import type { IProfileFields } from '@/shared/types';

/** 테스트용 프로필 입력값 */
const INPUT: IProfileFields = {
  name: '보빈',
  gender: '여성',
  birthDate: '1996-03-02',
  mbti: 'ENFP',
  job: '직장인',
  datingStyle: '리드형',
};

describe('useProfileStore', () => {
  beforeEach(() => {
    useProfileStore.getState().clear();
  });

  it('초기 상태의 내 정보는 비어 있다', () => {
    expect(useProfileStore.getState().profile).toBeNull();
  });

  it('setProfile로 저장하면 내 정보를 읽을 수 있다', () => {
    useProfileStore.getState().setProfile(INPUT);

    expect(useProfileStore.getState().profile).toEqual(INPUT);
  });

  it('다시 setProfile하면 기존 내 정보가 교체된다', () => {
    useProfileStore.getState().setProfile(INPUT);
    useProfileStore.getState().setProfile({ ...INPUT, name: '두번째' });

    expect(useProfileStore.getState().profile?.name).toBe('두번째');
  });

  it('clear하면 내 정보가 비워진다', () => {
    useProfileStore.getState().setProfile(INPUT);
    useProfileStore.getState().clear();

    expect(useProfileStore.getState().profile).toBeNull();
  });

  it('setProfile하면 암호화 저장소에 내 정보를 기록한다', async () => {
    useProfileStore.getState().setProfile(INPUT);
    // persist의 쓰기는 비동기라 한 틱 넘긴 뒤에 확인한다
    await Promise.resolve();

    expect(EncryptedStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEYS.profile,
      expect.stringContaining('보빈'),
    );
  });
});
