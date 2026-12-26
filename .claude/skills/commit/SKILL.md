---
name: commit
description: Use when the user asks to commit work, says "커밋해줘", "/commit", or has a working tree spanning multiple concerns that should land as separate commits
---

# commit

## Overview

작업 트리를 관심사별로 나눠 **계획 표 → 사용자 승인 → 한 커밋씩** 순서로 커밋한다. 승인 전에는 `git add`도 하지 않는다. push·PR은 범위 밖(`create-pr` 스킬).

## Workflow

### 1단계: 변경 파악

```bash
git status --short
git diff            # unstaged
git diff --cached   # 이미 staged된 것이 있으면 계획에 포함
git branch --show-current
```

관심사별로 묶는다. 기준: **한 커밋 = 한 타입 + 한 의도**. 보통 순서는 `chore`(의존성·설정·스크립트) → `feat`/`refactor`/`fix`(코드) → `test` → `docs`. 뒤 커밋이 앞 커밋 없이 깨지지 않게 의존 순서를 지킨다.

### 2단계: 계획 표 출력

컬럼은 고정이다.

| 순서 | 메시지                             | 포함 파일                        | 나눈 이유                          |
| ---- | ---------------------------------- | -------------------------------- | ---------------------------------- |
| 1    | `chore(PRJ-N): 변환 스크립트 추가` | `package.json`, `scripts/*.cjs`  | 설정은 코드와 분리해 되돌리기 쉽게 |
| 2    | `feat(PRJ-N): <기능> 구현`         | `src/entities/<domain>/**`       | 기능 단위                          |
| 3    | `docs: <이름> 스킬 추가`           | `.claude/skills/<name>/SKILL.md` | 문서는 별도 커밋                   |

- 메시지는 CLAUDE.md 타입 표(`feat`/`fix`/`style`/`refactor`/`docs`/`chore`/`test`) 준수, 한국어 제목
- 브랜치가 `features/PRJ-N`이면 scope `(PRJ-N)`을 붙인다. 기본 브랜치(CLAUDE.md `프로젝트 고유 값`)에서는 scope 없음
- 한 파일에 두 관심사가 섞여 있으면 "포함 파일"에 `(부분, git add -p)`로 표기

### 3단계: 승인

표를 출력하고 `AskUserQuestion`으로 확인한다.

> "위 계획대로 커밋할까요? 순서·메시지·묶음 수정이 필요하면 알려주세요."

수정 요청 → 표를 다시 출력하고 재승인. **승인 응답을 받기 전에는 `git add`/`git commit`을 실행하지 않는다.**

### 4단계: 순서대로 커밋

한 건씩, 파일을 명시해서 add한다.

```bash
git add package.json scripts/svgr-template.cjs
git commit -m "$(cat <<'EOF'
chore(PRJ-N): 변환 스크립트 추가

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
)"
git log --oneline -1
```

- husky pre-commit(`pnpm lint`, `pnpm tsc --noEmit`)이 실패하면 **즉시 중단**하고 원인을 보고한다. `--no-verify` 금지
- 부분 스테이징은 `git add -p <file>`. 비대화형 환경에서 불가하면 사용자에게 해당 파일만 직접 스테이징을 요청한다

### 5단계: 완료 보고

```bash
git log --oneline -<N>
git status --short   # 남은 변경이 없어야 함
```

## Common Mistakes

| 실수                                   | 올바른 처리                                        |
| -------------------------------------- | -------------------------------------------------- |
| `git add -A` / `git add .`             | 계획 표의 파일만 명시적으로 add                    |
| 승인 전 커밋 ("어차피 승인할 텐데")    | 표 출력 → AskUserQuestion → 응답 확인 후 실행      |
| 모든 변경을 커밋 하나로                | 타입/의도가 다르면 분리. 파일 1개짜리 커밋도 정상  |
| 한 파일에 두 관심사인데 통째로 add     | `git add -p` 또는 표에서 사용자에게 분할 여부 확인 |
| 기본 브랜치를 `main`으로 가정          | CLAUDE.md `프로젝트 고유 값`의 base 브랜치를 확인  |
| pre-commit 실패를 `--no-verify`로 우회 | 중단 후 lint/tsc 에러를 먼저 고친다                |
| 커밋 후 바로 push                      | push는 `create-pr` 스킬. 요청 없으면 하지 않음     |
