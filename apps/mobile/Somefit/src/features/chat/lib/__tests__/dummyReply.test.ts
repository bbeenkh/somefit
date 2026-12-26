import { getDummyReply } from '../dummyReply';

describe('getDummyReply', () => {
  it('턴마다 다른 응답을 돌려준다', () => {
    expect(getDummyReply(1)).not.toBe(getDummyReply(2));
  });

  it('응답 문구를 다 쓰면 처음부터 다시 돈다', () => {
    expect(getDummyReply(6)).toBe(getDummyReply(1));
  });

  it('턴이 1보다 작아도 응답을 돌려준다', () => {
    expect(getDummyReply(0)).toBe(getDummyReply(1));
  });
});
