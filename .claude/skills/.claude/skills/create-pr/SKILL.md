---
name: create-pr
description: Use when the user wants to create or update a pull request, push changes for review, or says "PR 만들어줘", "PR 올려줘", "PR 보내줘", "이거 머지하자", or "/create-pr"
---

# PR 생성

`$BASE`는 CLAUDE.md `프로젝트 고유 값`의 base 브랜치다. `main`으로 가정하지 않는다.

## 1. 사전 확인

```bash
git rev-parse --abbrev-ref HEAD
git status --porcelain
gh pr view --json url,state 2>/dev/null
```

- 브랜치가 `$BASE`면 중단하고 `features/PRJ-N` 브랜치를 만들라고 알린다.
- 커밋 안 된 변경이 있으면 커밋할지 묻는다. 임의로 커밋하지 않는다.
- 열린 PR이 있으면 새로 만들지 않고, 6단계에서 본문만 갱신한다.

## 2. 품질 게이트

```bash
pnpm lint
pnpm test
pnpm test:e2e
```

하나라도 실패하면 중단하고 로그를 보여준다. 사용자가 명시적으로 건너뛰라고 할 때만 생략하고, 생략 사실을 PR 본문에 남긴다.

## 3. 변경 분석

```bash
git fetch origin "$BASE"
git log --oneline origin/"$BASE"..HEAD
git diff --name-status origin/"$BASE"...HEAD
git diff origin/"$BASE"...HEAD -- package.json
```

- `A` → 추가, `M` → 수정, `D` → 삭제, `R` → 수정(`구경로 → 신경로`)
- 경로는 저장소 루트 기준. 한 섹션이 10개를 넘으면 디렉터리로 묶는다: `src/shared/ui/icons/*.tsx (12개)`

## 4. 제목과 본문

제목: `PR:[현재 브랜치명]`

본문은 아래 양식을 그대로 채운다. 해당 없는 섹션은 지우지 않고 `- 없음`으로 둔다.

```markdown
### 기획문서

- docs/prd/[현재 브랜치명]

### 작업 요약

- 무엇을 왜 바꿨는지 동작 단위로 한 줄씩. 먼저 리뷰할 항목을 맨 위에

### 추가된 파일

- src/경로/파일명.tsx

### 수정된 파일

- src/경로/파일명.tsx

### 삭제된 파일

- 없음

### 의존성 변경 목록

- + 패키지명@버전 (용도)
- - 패키지명@버전

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

## 5. 승인

제목과 본문 전문을 보여주고 승인받는다. 사용자가 "바로 올려줘"라고 했으면 생략한다.

## 6. 생성

본문은 저장소 밖 스크래치패드에 파일로 쓴다. `--body` 인라인은 쓰지 않는다.

```bash
git push -u origin "$(git rev-parse --abbrev-ref HEAD)"
gh pr create --base "$BASE" --title "<제목>" --body-file <스크래치패드>/pr-body.md
# 열린 PR이 있으면
gh pr edit --body-file <스크래치패드>/pr-body.md
```

PR URL을 전달한다. 머지는 사용자가 명시적으로 요청할 때만 한다.
