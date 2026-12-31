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
