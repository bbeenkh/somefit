import React from 'react';
import { Pressable, type PressableProps } from 'react-native';
import { twMerge } from '../utils/twMerge';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'dark' | 'link';
type ButtonSize = 'sm' | 'md' | 'lg';

interface IButtonProps extends PressableProps {
  /** 버튼 스타일 변형 */
  variant?: ButtonVariant;
  /** 버튼 크기 (기본값: 'md') */
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-primary rounded-md active:opacity-80',
  secondary:
    'bg-surface border border-primary rounded-md active:bg-primary-light',
  ghost: 'bg-transparent border border-primary rounded-md active:opacity-80',
  dark: 'bg-text-primary rounded-md active:opacity-80',
  link: 'active:opacity-70',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-sm py-xs',
  md: 'px-md py-md h-[56px]',
  lg: 'px-lg py-md h-[56px]',
};

/** 배경 밝기에 따른 기본 글자색 (어두운 배경=흰색, 밝은 배경=검은색) */
const variantTextStyles: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-black',
  ghost: 'text-black',
  dark: 'text-white',
  link: 'text-black',
};

/**
 * # Button
 * ---
 * - 간단설명: 디자인시스템 버튼 컴포넌트
 * - variant로 스타일 변형, size로 크기 조절
 * - 글자색은 배경 밝기에 따라 자동 적용된다 (어두운 배경=흰색, 밝은 배경=검은색)
 * - 제약사항:
 *   - children에 텍스트를 직접 넣지 말고 Typography 등을 사용할 것
 *   - children에 직접 `text-*` 색상 클래스를 주면 그 값이 우선한다 (삭제 버튼의 text-danger 등)
 * ---
 * @param variant 버튼 스타일 변형 (primary, secondary, ghost, dark, link)
 * @param size 버튼 크기 (sm, md, lg)
 * @param children 버튼 내부 콘텐츠
 * ---
 * @example
 * <Button variant="primary" size="lg" onPress={handleSubmit}>
 *   <Typography variant="label-md">확인</Typography>
 * </Button>
 */
export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  disabled,
  ...props
}: IButtonProps) {
  const textClassName = disabled ? 'text-black' : variantTextStyles[variant];

  return (
    <Pressable
      className={twMerge(
        'items-center justify-center',
        variantStyles[variant],
        sizeStyles[size],
        disabled && 'bg-text-disabled',
        className,
      )}
      disabled={disabled}
      {...props}
    >
      {React.Children.map(children, child =>
        React.isValidElement<{ className?: string }>(child)
          ? React.cloneElement(child, {
              className: twMerge(textClassName, child.props.className),
            })
          : child,
      )}
    </Pressable>
  );
}

export default Button;
