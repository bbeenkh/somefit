/**
 * # getAge
 * ---
 * - 간단설명: 생년월일(YYYY-MM-DD)로 만 나이를 계산한다
 * - 제약사항 및 특이사항:
 *   - 형식이 잘못됐거나 비어 있으면 0을 돌려준다
 *   - dayjs를 쓰는 @somefit/utils는 lodash-es(ESM) 때문에 모바일 jest에서 변환되지 않아 쓰지 않는다
 * ---
 * @param birthDate 생년월일 (YYYY-MM-DD)
 * @param base 기준일 (기본값: 오늘)
 * ---
 * @example
 * getAge('1996-03-02') // 30
 */
export function getAge(birthDate: string, base: Date = new Date()): number {
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return 0;

  let age = base.getFullYear() - birth.getFullYear();
  const monthDiff = base.getMonth() - birth.getMonth();
  const dayDiff = base.getDate() - birth.getDate();

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) age -= 1;

  return age;
}
