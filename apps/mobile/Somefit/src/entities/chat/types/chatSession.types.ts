/**
 * 대화 메시지 한 건
 */
export interface IChatMessageItem {
  /** 식별자 */
  id: string;
  /** 메시지 본문 */
  text: string;
  /** 표시용 시각 (예: '오후 3:18') */
  time: string;
  /** 내가 보낸 메시지인지 여부 */
  mine: boolean;
}

/**
 * 대화 세션 1건
 * - 상대방 1명과 상황 1건의 조합으로 시작된 대화
 */
export interface IChatSession {
  /** 식별자 */
  id: string;
  /** 대화 상대 id */
  partnerId: string;
  /** 대화 상황 id */
  situationId: string;
  /** 주고받은 메시지 */
  messages: IChatMessageItem[];
  /** 진행한 턴 수 (내 메시지 기준) */
  turn: number;
  /** 대화 종료 여부 */
  completed: boolean;
}
