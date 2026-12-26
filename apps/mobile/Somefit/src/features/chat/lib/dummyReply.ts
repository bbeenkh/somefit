/**
 * 상대 응답 더미 문구
 * - 퍼블리싱 단계의 예시 대화(05-chat-dm)를 그대로 옮겨 재사용한다
 */
const DUMMY_REPLIES = [
  '오늘 카페 분위기 진짜 좋다 ☺️',
  '내 취향 기억하고 있었어?',
  '괜히 좀 설레네. 다음에도 같이 오자.',
  '그 얘기 더 듣고 싶어.',
  '오늘은 시간이 빨리 가는 것 같아.',
] as const;

/**
 * # getDummyReply
 * ---
 * - 간단설명: 턴 수에 맞춰 상대 응답 문구를 돌려준다
 * - 제약사항 및 특이사항:
 *   - 캐릭터 구성·AI 응답은 이번 범위가 아니라 고정 문구를 순환시킨다
 * ---
 * @param turn 현재 턴 (1부터 시작)
 * ---
 * @example
 * getDummyReply(1) // '오늘 카페 분위기 진짜 좋다 ☺️'
 */
export function getDummyReply(turn: number): string {
  // ponytail: 고정 응답 순환. 캐릭터/AI 연동 시 통째로 교체
  const index = (Math.max(turn, 1) - 1) % DUMMY_REPLIES.length;
  return DUMMY_REPLIES[index]!;
}
