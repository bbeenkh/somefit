---
name: svg
description: Use when adding or updating SVG icons — converting public/icons/*.svg into src/shared/ui/icons React components with svgr
---

# SVG 아이콘 — svgr 변환

실제 파일: `public/icons/*.svg`(원본), `src/shared/ui/icons/*.tsx`(컴포넌트), `scripts/svgr-template.cjs`, `scripts/svgo.config.cjs`.

svg를 `?react`로 직접 import하지 않는다. 원본을 `public/icons/`에 두고 svgr로 컴포넌트를 생성해 `@/shared/ui`에서 쓴다.

## 1. 원본 추가

`public/icons/ic-<name>.svg` (케밥 케이스). 파일명이 컴포넌트명이 된다: `ic-close.svg` → `IcClose.tsx`.

## 2. 변환

```bash
pnpm svg
```

`package.json`의 `svg` 스크립트 = `npx @svgr/cli` + 옵션 (설치 불필요):

| 옵션                                        | 효과                                                        |
| ------------------------------------------- | ----------------------------------------------------------- |
| `--template scripts/svgr-template.cjs`      | `Svg` 접두사 제거, named export, JSDoc `# IcX` 블록         |
| `--svgo-config scripts/svgo.config.cjs`     | Figma 잔여 속성(`preserveAspectRatio`, `style`, `id`) 제거  |
| `--replace-attr-values "#000=currentColor"` | 검정 fill → `currentColor` (className `text-*`로 색상 제어) |
| `--svg-props "width=24,height=24"`          | 기본 크기 24                                                |
| `--no-index`                                | barrel은 손으로 관리                                        |

디렉터리 전체를 변환하므로 기존 파일도 덮어쓴다. 손으로 다듬은 아이콘은 실행 후 `git checkout -- src/shared/ui/icons/<File>.tsx`로 되돌린다 (목록은 CLAUDE.md `프로젝트 고유 값`).

## 3. 후처리

1. JSDoc 설명 줄(`IcX 아이콘 (svgr 생성 — 설명 보강 필요)`)을 실제 설명으로 교체
2. `src/shared/ui/icons/index.ts`에 `export { IcX } from './IcX';` 추가
3. `Icons.stories.tsx`의 목록에 추가 (`storybook` 스킬)
4. 브랜드 컬러가 있는 로고류는 `--replace-attr-values`(검정만 치환)가 못 잡는다. 생성물의 브랜드 hex를 직접 `currentColor`로 바꾸거나, 색을 고정해야 하면 그대로 남긴다

## 4. 사용

```tsx
import { IcClose } from '@/shared/ui';

<IcClose className="size-6 text-gray-500" />;
```

## 실수

| 실수                               | 올바른 처리                                      |
| ---------------------------------- | ------------------------------------------------ |
| `import Icon from './x.svg?react'` | `public/icons`에 넣고 `pnpm svg`                 |
| tsx를 손으로 작성                  | 원본 svg가 없어 재생성 불가. svgr 출력 후 다듬기 |
| `fill="#000"` 그대로 남김          | `currentColor`여야 `text-*` 클래스가 먹음        |
| `<img src="/icons/ic-x.svg">`      | 색상·크기 제어 불가. 컴포넌트 사용               |
