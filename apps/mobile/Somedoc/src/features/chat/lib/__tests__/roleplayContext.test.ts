/**
 * # roleplayContext 테스트
 * ---
 * - 간단설명: 롤플레이 설정 변환과 대화 히스토리 변환 검증
 */

import { buildRoleplayContext, toChatHistory } from '../roleplayContext';
import type { IProfileFields } from '@/shared/types';

/** 테스트용 상대방 */
const PARTNER: IProfileFields = {
  name: '서연',
  gender: '여성',
  birthDate: '1997-07-11',
  mbti: 'ENFP',
  job: '전문직',
  datingStyle: '맞춤형',
};

/** 테스트용 내 정보 */
const ME: IProfileFields = { ...PARTNER, name: '보빈', gender: '남성' };

describe('buildRoleplayContext', () => {
  it('생년월일 대신 만 나이를 담는다', () => {
    const context = buildRoleplayContext(
      PARTNER,
      { relationship: '썸 2주차', place: '카페' },
      null,
    );

    expect(context.partner).not.toHaveProperty('birthDate');
    expect(context.partner.age).toBeGreaterThan(0);
    expect(context.partner.name).toBe('서연');
  });

  it('관계 단계와 장소를 그대로 전달한다', () => {
    const context = buildRoleplayContext(
      PARTNER,
      { relationship: '연애 3개월', place: '식당' },
      null,
    );

    expect(context.relationship).toBe('연애 3개월');
    expect(context.place).toBe('식당');
  });

  it('내 정보가 없으면 me를 넣지 않는다', () => {
    const context = buildRoleplayContext(
      PARTNER,
      { relationship: '첫 소개팅', place: '카페' },
      null,
    );

    expect(context).not.toHaveProperty('me');
  });

  it('내 정보가 있으면 me로 함께 보낸다', () => {
    const context = buildRoleplayContext(
      PARTNER,
      { relationship: '첫 소개팅', place: '카페' },
      ME,
    );

    expect(context.me?.name).toBe('보빈');
  });
});

describe('AC-5 AI 전달', () => {
  it('상세 직군이 있으면 롤플레이 컨텍스트에 jobDetail이 담긴다', () => {
    const context = buildRoleplayContext(
      { ...PARTNER, job: '직장인', jobDetail: 'IT·개발' },
      { relationship: '썸 2주차', place: '카페' },
      null,
    );

    expect(context.partner.jobDetail).toBe('IT·개발');
  });

  it('상세 직군이 없으면 jobDetail 키가 없다', () => {
    const context = buildRoleplayContext(
      PARTNER,
      { relationship: '썸 2주차', place: '카페' },
      null,
    );

    expect(context.partner).not.toHaveProperty('jobDetail');
  });
});

describe('toChatHistory', () => {
  it('내 메시지는 user, 상대 메시지는 model로 바꾼다', () => {
    const history = toChatHistory([
      { id: '1', text: '안녕!', time: '오후 3:18', mine: true },
      { id: '2', text: '안녕 :)', time: '오후 3:19', mine: false },
    ]);

    expect(history).toEqual([
      { role: 'user', content: '안녕!' },
      { role: 'model', content: '안녕 :)' },
    ]);
  });

  it('메시지가 없으면 빈 배열을 돌려준다', () => {
    expect(toChatHistory([])).toEqual([]);
  });
});
