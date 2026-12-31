/**
 * 성별 선택지
 */
export const GENDER_OPTIONS = ['여성', '남성'] as const;

/**
 * MBTI 16유형 — 스토리보드 그리드 순서(4열 × 4행)를 그대로 따른다
 */
export const MBTI_TYPES = [
  'ISTJ',
  'ISFJ',
  'INFJ',
  'INTJ',
  'ISTP',
  'ISFP',
  'INFP',
  'INTP',
  'ESTP',
  'ESFP',
  'ENFP',
  'ENTP',
  'ESTJ',
  'ESFJ',
  'ENFJ',
  'ENTJ',
] as const;

/**
 * 연애 스타일 선택지 (자가진단)
 */
export const DATING_STYLE_OPTIONS = ['리드형', '맞춤형', '반반'] as const;

/**
 * 직업군·상세 직군 선택지
 * - 서버 검증과 같은 값을 써야 해서 @somedoc/enums에 두고 여기서는 재노출만 한다
 */
export { JOB_CATEGORIES as JOB_OPTIONS, getJobDetails } from '@somedoc/enums';
