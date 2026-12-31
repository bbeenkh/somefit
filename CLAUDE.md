# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
Bundle id/App id: com.bnlab.somedoc

# Project Summary

- AI 연애 시뮬레이터 및 피드백 앱
- Mobile + Server 2개 앱 운영 중 (Web 앱은 워크스페이스 정의만 존재, 미구현)

# 도메인/기획 관련 자료

- 주어지는 jira 티켓 url에 추가할 예정, mcp 사용해 읽을것

# 케이스

- storybook: xxx.stories.tsx
- test: xxx.test.ts / xxx.spec.ts
- compoent: PascalCase
- others: camelCase

# 테스트 범위

- 스타일·디자인 요소는 테스트 항목에서 제외한다
  - 제외 예: 색상, 글자색, 폰트/타이포, 여백·간격, 정렬, 보더/라운딩, className·style 값, 애니메이션
  - 이유: 디자인은 자주 바뀌고 값 자체를 단정하면 변경마다 테스트가 깨진다. 눈으로 확인하는 영역은 Storybook이 담당한다
- 테스트는 동작과 로직만 검증한다 (계산 결과, 상태 전이, 분기, 화면 이동, 표시 여부)
- "보이는가"는 테스트하되 "어떻게 보이는가"는 테스트하지 않는다

# jsdoc 작성

- 각 작성한 요소의 스펙에 대해 jsdoc 형식의 간단 문서를 작성해야 한다
- 한국어로 작성하며, 함수, 변수, 클래스 등의 경우 요소 바로 위에 작성
- 예시
  ---

* - 간단설명: 무슨역할인지 1줄로 설명
  - 제약사항 및 특이사항: 있으면 목록별로 나열
  ---
  @param: 쿼리파라미터
  ex) @param children react children
  ---
* @example: 간단예제

# 작업 순서: 신규 작업 시, 반드시 다음 플로우를 준수하여 작업 진행할 것

- ./workflow.md파일 참고

## Package Manager & Runtime

- **Package manager**: pnpm 9.15.9 (use `pnpm`, not `npm` or `yarn`)
- **Node.js**: >= 18 (Volta 26.15.1)
- **Monorepo tool**: Turborepo 2.10 — all tasks run through `turbo`

## Architecture

```
somedoc/
├── apps/
│   ├── mobile/Somedoc/            # React Native 모바일 앱 (somedoc-mobile)
│   └── server/somedoc-server/     # NestJS 백엔드 서버 (somedoc-server)
├── packages/
│   │                                  # (ui 패키지 제거됨 — 디자인시스템은 apps/mobile/Somedoc/src/shared/ui)
│   ├── authmanager/                   # @somedoc/authmanager — 인증 상태 관리 (Zustand)
│   ├── schemas/                       # @somedoc/schemas — 공용 Zod 스키마
│   ├── types/                         # @somedoc/types — 공용 TypeScript 타입
│   ├── enums/                         # @somedoc/enums — 공용 열거형
│   ├── utils/                         # @somedoc/utils — 유틸 함수 (dayjs, lodash-es)
│   ├── testing-config/                # @somedoc/testing-config — Vitest 프리셋 (react/node)
│   ├── typescript-config/             # @somedoc/typescript-config — 공용 tsconfig
│   └── eslint-config/                 # @somedoc/eslint-config — ESLint FlatConfig
├── turbo.json
└── pnpm-workspace.yaml
```

**Key patterns:**

- 디자인시스템 컴포넌트는 `apps/mobile/Somedoc/src/shared/ui`에 있고 `@/shared/ui`로 import 한다
- Mobile: FSD 폴더구조 (app/pages/widgets/features/entities/shared)
- Mobile 내비게이션: React Navigation 7 (native-stack + bottom-tabs)
- Server: NestJS 모듈 구조 + Google Generative AI (DB 없음 — 상태를 서버에 두지 않는다)
- TypeScript strict mode + ES2022 target
- Turbo task pipeline: `build` depends on `^build`; `local` runs persistently with no cache

## Tech Stack

| 영역                | 기술                                             |
| ------------------- | ------------------------------------------------ |
| **서버 프레임워크** | NestJS 11.1 (Node.js, Express)                   |
| **모바일**          | React Native 0.85.3 (React 19.2)                 |
| **스타일링**        | Tailwind CSS 4 + NativeWind 4                    |
| **상태관리**        | Zustand 5 + Immer                                |
| **데이터 페칭**     | TanStack Query 5 (mobile)                        |
| **유효성 검증**     | Zod 4                                            |
| **AI**              | Google Generative AI (server)                    |
| **인증**            | 미구현 (Firebase는 Analytics 용도로만 설치)      |
| **에러 트래킹**     | Sentry (react-native)                            |
| **OTA 업데이트**    | Revopush (react-native-code-push)                |
| **테스트 (Server)** | Vitest 4 + NestJS Testing                        |
| **테스트 (Mobile)** | Jest + Detox (E2E)                               |
| **http api 통신**   | Axios                                            |
| **TypeScript**      | 5.9.2 (root) / 5.8.3 (apps)                      |
| **린트/포맷**       | ESLint 9 (FlatConfig) + Prettier 3               |
| **모노레포**        | Turborepo 2.10 + pnpm 9.15                       |
| **디자인시스템**    | apps/mobile/Somedoc/src/shared/ui (25+ 컴포넌트) |

### 타입정의 규칙

- type, interface: xxx.types.ts에 정의
- zod schema, infer 사용해 나온 타입: xxx.schema.ts 에 정의
- 네이밍 규칙: 파스칼 케이스를 기본으로 한다
  - interface: I{name} ex) IUserInfo
  - type: {name} ex) FavoriteList
  - schema from zod: {name}Schema ex) MyPageSchema
