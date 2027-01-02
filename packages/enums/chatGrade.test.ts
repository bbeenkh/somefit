import { describe, expect, it } from 'vitest';
import {
  CHAT_GRADES,
  CHAT_SCORE_MAX,
  CHAT_SCORE_MIN,
  GRADE_MIN_SCORE,
  RELATIONSHIP_OPTIONS,
  RELATIONSHIP_START_SCORE,
  clampChatScore,
  toChatGrade,
} from './index';

describe('clampChatScore', () => {
  it('범위 안의 점수는 그대로 돌려준다', () => {
    expect(clampChatScore(0)).toBe(0);
    expect(clampChatScore(50)).toBe(50);
    expect(clampChatScore(100)).toBe(100);
  });

  it('범위를 벗어난 점수는 잘라낸다', () => {
    expect(clampChatScore(120)).toBe(CHAT_SCORE_MAX);
    expect(clampChatScore(-30)).toBe(CHAT_SCORE_MIN);
  });

  it('숫자가 아니거나 무한대면 중간 등급 점수를 돌려준다', () => {
    expect(clampChatScore(NaN)).toBe(GRADE_MIN_SCORE.neutral);
    expect(clampChatScore(Infinity)).toBe(GRADE_MIN_SCORE.neutral);
    expect(clampChatScore(-Infinity)).toBe(GRADE_MIN_SCORE.neutral);
  });
});

describe('toChatGrade', () => {
  it('구간 경계값에서 등급이 갈린다', () => {
    expect(toChatGrade(85)).toBe('perfect');
    expect(toChatGrade(84)).toBe('good');
    expect(toChatGrade(65)).toBe('good');
    expect(toChatGrade(64)).toBe('neutral');
    expect(toChatGrade(40)).toBe('neutral');
    expect(toChatGrade(39)).toBe('bad');
  });

  it('범위를 벗어난 점수도 양 끝 등급으로 판정한다', () => {
    expect(toChatGrade(999)).toBe('perfect');
    expect(toChatGrade(-999)).toBe('bad');
  });

  it('같은 점수는 항상 같은 등급이 된다', () => {
    expect(toChatGrade(72)).toBe(toChatGrade(72));
  });

  it('돌려주는 값은 항상 정해진 등급 중 하나다', () => {
    for (let score = CHAT_SCORE_MIN; score <= CHAT_SCORE_MAX; score += 1) {
      expect(CHAT_GRADES).toContain(toChatGrade(score));
    }
  });
});

describe('RELATIONSHIP_START_SCORE', () => {
  it('모든 관계 단계에 시작값이 있다', () => {
    for (const relationship of RELATIONSHIP_OPTIONS) {
      expect(RELATIONSHIP_START_SCORE[relationship]).toBeGreaterThanOrEqual(
        CHAT_SCORE_MIN,
      );
      expect(RELATIONSHIP_START_SCORE[relationship]).toBeLessThanOrEqual(
        CHAT_SCORE_MAX,
      );
    }
  });
});
