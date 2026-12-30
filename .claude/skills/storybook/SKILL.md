---
name: storybook
description: Use when creating or modifying Storybook stories (*.stories.tsx) — component stories, Specs/Assets docs stories, design token visualization
---

# Storybook 스토리

## 위치와 title

| 종류                      | title prefix | 위치                                                                |
| ------------------------- | ------------ | ------------------------------------------------------------------- |
| 디자인 토큰 (색·타이포)   | `Specs/`     | `src/stories/<Name>.stories.tsx`                                    |
| 아이콘                    | `Assets/`    | `src/stories/<Name>.stories.tsx`                                    |
| `shared/ui` 원자 컴포넌트 | `Atomic/`    | `src/shared/ui/<name>/<Name>.stories.tsx`                           |
| 조합형 컴포넌트           | `Molecules/` | 컴포넌트 옆 (`src/entities/<domain>/ui/`, `src/widgets/<name>/ui/`) |

## 규칙

- 실제 컴포넌트를 렌더한다. 스토리 안에서 UI를 새로 구현하지 않는다 (타이포·컬러 문서는 예외).
- 스타일·디자인 요소(색·폰트·여백·정렬·보더·애니메이션)의 확인은 테스트가 아니라 스토리가 담당한다. variant·상태별 스토리로 눈에 보이게 남긴다.
- `Molecules/`는 기존 컴포넌트만 조합한다. 새 원자 컴포넌트가 필요하면 만들지 말고 사용자에게 보고한 뒤 지시를 기다린다.
- 색은 `tailwind.config.js` 토큰 클래스만 쓴다. 없는 색은 토큰을 먼저 등록한다. `text-[#1E1E1F]` 같은 arbitrary hex와 `style={{}}`는 금지.
- 상수 배열 + `.map()` 렌더링 금지. 반복되더라도 요소마다 직접 마크업한다.
- 스토리 전용 헬퍼 컴포넌트(`ColorSwatch` 등) 금지. 인라인으로 작성한다.
- Figma MCP `get_screenshot` 금지. 막히면 멈추고 원인을 설명한다.
- 라우터·react-query·nuqs는 `.storybook/preview.ts`가 전역으로 감싼다. 스토리에 provider를 추가하지 않는다.

## 템플릿

````tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button, IcClose } from '@/shared/ui';

/**
 * # Button 컴포넌트 스토리
 * ---
 * Figma Button documentation 기반 variant
 * ---
 */
const meta: Meta<typeof Button> = {
  title: 'Atomic/Button',
  component: Button,
  tags: ['autodocs'], // 필수
  parameters: {
    layout: 'centered', // 문서형 스토리는 'fullscreen'
    docs: {
      description: {
        component:
          '기본 높이·radius·타이포를 포함하는 버튼 컴포넌트.\n\n' +
          '### Variant\n' +
          '| variant | 배경 | 텍스트 | 용도 |\n|---|---|---|---|\n' +
          '| `default` | 브랜드 토큰 | white | 주요 액션 |\n\n' +
          '### Props\n' +
          '| prop | 타입 | 설명 |\n|---|---|---|\n' +
          '| `variant` | `default \\| ghost` | 버튼 스타일 |\n\n' +
          '### Example\n```tsx\n<Button className="px-6">확인</Button>\n```',
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'ghost'],
      description: '버튼 스타일 variant',
    },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const GhostClose: Story = {
  name: 'Ghost — 닫기',
  render: () => (
    <Button variant="ghost" aria-label="닫기">
      <IcClose className="size-5" />
    </Button>
  ),
};
````

- `className`으로 스타일이 정해지면 `render`, props로 상태가 갈리면 `args`를 쓴다. `args`는 상태마다 스토리 하나씩 (기본/선택/긴 텍스트/이미지 없음 등).
- Docs는 `docs.description.component`에 마크다운 문자열로 Variant(있을 때만)·Props·Example을 쓴다. 문서용 렌더 컴포넌트를 만들지 않는다.
- 너비 고정: meta에 `decorators: [(Story) => <div className="w-[<디자인 기준폭>]"><Story /></div>]`
- 컴포넌트 자체의 JSDoc은 `component` 스킬을 따른다.

## 컬러 팔레트

1. Figma에서 색상 값을 추출해 `tailwind.config.js`의 `theme.extend.colors`에 등록한다.
2. 견본은 토큰 클래스로 칠하고, hex는 옆 설명 텍스트에만 쓴다.
3. Figma 시안 구조(섹션 헤더, 견본, 역할 테이블, 가이드 노트)를 그대로 따른다.

참고 구현: `src/stories/ColorPalette.stories.tsx`, `src/stories/Typography.stories.tsx`
