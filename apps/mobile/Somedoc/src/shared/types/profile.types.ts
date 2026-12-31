/**
 * 프로필 공통 입력 항목
 * - 내 정보와 상대방 정보가 동일한 폼을 쓰므로 필드 정의를 한 곳에서 공유한다
 * - 선택지 상수(성별·MBTI·직업·연애 스타일)는 widgets 레이어에 있어 이 타입에서 참조하지 않는다
 */
export interface IProfileFields {
  /** 이름 */
  name: string;
  /** 성별 */
  gender: string;
  /** 생년월일 (YYYY-MM-DD) */
  birthDate: string;
  /** MBTI 16유형 */
  mbti: string;
  /** 직업군 */
  job: string;
  /** 상세 직군 (직장인·전문직·프리랜서만, 선택사항) */
  jobDetail?: string;
  /** 연애 스타일 (자가진단) */
  datingStyle: string;
}
