import { useSituationStore } from '../situationStore';
import type { ISituationFields } from '../../types/situation.types';

/** 테스트용 상황 입력값 */
const INPUT: ISituationFields = {
  relationship: '썸 2주차',
  place: '카페',
};

describe('useSituationStore', () => {
  beforeEach(() => {
    useSituationStore.getState().clear();
  });

  it('초기 상황 목록은 비어 있다', () => {
    expect(useSituationStore.getState().situations).toEqual([]);
  });

  it('add하면 목록에 추가되고 id가 부여된다', () => {
    const id = useSituationStore.getState().add(INPUT);
    const [situation] = useSituationStore.getState().situations;

    expect(useSituationStore.getState().situations).toHaveLength(1);
    expect(situation?.id).toBe(id);
    expect(situation?.relationship).toBe('썸 2주차');
  });

  it('상황은 2건 이상 등록할 수 있다', () => {
    useSituationStore.getState().add(INPUT);
    useSituationStore.getState().add({ relationship: '권태기', place: '식당' });

    expect(useSituationStore.getState().situations).toHaveLength(2);
  });

  it('update하면 해당 상황만 바뀐다', () => {
    const id = useSituationStore.getState().add(INPUT);

    useSituationStore.getState().update(id, { ...INPUT, place: '메신저' });

    expect(useSituationStore.getState().findById(id)?.place).toBe('메신저');
  });

  it('remove하면 해당 상황이 사라진다', () => {
    const id = useSituationStore.getState().add(INPUT);

    useSituationStore.getState().remove(id);

    expect(useSituationStore.getState().findById(id)).toBeUndefined();
  });

  it('clear하면 상황 목록이 전부 비워진다', () => {
    useSituationStore.getState().add(INPUT);
    useSituationStore.getState().clear();

    expect(useSituationStore.getState().situations).toEqual([]);
  });
});
