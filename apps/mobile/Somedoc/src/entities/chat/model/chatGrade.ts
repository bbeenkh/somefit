import { CHAT_GRADES, type ChatGrade } from '@somedoc/enums';

/**
 * # GRADE_LABELS
 * ---
 * - 간단설명: 등급별로 결과 화면에 띄울 문구
 * - 제약사항 및 특이사항:
 *   - 내부 키(perfect/good/neutral/bad)는 화면·로그·공유 어디에도 노출하면 안 된다.
 *     키를 문구로 바꾸는 곳은 여기 하나뿐이다
 *   - 문구는 상대의 감정을 말한다. 사용자를 평가하는 문장이 아니다
 * ---
 * @example
 * GRADE_LABELS.perfect // '깊은 인상을 남겼어요'
 */
export const GRADE_LABELS = {
  perfect: '깊은 인상을 남겼어요',
  good: '호감이 생겼어요',
  neutral: '노력하면 더 좋아질 수 있어요',
  bad: '아직은 어색해요',
} as const satisfies Record<ChatGrade, string>;

/**
 * # getGradeLabel
 * ---
 * - 간단설명: 등급에 해당하는 화면 문구를 돌려준다
 * - 제약사항 및 특이사항:
 *   - 선택지에 없는 값이 들어오면 내부 키를 그대로 내보내지 않고 중간 등급 문구를
 *     쓴다. 화면에 'bad' 같은 영문 키가 찍히는 일은 없어야 한다
 * ---
 * @param grade 판정된 등급
 * ---
 * @example
 * getGradeLabel('good') // '호감이 생겼어요'
 */
export function getGradeLabel(grade: string): string {
  return (CHAT_GRADES as readonly string[]).includes(grade)
    ? GRADE_LABELS[grade as ChatGrade]
    : GRADE_LABELS.neutral;
}
