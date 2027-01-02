import type { ChatGrade } from '@somedoc/enums';
import type { IChatMessage, IChatRoleplayContext } from '@somedoc/types';
import { describeProfile } from './index';

/**
 * # FALLBACK_GOOD_POINT
 * ---
 * - 간단설명: 좋은점을 하나도 못 찾았을 때 채워 넣는 문구
 * - 제약사항 및 특이사항:
 *   - 좋은점이 빈 리포트는 만들지 않는다. 최하 등급이어도 1개는 보장한다
 */
export const FALLBACK_GOOD_POINT = '끝까지 대화를 이어갔어요';

/**
 * # MAX_GOOD_POINTS
 * ---
 * - 간단설명: 좋은점 최대 개수
 */
export const MAX_GOOD_POINTS = 3;

/**
 * # GRADE_TONE
 * ---
 * - 간단설명: 등급별로 리포트에 요구할 어조
 * - 제약사항 및 특이사항:
 *   - 내부 키(perfect/good/neutral/bad)를 프롬프트에 그대로 넣지 않는다. 모델이
 *     그 단어를 문장에 그대로 옮겨 적으면 화면에 내부 키가 노출된다
 */
const GRADE_TONE: Record<ChatGrade, string> = {
  perfect: '대화가 아주 잘 풀렸다',
  good: '대화가 괜찮게 풀렸다',
  neutral: '대화가 무난했고 아쉬운 구석도 있었다',
  bad: '대화가 잘 풀리지 않았다',
};

/**
 * # goodPointCountRule
 * ---
 * - 간단설명: 등급에 맞는 좋은점 개수 규칙 문장을 만든다
 * - 제약사항 및 특이사항:
 *   - 가장 낮은 등급에서 좋은점을 여러 개 늘어놓으면 리포트가 위로처럼 읽힌다.
 *     그래서 1개로 줄인다
 * ---
 * @param grade 판정된 등급
 */
function goodPointCountRule(grade: ChatGrade): string {
  return grade === 'bad'
    ? '- goodPoints는 가장 분명한 것 1개만 쓴다.'
    : `- goodPoints는 2~${MAX_GOOD_POINTS}개 쓴다.`;
}

/**
 * # buildResultPrompt
 * ---
 * - 간단설명: 대화 로그로 결과 리포트를 쓰게 하는 평가 프롬프트를 만든다
 * - 제약사항 및 특이사항:
 *   - 상대 이름을 프롬프트에 반드시 넣는다. 넣지 않으면 모델이 이름을 지어내서
 *     화면 헤더의 이름과 본문의 이름이 어긋난다
 *   - 문장의 주어는 상대다. 사용자를 평가하는 문장은 코칭처럼 읽혀서 쓰지 않는다
 *   - 사용자의 실제 발화 인용을 요구한다. 인용이 없으면 어디에나 붙는 범용 조언이 된다
 * ---
 * @param context 상대·상황 설정
 * @param grade 판정된 등급 (어조와 개수만 가른다)
 * ---
 * @example
 * buildResultPrompt(context, 'good')
 */
export function buildResultPrompt(
  context: IChatRoleplayContext,
  grade: ChatGrade,
): string {
  const { partner, me, relationship, place } = context;

  return [
    `방금 끝난 연애 대화를 돌아보고, 사용자에게 보여줄 리포트를 쓴다.`,
    `대화 상대: ${describeProfile(partner)}`,
    me ? `사용자: ${describeProfile(me)}` : null,
    `둘의 관계: ${relationship}`,
    place === '없음' ? '대화 장소: 특정하지 않음' : `대화 장소: ${place}`,
    `전반적인 흐름: ${GRADE_TONE[grade]}`,
    '',
    '규칙:',
    '- 반드시 한국어로 쓴다.',
    `- 모든 문장의 주어는 '${partner.name}'이다. 사용자를 평가하지 않는다.`,
    `  좋은 예: "${partner.name}이 편하게 느낀 것 같아요"`,
    '  나쁜 예: "질문을 더 하셨어야 해요"',
    '- goodPoints에는 대화 기록에서 "사용자:"로 시작하는 줄의 말만 큰따옴표로 인용한다.',
    `- '${partner.name}'이 한 말은 인용하지 않는다. 칭찬할 대상은 사용자의 말이다.`,
    goodPointCountRule(grade),
    '- improvement는 아쉬운 점 1개만 쓴다.',
    `- 좋은점을 도저히 못 찾겠으면 "${FALLBACK_GOOD_POINT}"라고 쓴다.`,
    '- perfect, good, neutral, bad 같은 영어 단어를 문장에 쓰지 않는다.',
  ]
    .filter(line => line !== null)
    .join('\n');
}

/**
 * # formatChatLog
 * ---
 * - 간단설명: 대화 로그를 평가용 한 덩어리 텍스트로 만든다
 * - 제약사항 및 특이사항:
 *   - 누가 한 말인지 구분되지 않으면 모델이 상대 발화를 사용자 발화로 인용한다
 * ---
 * @param messages 대화 전체 로그
 * @param partnerName 상대 이름
 */
export function formatChatLog(
  messages: IChatMessage[],
  partnerName: string,
): string {
  return messages
    .map(
      message =>
        `${message.role === 'user' ? '사용자' : partnerName}: ${message.content}`,
    )
    .join('\n');
}
