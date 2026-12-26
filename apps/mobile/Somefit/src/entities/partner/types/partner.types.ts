import type { IProfileFields } from '@/shared/types';

/**
 * 상대방 정보
 * - 입력 항목은 내 정보와 동일하며 식별자만 추가된다
 */
export interface IPartner extends IProfileFields {
  /** 식별자 */
  id: string;
}
