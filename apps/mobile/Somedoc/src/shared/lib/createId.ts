/**
 * # createId
 * ---
 * - 간단설명: 로컬 상태에 저장할 항목의 식별자를 만든다
 * - 제약사항 및 특이사항:
 *   - 서버 없이 쓰는 로컬 전용 id다. 서버 연동 시에는 서버가 내려주는 id로 교체한다
 * ---
 * @example
 * const id = createId(); // 'm8k2p1-4f9c2a'
 */
export function createId(): string {
  // ponytail: 로컬 단일 기기 전용. 기기 간 동기화가 생기면 uuid로 교체
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
