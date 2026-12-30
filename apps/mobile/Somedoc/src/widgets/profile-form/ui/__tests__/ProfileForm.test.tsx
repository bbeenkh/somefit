/**
 * # 프로필 입력 폼 위젯 테스트
 * ---
 * - 간단설명: 1단계(성별·MBTI), 2단계(이름·생년월일·연애 스타일·직업) 위젯 동작 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ProfileBasicStep } from '../ProfileBasicStep';
import { ProfileDetailStep } from '../ProfileDetailStep';

describe('ProfileBasicStep', () => {
  it('안내 문구와 진행 단계를 보여준다', async () => {
    const { getByText } = await render(
      <ProfileBasicStep
        guideMessage="상대방을 알려주세요"
        ctaLabel="다음"
        onSubmit={jest.fn()}
      />,
    );

    expect(getByText('상대방을 알려주세요')).toBeTruthy();
    expect(getByText('1 / 2')).toBeTruthy();
  });

  it('성별 2종과 MBTI 16유형을 모두 보여준다', async () => {
    const { getByText } = await render(
      <ProfileBasicStep
        guideMessage="나를 알려주세요"
        ctaLabel="다음"
        onSubmit={jest.fn()}
      />,
    );

    expect(getByText('여성')).toBeTruthy();
    expect(getByText('남성')).toBeTruthy();
    expect(getByText('ISTJ')).toBeTruthy();
    expect(getByText('ENTJ')).toBeTruthy();
    expect(getByText('모름 · 2문항으로 찾기')).toBeTruthy();
  });

  it('선택지를 누르면 선택 상태가 바뀐다', async () => {
    const { getByLabelText } = await render(
      <ProfileBasicStep
        guideMessage="상대방을 알려주세요"
        ctaLabel="다음"
        onSubmit={jest.fn()}
      />,
    );

    await fireEvent.press(getByLabelText('ENFP 선택'));

    expect(getByLabelText('ENFP 선택').props.accessibilityState).toEqual({
      selected: true,
    });
  });

  it('성별과 MBTI를 모두 고르기 전에는 다음으로 갈 수 없다', async () => {
    const onSubmit = jest.fn();
    const { getByText } = await render(
      <ProfileBasicStep
        guideMessage="상대방을 알려주세요"
        ctaLabel="다음"
        onSubmit={onSubmit}
      />,
    );

    await fireEvent.press(getByText('다음'));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('성별과 MBTI를 고르고 CTA를 누르면 선택값을 넘긴다', async () => {
    const onSubmit = jest.fn();
    const { getByText, getByLabelText } = await render(
      <ProfileBasicStep
        guideMessage="상대방을 알려주세요"
        ctaLabel="다음"
        onSubmit={onSubmit}
      />,
    );

    await fireEvent.press(getByLabelText('여성 선택'));
    await fireEvent.press(getByLabelText('ENFP 선택'));
    await fireEvent.press(getByText('다음'));

    expect(onSubmit).toHaveBeenCalledWith({ gender: '여성', mbti: 'ENFP' });
  });

  it('initial을 주면 기존 선택이 채워진 채로 시작한다', async () => {
    const onSubmit = jest.fn();
    const { getByText, getByLabelText } = await render(
      <ProfileBasicStep
        guideMessage="상대방을 알려주세요"
        ctaLabel="다음"
        initial={{ gender: '남성', mbti: 'INTJ' }}
        onSubmit={onSubmit}
      />,
    );

    expect(getByLabelText('INTJ 선택').props.accessibilityState).toEqual({
      selected: true,
    });

    await fireEvent.press(getByText('다음'));

    expect(onSubmit).toHaveBeenCalledWith({ gender: '남성', mbti: 'INTJ' });
  });
});

describe('ProfileDetailStep', () => {
  /** 2단계를 통과시키는 최소 입력 */
  const FILLED = {
    name: '서연',
    birthDate: '1996-03-02',
    datingStyle: '리드형',
    job: '직장인',
  };

  it('2단계 진행 표시와 안내 문구를 보여준다', async () => {
    const { getByText } = await render(
      <ProfileDetailStep
        guideMessage="상대방 정보를 더 알려주세요"
        ctaLabel="상대방 정보 저장"
        onSubmit={jest.fn()}
      />,
    );

    expect(getByText('2 / 2')).toBeTruthy();
    expect(getByText('상대방 정보를 더 알려주세요')).toBeTruthy();
  });

  it('이름·생년월일·연애 스타일·직업 입력 항목을 보여준다', async () => {
    const { getByText, getByPlaceholderText } = await render(
      <ProfileDetailStep
        guideMessage="상대방 정보를 더 알려주세요"
        ctaLabel="상대방 정보 저장"
        onSubmit={jest.fn()}
      />,
    );

    expect(getByPlaceholderText('이름을 입력해 주세요')).toBeTruthy();
    expect(getByText('생년월일 선택')).toBeTruthy();
    expect(getByText('리드형')).toBeTruthy();
    expect(getByText('반반')).toBeTruthy();
    expect(getByText('프리랜서')).toBeTruthy();
  });

  it('항목을 다 채우기 전에는 저장할 수 없다', async () => {
    const onSubmit = jest.fn();
    const { getByText } = await render(
      <ProfileDetailStep
        guideMessage="상대방 정보를 더 알려주세요"
        ctaLabel="상대방 정보 저장"
        onSubmit={onSubmit}
      />,
    );

    await fireEvent.press(getByText('상대방 정보 저장'));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('항목을 다 채우고 CTA를 누르면 입력값을 넘긴다', async () => {
    const onSubmit = jest.fn();
    const { getByText, getByLabelText, getByPlaceholderText } = await render(
      <ProfileDetailStep
        guideMessage="상대방 정보를 더 알려주세요"
        ctaLabel="상대방 정보 저장"
        onSubmit={onSubmit}
      />,
    );

    await fireEvent.changeText(
      getByPlaceholderText('이름을 입력해 주세요'),
      '서연',
    );
    await fireEvent.press(getByLabelText('생년월일 선택'));
    await fireEvent.press(getByLabelText('날짜 선택기'));
    await fireEvent.press(getByLabelText('리드형 선택'));
    await fireEvent.press(getByLabelText('직장인 선택'));
    await fireEvent.press(getByText('상대방 정보 저장'));

    expect(onSubmit).toHaveBeenCalledWith(FILLED);
  });

  it('initial을 주면 기존 값이 채워진 채로 시작한다', async () => {
    const onSubmit = jest.fn();
    const { getByText } = await render(
      <ProfileDetailStep
        guideMessage="상대방 정보를 더 알려주세요"
        ctaLabel="상대방 정보 저장"
        initial={FILLED}
        onSubmit={onSubmit}
      />,
    );

    expect(getByText('1996-03-02')).toBeTruthy();

    await fireEvent.press(getByText('상대방 정보 저장'));

    expect(onSubmit).toHaveBeenCalledWith(FILLED);
  });
});
