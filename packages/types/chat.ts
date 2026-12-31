/**
 * # IChatMessage
 * ---
 * - 간단설명: 챗봇 대화 메시지 단위
 * - role: 'user' (사용자) 또는 'model' (AI 응답)
 */
export interface IChatMessage {
  /** 메시지 발신자 역할 */
  role: 'user' | 'model';
  /** 메시지 내용 */
  content: string;
}

/**
 * # IChatRequest
 * ---
 * - 간단설명: 챗봇 API 요청 바디
 * - 제약사항: messages 배열의 마지막 메시지는 반드시 role: 'user'여야 함
 * ---
 * @example
 * const req: IChatRequest = {
 *   messages: [{ role: 'user', content: '안녕' }],
 *   persona: 'portfolio'
 * }
 */
export interface IChatRequest {
  /** 대화 히스토리 (클라이언트가 관리) */
  messages: IChatMessage[];
  /** 페르소나 키 (기본값: 'default') */
  persona?: string;
  /** 롤플레이 설정 (있으면 persona 대신 사용) */
  context?: IChatRoleplayContext;
}

/**
 * # IChatResponse
 * ---
 * - 간단설명: 챗봇 API 응답 데이터
 */
export interface IChatResponse {
  /** AI 응답 메시지 */
  message: IChatMessage;
}

/**
 * # IChatRoleplayProfile
 * ---
 * - 간단설명: 롤플레이에 쓰는 인물 정보 (상대방 또는 사용자)
 * - 제약사항: 생년월일 대신 나이만 보낸다 (프롬프트에 필요한 값만 전달)
 */
export interface IChatRoleplayProfile {
  /** 이름 */
  name: string;
  /** 성별 */
  gender: string;
  /** 만 나이 */
  age: number;
  /** MBTI 16유형 */
  mbti: string;
  /** 직업군 */
  job: string;
  /** 상세 직군 (선택사항) */
  jobDetail?: string;
  /** 연애 스타일 */
  datingStyle: string;
}

/**
 * # IChatRoleplayContext
 * ---
 * - 간단설명: 연애 시뮬레이션 대화의 상대·상황 설정
 * - 제약사항: 이 값이 있으면 서버가 persona 키 대신 롤플레이 프롬프트를 만든다
 * ---
 * @example
 * const context: IChatRoleplayContext = {
 *   partner: { name: '서연', gender: '여성', age: 28, mbti: 'ENFP', job: '전문직', datingStyle: '맞춤형' },
 *   relationship: '썸 2주차',
 *   place: '카페',
 * }
 */
export interface IChatRoleplayContext {
  /** 연기할 상대방 정보 */
  partner: IChatRoleplayProfile;
  /** 사용자 정보 (내 정보 미등록 시 생략) */
  me?: IChatRoleplayProfile;
  /** 관계 단계 */
  relationship: string;
  /** 대화 장소 */
  place: string;
}
