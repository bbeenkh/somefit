// @somedoc/enums — 공통 열거형 모듈

/**
 * # JOB_CATEGORIES
 * ---
 * - 간단설명: 직업군 선택지 (프로필 입력 2단계)
 * - 제약사항 및 특이사항:
 *   - 자유 입력을 받지 않는 고정 옵션이다. 직업 문자열이 AI 프롬프트에 그대로 들어가므로
 *     자유 입력을 열면 프롬프트 인젝션 통로가 된다
 *   - '기타'는 고정 옵션 1개로만 두고 상세 직군을 받지 않는다
 *   - 클라이언트 선택지와 서버 검증이 같은 값을 써야 해서 공용 패키지에 둔다
 * ---
 * @example
 * JOB_CATEGORIES.includes('직장인') // true
 */
export const JOB_CATEGORIES = [
  '학생',
  '직장인',
  '전문직',
  '자영업',
  '기타',
] as const;

/** 직업군 */
export type JobCategory = (typeof JOB_CATEGORIES)[number];

/**
 * # JOB_DETAIL_OPTIONS
 * ---
 * - 간단설명: 직업군별 상세 직군 선택지
 * - 제약사항 및 특이사항:
 *   - 상세 직군은 선택 항목이라 고르지 않아도 된다
 *   - 키가 없는 직업군(학생·기타)은 상세 직군을 고를 수 없다
 * ---
 * @example
 * JOB_DETAIL_OPTIONS.자영업 // ['요식업', '서비스업', '프리랜서']
 */
export const JOB_DETAIL_OPTIONS = {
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
  전문직: [
    '의사·치과·한의사',
    '약사',
    '변호사·법조',
    '회계사·세무사',
    '교사·교수',
  ],
  자영업: ['요식업', '서비스업', '프리랜서'],
} as const satisfies Partial<Record<JobCategory, readonly string[]>>;

/**
 * # getJobDetails
 * ---
 * - 간단설명: 직업군에 해당하는 상세 직군 목록을 돌려준다
 * - 제약사항 및 특이사항: 상세 직군이 없는 직업군이거나 값이 없으면 undefined
 * ---
 * @param category 직업군
 * ---
 * @example
 * getJobDetails('기타') // undefined
 */
export function getJobDetails(
  category?: string,
): readonly string[] | undefined {
  if (!category) return undefined;

  return (JOB_DETAIL_OPTIONS as Record<string, readonly string[]>)[category];
}

/**
 * # isValidJobPair
 * ---
 * - 간단설명: 직업군·상세 직군 조합이 선택지에 있는 값인지 검증한다
 * - 제약사항 및 특이사항:
 *   - 상세 직군은 선택 항목이므로 없는 것(undefined)은 통과한다
 *   - 상세 직군을 받지 않는 직업군에 상세 직군이 붙으면 실패한다
 * ---
 * @param category 직업군
 * @param detail 상세 직군 (선택)
 * ---
 * @example
 * isValidJobPair('직장인', 'IT·개발') // true
 * isValidJobPair('학생', 'IT·개발')   // false
 */
export function isValidJobPair(category: string, detail?: string): boolean {
  if (!(JOB_CATEGORIES as readonly string[]).includes(category)) return false;
  if (detail === undefined) return true;

  return Boolean(getJobDetails(category)?.includes(detail));
}

/**
 * # GENDER_OPTIONS
 * ---
 * - 간단설명: 성별 선택지 (프로필 입력)
 * - 제약사항 및 특이사항:
 *   - JOB_CATEGORIES와 같은 이유로 고정 옵션이다. 프로필 값은 AI 프롬프트에 그대로
 *     들어가므로 자유 입력을 열면 프롬프트 인젝션 통로가 된다
 * ---
 * @example
 * GENDER_OPTIONS.includes('여성') // true
 */
export const GENDER_OPTIONS = ['여성', '남성'] as const;

/** 성별 */
export type Gender = (typeof GENDER_OPTIONS)[number];

/**
 * # MBTI_TYPES
 * ---
 * - 간단설명: MBTI 16유형 선택지
 * - 제약사항 및 특이사항:
 *   - 스토리보드 그리드 순서(4열 × 4행)를 그대로 따른다. 화면이 이 순서대로 그린다
 * ---
 * @example
 * MBTI_TYPES.includes('ENFP') // true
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

/** MBTI 유형 */
export type MbtiType = (typeof MBTI_TYPES)[number];

/**
 * # DATING_STYLE_OPTIONS
 * ---
 * - 간단설명: 연애 스타일 선택지 (자가진단)
 * ---
 * @example
 * DATING_STYLE_OPTIONS.includes('리드형') // true
 */
export const DATING_STYLE_OPTIONS = ['리드형', '맞춤형', '반반'] as const;

/** 연애 스타일 */
export type DatingStyle = (typeof DATING_STYLE_OPTIONS)[number];

/**
 * # RELATIONSHIP_OPTIONS
 * ---
 * - 간단설명: 관계 단계 선택지 (대화 상황 입력)
 * - 제약사항 및 특이사항:
 *   - 롤플레이 프롬프트에 그대로 들어가는 값이라 고정 옵션으로만 받는다
 * ---
 * @example
 * RELATIONSHIP_OPTIONS.includes('썸 2주차') // true
 */
export const RELATIONSHIP_OPTIONS = [
  '첫 소개팅',
  '썸 2주차',
  '연애 3개월',
  '권태기',
] as const;

/** 관계 단계 */
export type Relationship = (typeof RELATIONSHIP_OPTIONS)[number];

/**
 * # PLACE_OPTIONS
 * ---
 * - 간단설명: 대화 장소 선택지 (대화 상황 입력)
 * - 제약사항 및 특이사항:
 *   - 롤플레이 프롬프트에 그대로 들어가는 값이라 고정 옵션으로만 받는다
 * ---
 * @example
 * PLACE_OPTIONS.includes('카페') // true
 */
export const PLACE_OPTIONS = ['카페', '식당', '메신저', '없음'] as const;

/** 대화 장소 */
export type Place = (typeof PLACE_OPTIONS)[number];
