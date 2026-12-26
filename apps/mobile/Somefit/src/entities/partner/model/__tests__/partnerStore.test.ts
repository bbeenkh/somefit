import { usePartnerStore } from '../partnerStore';
import type { IProfileFields } from '@/shared/types';

/** 테스트용 상대방 입력값 */
const INPUT: IProfileFields = {
  name: '서연',
  gender: '여성',
  birthDate: '1997-07-11',
  mbti: 'INFJ',
  job: '전문직',
  datingStyle: '맞춤형',
};

describe('usePartnerStore', () => {
  beforeEach(() => {
    usePartnerStore.getState().clear();
  });

  it('초기 상대방 목록은 비어 있다', () => {
    expect(usePartnerStore.getState().partners).toEqual([]);
  });

  it('add하면 목록에 추가되고 id가 부여된다', () => {
    const id = usePartnerStore.getState().add(INPUT);
    const [partner] = usePartnerStore.getState().partners;

    expect(usePartnerStore.getState().partners).toHaveLength(1);
    expect(partner?.id).toBe(id);
    expect(partner?.name).toBe('서연');
  });

  it('상대방은 2명 이상 등록할 수 있다', () => {
    usePartnerStore.getState().add(INPUT);
    usePartnerStore.getState().add({ ...INPUT, name: '지후' });

    expect(usePartnerStore.getState().partners).toHaveLength(2);
  });

  it('update하면 해당 상대방만 바뀐다', () => {
    const id = usePartnerStore.getState().add(INPUT);
    usePartnerStore.getState().add({ ...INPUT, name: '지후' });

    usePartnerStore.getState().update(id, { ...INPUT, name: '수정됨' });

    const updated = usePartnerStore.getState().findById(id);
    expect(updated?.name).toBe('수정됨');
    expect(usePartnerStore.getState().partners).toHaveLength(2);
    expect(usePartnerStore.getState().partners[1]?.name).toBe('지후');
  });

  it('remove하면 해당 상대방이 사라진다', () => {
    const id = usePartnerStore.getState().add(INPUT);
    usePartnerStore.getState().add({ ...INPUT, name: '지후' });

    usePartnerStore.getState().remove(id);

    expect(usePartnerStore.getState().partners).toHaveLength(1);
    expect(usePartnerStore.getState().findById(id)).toBeUndefined();
  });

  it('clear하면 상대방 목록이 전부 비워진다', () => {
    usePartnerStore.getState().add(INPUT);
    usePartnerStore.getState().clear();

    expect(usePartnerStore.getState().partners).toEqual([]);
  });
});
