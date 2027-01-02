import { CHAT_GRADES, toChatGrade } from '@somedoc/enums';
import { GRADE_LABELS, getGradeLabel } from '../chatGrade';

describe('getGradeLabel', () => {
  it('등급마다 정해진 문구를 돌려준다', () => {
    expect(getGradeLabel('perfect')).toBe('깊은 인상을 남겼어요');
    expect(getGradeLabel('good')).toBe('호감이 생겼어요');
    expect(getGradeLabel('neutral')).toBe('노력하면 더 좋아질 수 있어요');
    expect(getGradeLabel('bad')).toBe('아직은 어색해요');
  });

  it('선택지에 없는 값은 중간 등급 문구로 받는다', () => {
    expect(getGradeLabel('legendary')).toBe(GRADE_LABELS.neutral);
    expect(getGradeLabel('')).toBe(GRADE_LABELS.neutral);
  });

  it('어떤 등급에서도 내부 키를 문구로 내보내지 않는다', () => {
    for (const grade of CHAT_GRADES) {
      expect(getGradeLabel(grade)).not.toContain(grade);
    }
  });

  it('점수로 판정한 등급도 문구로 바뀐다', () => {
    expect(getGradeLabel(toChatGrade(90))).toBe(GRADE_LABELS.perfect);
    expect(getGradeLabel(toChatGrade(10))).toBe(GRADE_LABELS.bad);
  });
});
