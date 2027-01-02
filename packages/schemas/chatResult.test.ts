import { describe, it, expect } from 'vitest';
import {
  chatResultRequestSchema,
  MAX_CHAT_MESSAGES,
  MIN_RESULT_MESSAGES,
} from './chat';

/** 선택지 안의 값만 쓴 정상 프로필 */
const validProfile = {
  name: '민지',
  gender: '여성',
  age: 27,
  mbti: 'ENFP',
  job: '직장인',
  jobDetail: 'IT·개발',
  datingStyle: '리드형',
};

/** 선택지 안의 값만 쓴 정상 롤플레이 설정 */
const validContext = {
  partner: validProfile,
  relationship: '썸 2주차',
  place: '카페',
};

/** 길이 n짜리 대화 로그를 만든다 */
const logOf = (length: number) =>
  Array.from({ length }, (_, index) => ({
    role: index % 2 === 0 ? 'user' : 'model',
    content: '안녕',
  }));

/** 정상 요청에 일부만 덮어쓴 요청을 만든다 */
const requestWith = (override: Record<string, unknown> = {}) => ({
  messages: logOf(4),
  context: validContext,
  grade: 'good',
  ...override,
});

describe('AC-1 대화 로그 개수', () => {
  it('최소 개수를 채우면 통과한다', () => {
    const result = chatResultRequestSchema.safeParse(
      requestWith({ messages: logOf(MIN_RESULT_MESSAGES) }),
    );

    expect(result.success).toBe(true);
  });

  it('최소 개수에 못 미치면 거부된다', () => {
    const result = chatResultRequestSchema.safeParse(
      requestWith({ messages: logOf(MIN_RESULT_MESSAGES - 1) }),
    );

    expect(result.success).toBe(false);
  });

  it('히스토리 상한을 넘으면 거부된다', () => {
    const result = chatResultRequestSchema.safeParse(
      requestWith({ messages: logOf(MAX_CHAT_MESSAGES + 1) }),
    );

    expect(result.success).toBe(false);
  });
});

describe('AC-2 상대·상황 설정', () => {
  it('context가 없으면 거부된다', () => {
    const { context: _context, ...withoutContext } = requestWith();

    expect(chatResultRequestSchema.safeParse(withoutContext).success).toBe(
      false,
    );
  });

  it('선택지에 없는 관계 단계는 거부된다', () => {
    const result = chatResultRequestSchema.safeParse(
      requestWith({
        context: { ...validContext, relationship: '결혼 10년차' },
      }),
    );

    expect(result.success).toBe(false);
  });
});

describe('AC-3 등급', () => {
  it('정해진 등급 4종은 통과한다', () => {
    for (const grade of ['perfect', 'good', 'neutral', 'bad']) {
      expect(
        chatResultRequestSchema.safeParse(requestWith({ grade })).success,
      ).toBe(true);
    }
  });

  it('선택지에 없는 등급은 거부된다', () => {
    expect(
      chatResultRequestSchema.safeParse(requestWith({ grade: 'legendary' }))
        .success,
    ).toBe(false);
  });

  it('등급이 없으면 거부된다', () => {
    const { grade: _grade, ...withoutGrade } = requestWith();

    expect(chatResultRequestSchema.safeParse(withoutGrade).success).toBe(false);
  });
});
