/**
 * 상황 입력 항목
 * - 대화를 시작할 때 쓰는 관계 단계와 장소
 */
export interface ISituationFields {
  /** 관계 단계 (첫 소개팅 · 썸 2주차 · 연애 3개월 · 권태기) */
  relationship: string;
  /** 대화 장소 (카페 · 식당 · 메신저 · 없음) */
  place: string;
}

/**
 * 저장된 상황
 */
export interface ISituation extends ISituationFields {
  /** 식별자 */
  id: string;
}
