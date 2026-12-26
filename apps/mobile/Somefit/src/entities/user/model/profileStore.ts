import { create } from 'zustand';
import type { IProfileFields } from '@/shared/types';

/**
 * 내 정보 상태 인터페이스
 * - profile = 저장된 내 정보 (없으면 null)
 * - setProfile = 내 정보 저장/교체
 * - clear = 내 정보 삭제
 */
interface IProfileState {
  /** 저장된 내 정보 */
  profile: IProfileFields | null;
  /** 내 정보 저장 (이미 있으면 교체) */
  setProfile: (profile: IProfileFields) => void;
  /** 내 정보 삭제 */
  clear: () => void;
}

/**
 * # useProfileStore
 * ---
 * - 간단설명: 내 정보 1건을 보관하는 스토어
 * - 제약사항 및 특이사항:
 *   - 내 정보는 1개만 등록 가능하다는 기획을 단일 객체 구조로 보장한다
 *   - 영속화하지 않으므로 앱을 다시 켜면 비어 있다 (영속화는 별도 티켓)
 * ---
 * @example
 * const profile = useProfileStore(s => s.profile);
 */
export const useProfileStore = create<IProfileState>(set => ({
  profile: null,

  setProfile: profile => set({ profile }),

  clear: () => set({ profile: null }),
}));
