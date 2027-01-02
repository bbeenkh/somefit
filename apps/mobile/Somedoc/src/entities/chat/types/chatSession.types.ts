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
  /**
   * 이 메시지가 누적 점수에 더한 증감분
   * - 되돌릴 때 얼마를 빼야 하는지 알아야 해서 메시지에 같이 남긴다
   * - 내 메시지에는 없다 (점수는 상대 응답에 실려 온다)
   */
  score?: number;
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
  /**
   * 관계 단계로 정해진 시작 점수
   * - 다시 시도할 때 여기로 되돌린다
   * - 기존에 저장된 세션에는 없을 수 있다
   */
  startScore?: number;
  /**
   * 누적 호감도 점수 (시작값 + 턴별 증감분)
   * - 결과 등급은 이 값으로 판정한다
   * - 기존에 저장된 세션에는 없을 수 있다
   */
  score?: number;
}
