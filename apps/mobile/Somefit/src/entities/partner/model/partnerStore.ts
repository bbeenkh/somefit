import { create } from 'zustand';
import type { IProfileFields } from '@/shared/types';
import { createId } from '@/shared/lib';
import type { IPartner } from '../types/partner.types';

/**
 * 상대방 정보 상태 인터페이스
 * - partners = 등록된 상대방 목록
 * - add = 상대방 추가 (생성된 id 반환)
 * - update = 상대방 정보 교체
 * - remove = 상대방 삭제
 * - clear = 전체 삭제
 */
interface IPartnerState {
  /** 등록된 상대방 목록 */
  partners: IPartner[];
  /** 상대방 추가 — 부여된 id를 돌려준다 */
  add: (fields: IProfileFields) => string;
  /** 해당 상대방의 입력 항목을 교체한다 */
  update: (id: string, fields: IProfileFields) => void;
  /** 해당 상대방을 목록에서 제거한다 */
  remove: (id: string) => void;
  /** 상대방 목록 전체 삭제 */
  clear: () => void;
  /** id로 상대방 1건 조회 */
  findById: (id: string) => IPartner | undefined;
}

/**
 * # usePartnerStore
 * ---
 * - 간단설명: 상대방 정보를 복수로 보관하는 스토어
 * - 제약사항 및 특이사항:
 *   - 영속화하지 않으므로 앱을 다시 켜면 비어 있다 (영속화는 별도 티켓)
 * ---
 * @example
 * const partners = usePartnerStore(s => s.partners);
 */
export const usePartnerStore = create<IPartnerState>((set, get) => ({
  partners: [],

  add: fields => {
    const id = createId();
    set(state => ({ partners: [...state.partners, { ...fields, id }] }));
    return id;
  },

  update: (id, fields) =>
    set(state => ({
      partners: state.partners.map(partner =>
        partner.id === id ? { ...fields, id } : partner,
      ),
    })),

  remove: id =>
    set(state => ({
      partners: state.partners.filter(partner => partner.id !== id),
    })),

  clear: () => set({ partners: [] }),

  findById: id => get().partners.find(partner => partner.id === id),
}));
