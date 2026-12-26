/**
 * # DateField 테스트
 * ---
 * - 간단설명: 생년월일 필드의 표시값과 네이티브 피커 선택 반영 검증
 */

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { DateField } from '../DateField';

describe('DateField', () => {
  it('값이 없으면 안내 문구를 보여준다', async () => {
    const { getByText } = await render(
      <DateField
        label="생년월일"
        placeholder="생년월일 선택"
        onChange={jest.fn()}
      />,
    );

    expect(getByText('생년월일 선택')).toBeTruthy();
  });

  it('값이 있으면 선택된 날짜를 보여준다', async () => {
    const { getByText, queryByText } = await render(
      <DateField
        label="생년월일"
        placeholder="생년월일 선택"
        value="1996-03-02"
        onChange={jest.fn()}
      />,
    );

    expect(getByText('1996-03-02')).toBeTruthy();
    expect(queryByText('생년월일 선택')).toBeNull();
  });

  it('누르기 전에는 날짜 선택기가 열려 있지 않다', async () => {
    const { queryByLabelText } = await render(
      <DateField
        label="생년월일"
        placeholder="생년월일 선택"
        onChange={jest.fn()}
      />,
    );

    expect(queryByLabelText('날짜 선택기')).toBeNull();
  });

  it('필드를 누르면 날짜 선택기가 열린다', async () => {
    const { getByLabelText } = await render(
      <DateField
        label="생년월일"
        placeholder="생년월일 선택"
        onChange={jest.fn()}
      />,
    );

    await fireEvent.press(getByLabelText('생년월일 선택'));

    expect(getByLabelText('날짜 선택기')).toBeTruthy();
  });

  it('날짜를 고르면 YYYY-MM-DD로 onChange를 호출하고 선택기를 닫는다', async () => {
    const onChange = jest.fn();
    const { getByLabelText, queryByLabelText } = await render(
      <DateField
        label="생년월일"
        placeholder="생년월일 선택"
        onChange={onChange}
      />,
    );

    await fireEvent.press(getByLabelText('생년월일 선택'));
    await fireEvent.press(getByLabelText('날짜 선택기'));

    expect(onChange).toHaveBeenCalledWith('1996-03-02');
    expect(queryByLabelText('날짜 선택기')).toBeNull();
  });
});
