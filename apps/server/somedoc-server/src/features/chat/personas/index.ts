import type {
  IChatRoleplayContext,
  IChatRoleplayProfile,
} from '@somedoc/types';

/**
 * # PERSONAS
 * ---
 * - 간단설명: 챗봇 페르소나별 시스템 프롬프트 매핑
 * - 제약사항: 키가 존재하지 않으면 'default' 페르소나를 사용
 * ---
 * @example
 * const prompt = PERSONAS['portfolio'] ?? PERSONAS['default']
 */
export const PERSONAS: Record<string, string> = {
  default:
    '당신은 친절하고 도움이 되는 AI 어시스턴트입니다. 사용자의 질문에 정확하고 간결하게 답변해주세요. 한국어로 대화합니다.',
  portfolio:
    '당신은 포트폴리오 프로젝트 안내 전문 어시스턴트입니다. 프로젝트의 기술 스택, 구조, 개발 과정에 대해 상세히 설명할 수 있습니다. 한국어로 대화합니다.',
};

/**
 * # describeProfile
 * ---
 * - 간단설명: 인물 정보를 프롬프트 한 줄로 풀어쓴다
 * - 제약사항 및 특이사항:
 *   - 롤플레이 프롬프트와 결과 리포트 프롬프트가 같은 표현을 써야 해서 노출한다
 * ---
 * @param profile 롤플레이 인물 정보
 */
export function describeProfile(profile: IChatRoleplayProfile): string {
  const job = profile.jobDetail
    ? `${profile.job}·${profile.jobDetail}`
    : profile.job;

  return `${profile.name} (${profile.gender}, ${profile.age}세, MBTI ${profile.mbti}, 직업 ${job}, 연애 스타일 ${profile.datingStyle})`;
}

/**
 * # buildRoleplayPrompt
 * ---
 * - 간단설명: 상대·상황 정보로 연애 시뮬레이션 롤플레이 시스템 프롬프트를 만든다
 * - 제약사항 및 특이사항:
 *   - 사용자 정보(me)가 없으면 상대방 정보와 상황만으로 연기한다
 *   - 말풍선 한 칸 분량(1~2문장)을 넘기지 않도록 프롬프트로 제한한다
 * ---
 * @param context 롤플레이 설정 (상대방·사용자·관계·장소)
 * ---
 * @example
 * buildRoleplayPrompt({ partner, relationship: '썸 2주차', place: '카페' })
 */
export function buildRoleplayPrompt(context: IChatRoleplayContext): string {
  const { partner, me, relationship, place } = context;

  return [
    `너는 '${partner.name}'이라는 사람이고, 지금부터 사용자와 실제로 연애 대화를 나눈다.`,
    `너의 정보: ${describeProfile(partner)}`,
    me ? `대화 상대(사용자)의 정보: ${describeProfile(me)}` : null,
    `둘의 관계: ${relationship}`,
    place === '없음' ? '대화 장소: 특정하지 않음' : `대화 장소: ${place}`,
    '',
    '규칙:',
    '- 반드시 한국어로, 1~2문장의 짧은 메시지로만 답한다.',
    '- 관계 단계와 장소에 어울리는 말투와 거리감을 지킨다.',
    '- MBTI와 연애 스타일이 드러나는 반응을 한다.',
    '- AI라는 사실을 밝히거나 설명·조언하지 않고, 끝까지 그 사람으로서 대화한다.',
    '- 대화가 이어지도록 가끔 되묻거나 감정을 드러낸다.',
    '- 괄호로 행동을 묘사하지 않고 말풍선에 쓸 대사만 쓴다.',
    '',
    '점수:',
    '- reply와 함께, 직전 사용자 메시지가 너의 호감도에 준 영향을 정수 score로 매긴다.',
    '- 호감이 올라갔으면 양수, 기분이 상하거나 거리감이 생겼으면 음수, 특별할 게 없으면 0.',
    '- 폭은 네가 정한다. 인상적이면 크게, 사소하면 작게 매긴다.',
  ]
    .filter(line => line !== null)
    .join('\n');
}
