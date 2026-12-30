import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_KEYS, createId, encryptedStateStorage } from '@/shared/lib';
import type { ISituation, ISituationFields } from '../types/situation.types';

/**
 * 상황 상태 인터페이스
 * - situations = 등록된 상황 목록
 * - add = 상황 추가 (생성된 id 반환)
 * - update = 상황 교체
 * - remove = 상황 삭제
 * - clear = 전체 삭제
 */
interface ISituationState {
  /** 등록된 상황 목록 */
  situations: ISituation[];
  /** 상황 추가 — 부여된 id를 돌려준다 */
  add: (fields: ISituationFields) => string;
  /** 해당 상황의 입력 항목을 교체한다 */
  update: (id: string, fields: ISituationFields) => void;
  /** 해당 상황을 목록에서 제거한다 */
  remove: (id: string) => void;
  /** 상황 목록 전체 삭제 */
  clear: () => void;
  /** id로 상황 1건 조회 */
  findById: (id: string) => ISituation | undefined;
}

/**
 * # useSituationStore
 * ---
 * - 간단설명: 대화 상황을 복수로 보관하는 스토어
 * - 제약사항 및 특이사항:
 *   - 추가/수정/삭제 동작은 상대방 정보와 동일한 규칙을 따른다
 *   - 암호화 저장소(iOS Keychain / Android EncryptedSharedPreferences)에 영속화된다
 * ---
 * @example
 * const situations = useSituationStore(s => s.situations);
 */
export const useSituationStore = create<ISituationState>()(
  persist(
    (set, get) => ({
      situations: [],

      add: fields => {
        const id = createId();
        set(state => ({
          situations: [...state.situations, { ...fields, id }],
        }));
        return id;
      },

      update: (id, fields) =>
        set(state => ({
          situations: state.situations.map(situation =>
            situation.id === id ? { ...fields, id } : situation,
          ),
        })),

      remove: id =>
        set(state => ({
          situations: state.situations.filter(situation => situation.id !== id),
        })),

      clear: () => set({ situations: [] }),

      findById: id => get().situations.find(situation => situation.id === id),
    }),
    {
      name: STORAGE_KEYS.situations,
      storage: createJSONStorage(() => encryptedStateStorage),
    },
  ),
);
