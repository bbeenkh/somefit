# AI Native 앱 개발 플로우

- **스택**: TypeScript, React Native
- **입력**: Jira(기획, 도메인), Figma(디자인, 아이콘, 에셋). 둘 다 MCP로 연동
- **원칙**: 코드 작업은 전부 AI가 자율로 수행하고, 사람은 **테스트 desc 검토**와 **PR 코드 리뷰**만 한다.

## 전체 흐름

```mermaid
flowchart TD
  subgraph P1["1. 기획 /spec"]
    J[Jira 티켓] --> SA[spec-analyst: 요구사항 분석]
    F[Figma 디자인] --> SA
    SA --> S[(spec.md)]
    S --> TW[test-writer: 테스트 desc 작성]
    TW --> D[(테스트 desc 목록)]
    S -. 인수조건 번호 연결 .-> D
    D --> H1{사람: desc 검토}
    H1 -. 스펙 오류 .-> SA
    H1 -. desc 수정 .-> TW
  end

  subgraph P2["2. 구현 /build (AI 자율)"]
    T[logic-dev: 타입 정의] --> L[logic-dev: API, store]
    T --> TC[test-writer: desc를 코드로 구현]
    L --> U[ui-dev: 화면, 컴포넌트]
    TC --> U
    U --> R{reviewer: 통과 조건 확인}
    R -. 하나라도 실패 시 수정 .-> U
  end

  subgraph P3["3. 제출 /pr"]
    PR[PR 생성, Jira 상태 변경] --> H2{사람: 코드 리뷰}
    H2 -- 승인 --> M[머지, Jira 완료]
    M -.-> K[반복된 지적을 skill에 반영]
  end

  H1 -- 승인 --> T
  R -- 모두 통과 --> PR
  H2 -. 변경 요청 .-> U
```

> 수정 화살표는 `ui-dev`로 모아 표시했다. 실제로는 원인에 따라 `logic-dev`나 `test-writer`로 돌아간다.

## Jira 작업 상태

| 상태 | 의미 | 단위 | 옮기는 주체 | 트리거 |
|---|---|---|---|---|
| 1. 백로그 | 티켓별로 모아둔 작업 | 티켓 | - | 없음 |
| 2. 작업중 | Claude Code가 작업하고 사람이 검토하는 중 | 티켓 | 사람 | Claude Code 작업 시작 → PR 생성 |
| 3. 작업완료 | PR 승인 후 완료된 작업, 배포 전 | 티켓 | PR 머지 후 이동 | 없음 |
| 4. DEV | 개발환경 배포 | 티켓 | 사람 | 백엔드 → 프론트 개발 배포 |
| 5. PROD | 운영환경 배포 | 티켓 | 사람 | 백엔드 → 프론트 운영 배포 |

## 1. 기획 `/spec`

| 순서 | 담당 | 작업 | 산출물 |
|---|---|---|---|
| 1 | `spec-analyst` | Jira 티켓과 Figma 디자인을 읽고 요구사항 분석 | `spec.md` |
| 2 | `test-writer` | 스펙의 인수조건 번호에 맞춰 테스트 desc 작성 (코드 없이 문장만) | 테스트 desc 목록 |
| 3 | **사람** | 테스트 desc 검토 | 승인 또는 반려 |

**반려 시**

- 스펙 오류 → `spec-analyst`로 돌아가 스펙부터 수정
- desc 수정 → `test-writer`로 돌아가 desc만 수정

**테스트 desc 예시**

```
AC-1 로그인 성공
 - 홈 화면으로 이동한다
AC-2 로그인 실패
 - 비밀번호가 틀리면 에러 문구를 보여준다
```

## 2. 구현 `/build`

사람 개입 없이 AI가 자율로 진행한다. 메인 세션이 순서를 지휘하고, 티켓별 worktree에서 작업한다.

| 순서 | 담당 | 작업 |
|---|---|---|
| 1 | `logic-dev` | 타입 정의 |
| 2 (병렬) | `logic-dev` | API, store |
| 2 (병렬) | `test-writer` | 승인된 desc를 테스트 코드로 구현 |
| 3 | `ui-dev` | 화면, 컴포넌트 |
| 4 | `reviewer` | 통과 조건 확인 |

**`reviewer` 통과 조건 (모두 충족)**

- [ ] 테스트 전체 성공
- [ ] 시뮬레이터 QA
- [ ] 코드 리뷰

하나라도 실패하면 AI가 수정한 뒤 다시 검증한다.

## 3. 제출 `/pr`

1. PR 생성, Jira 상태 변경
2. **사람** 코드 리뷰
   - 승인 → 머지, Jira 완료
   - 변경 요청 → 구현 단계로 복귀
3. 반복된 지적은 skill에 반영

## 자동 강제 (hook + husky + CI)

- lint
- 타입체크
- 테스트
- main 푸시 차단
- 승인된 desc 변경 차단
