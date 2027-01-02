import type { ChatGrade } from '@somedoc/enums';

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
 * - 제약사항 및 특이사항:
 *   - score는 이번 턴 하나의 증감분이지 누적 점수가 아니다. 누적은 클라이언트가 한다
 */
export interface IChatResponse {
  /** AI 응답 메시지 */
  message: IChatMessage;
  /** 이번 턴이 상대 호감도에 준 증감분 (모델이 매기고 서버가 범위를 자른다) */
  score: number;
}

/**
 * # IChatResultRequest
 * ---
 * - 간단설명: 대화 결과 리포트 생성 API 요청 바디
 * - 제약사항 및 특이사항:
 *   - context는 필수다. 상대 이름을 프롬프트에 넣지 않으면 모델이 이름을 지어내서
 *     화면 헤더의 이름과 본문의 이름이 어긋난다
 *   - grade는 문장 톤을 가르는 용도다 (bad면 좋은점·아쉬운점 1개씩)
 * ---
 * @example
 * const req: IChatResultRequest = { messages, context, grade: 'good' }
 */
export interface IChatResultRequest {
  /** 평가할 대화 전체 로그 */
  messages: IChatMessage[];
  /** 상대·상황 설정 */
  context: IChatRoleplayContext;
  /** 누적 점수로 판정된 등급 */
  grade: ChatGrade;
}

/**
 * # IChatResultResponse
 * ---
 * - 간단설명: 대화 결과 리포트 본문
 * - 제약사항 및 특이사항:
 *   - goodPoints는 최소 1개를 보장한다. 좋은점이 하나도 없는 리포트는 만들지 않는다
 *   - 문장의 주어는 상대다 ('조금 서운해 보여요'), 사용자 평가가 아니다
 */
export interface IChatResultResponse {
  /** 좋은 점 (1~3개, 사용자의 실제 발화 인용 포함) */
  goodPoints: string[];
  /** 아쉬운 점 1개 */
  improvement: string;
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
