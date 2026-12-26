---
name: commit
description: Use when the user asks to commit work, says "커밋해줘" or "/commit", or has a working tree spanning multiple concerns that should land as separate commits
---

# 커밋

순서: 계획 표 → 사용자 승인 → 한 건씩 커밋. **승인 전에는 `git add`도 실행하지 않는다.** push와 PR은 `create-pr` 스킬에서 한다.

## 1. 변경 파악

```bash
git status --short
git diff
git diff --cached
git branch --show-current
```

이미 staged된 변경도 계획에 포함한다.

## 2. 계획 표 출력

컬럼은 고정이다.

| 순서 | 메시지                             | 포함 파일                       | 나눈 이유                   |
| ---- | ---------------------------------- | ------------------------------- | --------------------------- |
| 1    | `chore(PRJ-N): 변환 스크립트 추가` | `package.json`, `scripts/*.cjs` | 설정을 코드와 분리해 되돌림 |

- 한 커밋 = 한 타입 + 한 의도. 파일 1개짜리 커밋도 정상이다.
- 순서: `chore` → `feat`/`refactor`/`fix` → `test` → `docs`. 앞 커밋 없이 깨지는 커밋은 뒤에 둔다.
- 메시지: CLAUDE.md 타입 표(`feat`/`fix`/`style`/`refactor`/`docs`/`chore`/`test`) + 한국어 제목
- scope: 브랜치가 `features/PRJ-N`이면 `(PRJ-N)`. base 브랜치(CLAUDE.md `프로젝트 고유 값`)면 생략
- 한 파일에 두 관심사가 섞이면 포함 파일에 `(부분, git add -p)`로 표기한다.

## 3. 승인

`AskUserQuestion`으로 순서·메시지·묶음을 확인받는다. 수정 요청이 있으면 표를 다시 출력하고 재승인받는다.

## 4. 커밋

계획 표의 파일만 명시해서 한 건씩 커밋한다.

```bash
git add <file> <file>
git commit -m "$(cat <<'EOF'
chore(PRJ-N): 변환 스크립트 추가

Co-Authored-By: Claude <noreply@anthropic.com>
EOF
)"
```

- pre-commit(`pnpm lint`, `pnpm tsc --noEmit`)이 실패하면 즉시 중단하고 원인을 보고한다.
- `git add -p`를 쓸 수 없는 환경이면 해당 파일의 스테이징을 사용자에게 요청한다.

## 5. 보고

`git log --oneline -<N>`과 `git status --short`로 남은 변경이 없는지 확인하고 보고한다.

## 금지

- `git add -A`, `git add .`
- `--no-verify`
- 요청 없는 push
- base 브랜치를 `main`으로 가정
