---
name: storybook
description: Use when creating or modifying Storybook stories — Specs/Assets 문서 스토리, 컴포넌트 스토리, 디자인 토큰 시각화
---

# Storybook Story 작성 가이드라인

## 전제

- 스토리는 실제 컴포넌트를 렌더한다. 스토리 파일 안에서 UI 를 새로 구현하지 않는다 (타이포·컬러 팔레트 문서는 예외)
- Figma MCP 의 `get_screenshot` 은 쓰지 않는다. 막히면 작업을 멈추고 원인을 설명한다

## 파일 위치 / 설정

- 컴포넌트 스토리: 컴포넌트 옆에 co-locate (`src/shared/ui/<name>/<Name>.stories.tsx`, `src/entities/<domain>/ui/`, `src/widgets/<name>/ui/`)
- 문서 스토리 (컬러·타이포 = Specs, 아이콘 = Assets): `src/stories/<Name>.stories.tsx`
- `.storybook/main.ts`: `stories: ['../src/**/*.stories.@(ts|tsx)']`, addon은 `@storybook/addon-docs` + `@storybook/addon-a11y` (접근성 위반 자동 체크)
- `.storybook/preview.ts`: 전역 decorator로 `MemoryRouter > QueryClientProvider > NuqsTestingAdapter` 래핑 (`.ts`라 `React.createElement`로 작성). 라우터/쿼리/nuqs를 쓰는 컴포넌트도 스토리에서 추가 설정 없이 동작

## 기본 구조

`tags: ['autodocs']` 필수. 스토리 파일 상단 meta에도 JSDoc(`# 이름 스토리`).

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '@/shared/ui';

/**
 * # Button 컴포넌트 스토리
 * ---
 * Figma Button documentation 기반 variant
 * ---
 */
const meta: Meta<typeof Button> = {
  title: 'Atomic/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered', // 문서형 스토리는 'fullscreen'
    docs: { description: { component: '…' } }, // 아래 Docs 참조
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

export const Primary: Story = {
  render: () => <Button className="px-6">OK</Button>,
};
export const GhostClose: Story = {
  name: 'Ghost — 닫기',
  render: () => (
    <Button variant="ghost" aria-label="닫기">
      <IcClose className="size-5" />
    </Button>
  ),
};
```

- 스타일이 `className`으로 결정되는 컴포넌트는 `render`, props로 상태가 갈리는 컴포넌트는 `args`(상태별 스토리를 하나씩: 기본/선택/긴 텍스트/이미지 없음 등)
- 너비 고정이 필요하면 meta `decorators`로 래핑: `(Story) => <div className="w-[<디자인 기준폭>]"><Story /></div>`

## 카테고리 분류

| title prefix | 용도                                                  |
| ------------ | ----------------------------------------------------- |
| `Specs/`     | 디자인 토큰 스펙 문서 (색·타이포)                     |
| `Assets/`    | 에셋 카탈로그 (아이콘)                                |
| `Atomic/`    | `shared/ui` 원자 컴포넌트 (Figma Components 섹션 1:1) |
| `Molecules/` | 원자를 조합한 도메인/페이지 컴포넌트                  |

## Molecules (조합형 컴포넌트) 규칙

- 스토리 파일은 컴포넌트 옆에 co-locate (`entities/<domain>/ui/`, `widgets/<name>/ui/`)
- **기존 제작된 컴포넌트만을 조합하여 구현** — 새로운 원자 컴포넌트가 필요하면 구현하지 말고 사용자에게 보고 후 지시를 받는다
- title prefix: `Molecules/`

## 핵심 규칙

### 1. Tailwind 토큰 직접 사용

- arbitrary hex 값(`text-[#1E1E1F]`) 사용 금지
- 반드시 `tailwind.config.js`에 정의된 토큰 클래스를 쓴다
- 새 색상이 필요하면 먼저 `tailwind.config.js`에 토큰 등록 후 사용

### 2. 데이터 배열 + map 금지

- `BRAND_COLORS`, `NEUTRAL_COLORS` 같은 상수 배열을 만들어 `.map()`으로 렌더링하지 않는다
- 각 요소에 Tailwind 클래스를 직접 마크업한다
- 스토리는 코드 자체가 문서이므로, 읽었을 때 어떤 토큰이 어디에 쓰이는지 바로 보여야 한다

### 3. 불필요한 서브 컴포넌트 금지

- 스토리 내에서만 쓰이는 `ColorSwatch`, `RoleRow` 같은 헬퍼 컴포넌트를 만들지 않는다
- 반복 마크업이더라도 인라인으로 직접 작성한다

### 4. style 속성 대신 Tailwind 클래스

- `style={{ backgroundColor: color }}` 같은 인라인 스타일 사용 금지
- `tailwind.config.js` 의 토큰 클래스로 대체

## 컬러 팔레트 스토리 작성법

Figma 컬러 팔레트 시안을 스토리로 옮길 때:

1. **Figma에서 색상 값 추출** → `tailwind.config.js`의 `theme.extend.colors`에 토큰 등록
2. **스토리에서는 토큰 클래스만 사용** — hex 는 견본 옆 설명 텍스트로만
3. **레이아웃은 Figma 시안 구조 그대로** — 섹션 헤더, 색상 견본, 역할 매핑 테이블, 사용 가이드 노트

마크업 예시는 `src/stories/ColorPalette.stories.tsx`(색 견본·역할 테이블)와 `Typography.stories.tsx`를 그대로 본다.

## Docs 작성 방식

별도 문서용 렌더 컴포넌트를 만들지 않는다. `parameters.docs.description.component`에 마크다운 문자열로 작성. 문자열 연결(`'…\n' +`) 또는 `[…].join('\n')` 둘 다 사용 중.

- variant: 컴포넌트의 variant (있는 경우만)
- props: 컴포넌트의 props이름, 타입, 설명
- example: 컴포넌트 사용 예시 코드블록

````tsx
docs: {
  description: {
    component:
      '기본 높이·radius·타이포를 포함하는 버튼 컴포넌트.\n\n' +
      '### Variant\n' +
      '| variant | 배경 | 텍스트 | 용도 |\n' +
      '|---|---|---|---|\n' +
      '| `default` | 브랜드 토큰 | white | 주요 액션 |\n\n' +
      '### Props\n' +
      '| prop | 타입 | 설명 |\n|---|---|---|\n| `variant` | `default \\| ghost` | 버튼 스타일 |\n\n' +
      '### Example\n```tsx\n<Button className="px-6">확인</Button>\n```',
  },
},
````

### 규칙

- 실제 컴포넌트를 `component`에 연결하고, 스토리 variant별로 `args` 또는 `render`를 지정
- 컴포넌트 JSDoc은 `component` 스킬 참조
