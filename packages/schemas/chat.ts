import { z } from 'zod';
import {
  isValidJobPair,
  CHAT_GRADES,
  GENDER_OPTIONS,
  MBTI_TYPES,
  DATING_STYLE_OPTIONS,
  RELATIONSHIP_OPTIONS,
  PLACE_OPTIONS,
} from '@somedoc/enums';

/**
 * # NAME_MAX_LENGTH
 * ---
 * - 간단설명: 프로필 이름 최대 글자 수
 * - 제약사항 및 특이사항:
 *   - 클라이언트 입력창의 글자수 제한과 같은 값을 써야 한다. 어긋나면 입력은 되는데
 *     전송만 실패하는 상태가 된다
 */
export const NAME_MAX_LENGTH = 10;

/**
 * # CHAT_CONTENT_MAX_LENGTH
 * ---
 * - 간단설명: 대화 메시지 1건의 최대 글자 수
 * - 제약사항 및 특이사항:
 *   - 메시지 내용이 그대로 AI 프롬프트로 들어가므로 길이를 막지 않으면 호출 1회로
 *     토큰을 임의로 소모시킬 수 있다
 */
export const CHAT_CONTENT_MAX_LENGTH = 500;

/**
 * # MAX_CHAT_TURN
 * ---
 * - 간단설명: 대화 1건에서 주고받을 수 있는 최대 왕복 수
 * - 제약사항 및 특이사항:
 *   - 클라이언트 턴 제한과 서버 히스토리 상한이 같은 값을 써야 한다. 출처가 갈리면
 *     마지막 턴 요청이 400으로 죽는다
 */
export const MAX_CHAT_TURN = 10;

/**
 * # MAX_CHAT_MESSAGES
 * ---
 * - 간단설명: 요청 1건에 담을 수 있는 최대 메시지 수
 * - 제약사항 및 특이사항:
 *   - 왕복 MAX_CHAT_TURN번(user+model)에 신규 user 메시지 1건을 더한 값이다
 *   - 매 턴 히스토리 전체를 다시 보내는 구조라 이 값이 호출당 토큰 상한을 정한다
 */
export const MAX_CHAT_MESSAGES = MAX_CHAT_TURN * 2 + 1;

/**
 * # chatMessageSchema
 * ---
 * - 간단설명: 챗봇 대화 메시지 단위 검증 스키마
 */
export const chatMessageSchema = z.object({
  /** 메시지 발신자 역할 */
  role: z.enum(['user', 'model']),
  /** 메시지 내용 */
  content: z.string().min(1).max(CHAT_CONTENT_MAX_LENGTH),
});

/**
 * # chatRoleplayProfileSchema
 * ---
 * - 간단설명: 롤플레이 인물 정보 검증 스키마
 * - 제약사항 및 특이사항:
 *   - 이름을 뺀 모든 값은 고정 선택지 조합만 받는다. 이 값이 AI 프롬프트에 그대로
 *     들어가므로 자유 입력이 통과하면 프롬프트 인젝션 통로가 된다
 *   - 이름만 자유 입력이라 길이로 막는다
 */
export const chatRoleplayProfileSchema = z
  .object({
    /** 이름 */
    name: z.string().min(1).max(NAME_MAX_LENGTH),
    /** 성별 */
    gender: z.enum(GENDER_OPTIONS),
    /** 만 나이 */
    age: z.number().int().min(0).max(120),
    /** MBTI 16유형 */
    mbti: z.enum(MBTI_TYPES),
    /** 직업군 */
    job: z.string().min(1),
    /** 상세 직군 (선택사항) */
    jobDetail: z.string().min(1).optional(),
    /** 연애 스타일 */
    datingStyle: z.enum(DATING_STYLE_OPTIONS),
  })
  .refine(profile => isValidJobPair(profile.job, profile.jobDetail), {
    message: '직업군과 상세 직군 조합이 올바르지 않습니다',
    path: ['jobDetail'],
  });

/**
 * # chatRoleplayContextSchema
 * ---
 * - 간단설명: 연애 시뮬레이션 롤플레이 설정 검증 스키마
 * - 제약사항 및 특이사항:
 *   - 관계 단계·장소도 프롬프트에 그대로 들어가므로 고정 선택지만 받는다
 */
export const chatRoleplayContextSchema = z.object({
  /** 연기할 상대방 정보 */
  partner: chatRoleplayProfileSchema,
  /** 사용자 정보 */
  me: chatRoleplayProfileSchema.optional(),
  /** 관계 단계 */
  relationship: z.enum(RELATIONSHIP_OPTIONS),
  /** 대화 장소 */
  place: z.enum(PLACE_OPTIONS),
});

/**
 * # chatRequestSchema
 * ---
 * - 간단설명: 챗봇 API 요청 바디 검증 스키마
 * - 제약사항: messages 배열은 1개 이상 MAX_CHAT_MESSAGES개 이하, 마지막 메시지는 role: 'user'여야 함
 */
export const chatRequestSchema = z
  .object({
    /** 대화 히스토리 */
    messages: z.array(chatMessageSchema).min(1).max(MAX_CHAT_MESSAGES),
    /** 페르소나 키 (기본값: 'default') */
    persona: z.string().optional().default('default'),
    /** 롤플레이 설정 (있으면 persona 대신 사용) */
    context: chatRoleplayContextSchema.optional(),
  })
  .refine(data => data.messages[data.messages.length - 1]!.role === 'user', {
    message: '마지막 메시지는 반드시 사용자(user) 메시지여야 합니다',
    path: ['messages'],
  });

export type ChatRequestSchema = z.infer<typeof chatRequestSchema>;

/**
 * # CHAT_TURN_SCORE_LIMIT
 * ---
 * - 간단설명: 턴 1건의 점수 증감분 절대값 상한
 * - 제약사항 및 특이사항:
 *   - 점수 폭은 모델 재량이다. 이 값은 폭을 정하려는 게 아니라, 모델이 1000 같은 값을
 *     내놨을 때 누적 점수가 한 턴에 날아가지 않게 막는 선이다
 *   - 모델 출력은 신뢰 경계 밖이라 서버가 반드시 이 범위로 자른다
 */
export const CHAT_TURN_SCORE_LIMIT = 10;

/**
 * # MIN_RESULT_MESSAGES
 * ---
 * - 간단설명: 결과 리포트를 만들 수 있는 최소 메시지 수
 * - 제약사항 및 특이사항:
 *   - 사용자 발화 1건과 상대 응답 1건은 있어야 인용할 거리가 생긴다
 */
export const MIN_RESULT_MESSAGES = 2;

/**
 * # chatResultRequestSchema
 * ---
 * - 간단설명: 대화 결과 리포트 생성 API 요청 바디 검증 스키마
 * - 제약사항 및 특이사항:
 *   - context는 필수다. 상대 이름을 프롬프트에 주입하지 않으면 모델이 이름을 지어낸다
 *   - grade는 고정 선택지로만 받는다. 문장 톤 분기에 쓰이며 프롬프트로도 들어간다
 * ---
 * @example
 * chatResultRequestSchema.parse({ messages, context, grade: 'good' })
 */
export const chatResultRequestSchema = z.object({
  /** 평가할 대화 전체 로그 */
  messages: z
    .array(chatMessageSchema)
    .min(MIN_RESULT_MESSAGES)
    .max(MAX_CHAT_MESSAGES),
  /** 상대·상황 설정 */
  context: chatRoleplayContextSchema,
  /** 누적 점수로 판정된 등급 */
  grade: z.enum(CHAT_GRADES),
});

export type ChatResultRequestSchema = z.infer<typeof chatResultRequestSchema>;
