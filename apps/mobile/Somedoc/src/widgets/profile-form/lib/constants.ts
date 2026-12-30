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
 * 직업군 선택지
 */
export const JOB_OPTIONS = [
  '학생(고등학생)',
  '직장인',
  '무직',
  '전문직',
  '프리랜서',
] as const;

/**
 * 직업군별 상세 직군 선택지
 * - 상세 직군이 없는 직업군(학생·무직)은 키를 두지 않는다
 * - 선택사항이므로 고르지 않아도 저장할 수 있다
 */
export const JOB_DETAIL_OPTIONS: Record<string, readonly string[]> = {
  전문직: [
    '의사·치과·한의사',
    '약사',
    '변호사·법조',
    '회계사·세무사',
    '교사·교수',
  ],
  직장인: [
    '기획·전략',
    '마케팅·광고',
    '영업·세일즈',
    'IT·개발',
    '금융·회계',
    '인사·총무',
    '제조·생산',
    '건설·엔지니어링',
    '의료·보건',
    '연구·R&D',
    '공공·행정',
  ],
  프리랜서: [
    '개발',
    '디자인',
    '영상·사진',
    '글쓰기·번역',
    '강사·과외',
    '크리에이터',
    '공방·수공예',
    '자영업·창업',
  ],
};
