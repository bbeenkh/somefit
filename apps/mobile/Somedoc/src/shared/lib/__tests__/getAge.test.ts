import { getAge } from '../getAge';

/** 기준일 — 2026-12-26 */
const BASE = new Date(2026, 11, 26);

describe('getAge', () => {
  it('올해 생일이 지났으면 만 나이를 돌려준다', () => {
    expect(getAge('1996-03-02', BASE)).toBe(30);
  });

  it('올해 생일이 아직 안 지났으면 한 살 적게 돌려준다', () => {
    expect(getAge('1996-12-31', BASE)).toBe(29);
  });

  it('생일 당일이면 만 나이가 오른다', () => {
    expect(getAge('1996-12-26', BASE)).toBe(30);
  });

  it('값이 없거나 형식이 잘못되면 0을 돌려준다', () => {
    expect(getAge('', BASE)).toBe(0);
    expect(getAge('생일없음', BASE)).toBe(0);
  });
});
