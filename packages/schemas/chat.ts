import { z } from 'zod';
import { isValidJobPair } from '@somedoc/enums';

/**
 * # chatMessageSchema
 * ---
 * - 간단설명: 챗봇 대화 메시지 단위 검증 스키마
 */
export const chatMessageSchema = z.object({
  /** 메시지 발신자 역할 */
  role: z.enum(['user', 'model']),
  /** 메시지 내용 */
  content: z.string().min(1),
});

/**
 * # chatRoleplayProfileSchema
 * ---
 * - 간단설명: 롤플레이 인물 정보 검증 스키마
 * - 제약사항 및 특이사항:
 *   - 직업군·상세 직군은 고정 선택지 조합만 받는다. 이 값이 AI 프롬프트에 그대로
 *     들어가므로 자유 입력이 통과하면 프롬프트 인젝션 통로가 된다
 */
export const chatRoleplayProfileSchema = z
  .object({
    /** 이름 */
    name: z.string().min(1),
    /** 성별 */
    gender: z.string().min(1),
    /** 만 나이 */
    age: z.number().int().min(0).max(120),
    /** MBTI 16유형 */
    mbti: z.string().min(1),
    /** 직업군 */
    job: z.string().min(1),
    /** 상세 직군 (선택사항) */
    jobDetail: z.string().min(1).optional(),
    /** 연애 스타일 */
    datingStyle: z.string().min(1),
  })
  .refine(profile => isValidJobPair(profile.job, profile.jobDetail), {
    message: '직업군과 상세 직군 조합이 올바르지 않습니다',
    path: ['jobDetail'],
  });

/**
 * # chatRoleplayContextSchema
 * ---
 * - 간단설명: 연애 시뮬레이션 롤플레이 설정 검증 스키마
 */
export const chatRoleplayContextSchema = z.object({
  /** 연기할 상대방 정보 */
  partner: chatRoleplayProfileSchema,
  /** 사용자 정보 */
  me: chatRoleplayProfileSchema.optional(),
  /** 관계 단계 */
  relationship: z.string().min(1),
  /** 대화 장소 */
  place: z.string().min(1),
});

/**
 * # chatRequestSchema
 * ---
 * - 간단설명: 챗봇 API 요청 바디 검증 스키마
 * - 제약사항: messages 배열은 최소 1개, 마지막 메시지는 role: 'user'여야 함
 */
export const chatRequestSchema = z
  .object({
    /** 대화 히스토리 */
    messages: z.array(chatMessageSchema).min(1),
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
