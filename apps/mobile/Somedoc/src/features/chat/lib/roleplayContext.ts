import { getAge } from '@/shared/lib';
import type { IProfileFields } from '@/shared/types';
import type { IChatMessageItem } from '@/entities/chat';
import type { ISituationFields } from '@/entities/situation';
import type {
  IChatMessage,
  IChatRoleplayContext,
  IChatRoleplayProfile,
} from '@somedoc/types';

/**
 * # toRoleplayProfile
 * ---
 * - 간단설명: 프로필 입력값을 AI 프롬프트용 인물 정보로 바꾼다
 * - 제약사항 및 특이사항:
 *   - 생년월일은 보내지 않고 만 나이로 변환한다
 * ---
 * @param profile 내 정보 또는 상대방 정보
 */
function toRoleplayProfile(profile: IProfileFields): IChatRoleplayProfile {
  return {
    name: profile.name,
    gender: profile.gender,
    age: getAge(profile.birthDate),
    mbti: profile.mbti,
    job: profile.job,
    ...(profile.jobDetail ? { jobDetail: profile.jobDetail } : {}),
    datingStyle: profile.datingStyle,
  };
}

/**
 * # buildRoleplayContext
 * ---
 * - 간단설명: 상대방·상황·내 정보로 서버에 보낼 롤플레이 설정을 만든다
 * - 제약사항 및 특이사항:
 *   - 내 정보가 없으면 me를 빼고 보낸다 (서버가 상대·상황만으로 연기한다)
 * ---
 * @param partner 대화 상대 정보
 * @param situation 관계 단계·장소
 * @param me 내 정보 (미등록이면 null)
 * ---
 * @example
 * buildRoleplayContext(partner, { relationship: '썸 2주차', place: '카페' }, null)
 */
export function buildRoleplayContext(
  partner: IProfileFields,
  situation: ISituationFields,
  me: IProfileFields | null,
): IChatRoleplayContext {
  return {
    partner: toRoleplayProfile(partner),
    ...(me ? { me: toRoleplayProfile(me) } : {}),
    relationship: situation.relationship,
    place: situation.place,
  };
}

/**
 * # toChatHistory
 * ---
 * - 간단설명: 말풍선 목록을 서버 대화 히스토리 형식으로 바꾼다
 * - 제약사항 및 특이사항:
 *   - ponytail: 응답 실패로 내 메시지가 연달아 쌓이면 그대로 보낸다. 문제가 되면 병합 처리
 * ---
 * @param messages 세션에 쌓인 말풍선
 * ---
 * @example
 * toChatHistory([{ id: '1', text: '안녕', time: '오후 3:18', mine: true }])
 * // [{ role: 'user', content: '안녕' }]
 */
export function toChatHistory(messages: IChatMessageItem[]): IChatMessage[] {
  return messages.map(message => ({
    role: message.mine ? 'user' : 'model',
    content: message.text,
  }));
}
