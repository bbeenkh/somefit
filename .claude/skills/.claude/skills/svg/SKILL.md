---
name: svg
description: Use when adding or updating SVG icons — converts public/icons/*.svg into src/shared/ui/icons React components with svgr (pnpm svg)
---

# SVG 아이콘

## 절차

1. 원본을 `public/icons/ic-<name>.svg`(케밥 케이스)에 추가한다. `ic-close.svg` → `IcClose.tsx`
2. `pnpm svg` 실행. 디렉터리 전체를 변환해 기존 파일도 덮어쓴다.
3. 손으로 다듬은 아이콘(목록: CLAUDE.md `프로젝트 고유 값`)은 `git checkout -- src/shared/ui/icons/<File>.tsx`로 되돌린다.
4. 생성된 JSDoc의 `설명 보강 필요` 줄을 실제 설명으로 바꾼다.
5. `src/shared/ui/icons/index.ts`에 `export { IcX } from './IcX';`를 추가한다. 자동 생성되지 않는다.
6. `Icons.stories.tsx` 목록에 추가한다 (`storybook` 스킬).

## 색상

- `#000`만 `currentColor`로 자동 치환된다. 다른 hex는 생성물에서 직접 `currentColor`로 바꾼다.
- 색을 고정해야 하는 로고는 hex를 그대로 둔다.

## 사용

```tsx
import { IcClose } from '@/shared/ui';

<IcClose className="size-6 text-gray-500" />; // 기본 크기 24
```

## 금지

- `import Icon from './x.svg?react'`
- `<img src="/icons/ic-x.svg">`
- 원본 svg 없이 아이콘 tsx를 손으로 작성

변환 설정: `package.json`의 `svg` 스크립트, `scripts/svgr-template.cjs`, `scripts/svgo.config.cjs`
