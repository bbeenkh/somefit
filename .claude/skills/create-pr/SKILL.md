---
name: create-pr
description: Use when the user wants to create a pull request, push changes for review, or says "PR 만들어줘", "PR 올려줘", "PR 보내줘", "이거 머지하자", or "/create-pr". Automates the full PR workflow with E2E gate.
compatibility: git, GitHub CLI(gh), pnpm 필요. base 브랜치는 CLAUDE.md 참조.
---

# Create Pull Request

현재 브랜치의 변경사항을 분석해 PR 본문을 작성하고 `gh`로 PR을 생성한다.

## 실행 순서

### 1. 사전 확인

```bash
git rev-parse --abbrev-ref HEAD        # 브랜치명 (features/PRJ-N 형태여야 함)
git status --porcelain                 # 커밋 안 된 변경 확인
gh pr view --json url,state 2>/dev/null # 이미 PR이 있으면 생성 대신 수정
```

- base 브랜치에서 그대로 작업했다면 PR 만들지 말고 브랜치부터 만들라고 알린다.
- 커밋 안 된 변경이 있으면 커밋 여부를 먼저 묻는다. 임의로 커밋하지 않는다.
- 이미 열린 PR이 있으면 `gh pr edit --body-file`로 본문만 갱신한다.

### 2. 품질 게이트

PR 생성 **전에** 순서대로 실행하고, 실패하면 거기서 멈추고 실패 로그를 보여준다.

```bash
pnpm lint
pnpm test
pnpm test:e2e
```

- 유저가 "게이트 건너뛰고", "그냥 올려줘"라고 명시하면 생략하되, PR 본문에 검증 생략 사실을 남긴다.

### 3. 변경 분석

base 는 CLAUDE.md `프로젝트 고유 값`의 base 브랜치(`$BASE`).

```bash
git fetch origin "$BASE"
git log --oneline origin/"$BASE"..HEAD          # 작업 요약의 근거
git diff --name-status origin/"$BASE"...HEAD    # A/M/D 로 파일 분류
git diff origin/"$BASE"...HEAD -- package.json  # 의존성 변경
```

- `A` → 추가된 파일, `M` → 수정된 파일, `D` → 삭제된 파일, `R` → 수정된 파일로 취급하고 `구경로 → 신경로` 표기.
- 경로는 저장소 루트 기준 상대경로(`src/...`)로 적는다.
- 파일이 한 섹션에 10개를 넘으면 디렉터리 단위로 묶어 적는다. (예: `src/shared/ui/icons/*.tsx (12개)`)

### 4. PR 제목

아래와 같은 형태로 작성한다

- PR:[현재 브랜치명]

### 기획문서 링크

- docs/prd/[현재 브랜치명]

### 5. PR 본문

아래 양식을 그대로 채운다. **해당 없는 섹션은 지우지 말고 `- 없음`으로 남긴다.**

```markdown
### 작업 요약

- 커밋 로그 기반으로 무엇을 왜 바꿨는지 한 줄씩. 파일 나열이 아니라 동작 단위로 작성
- 리뷰어가 먼저 봐야 할 항목을 맨 위에

### 추가된 파일

- src/경로/파일명.tsx

### 수정된 파일

- src/경로/파일명.tsx

### 삭제된 파일

- 없음

### 의존성 변경 목록

- 없음
```

의존성이 바뀐 경우 `+ 패키지명@버전 (용도)` / `- 패키지명@버전` 형태로 적는다.

### 6. 초안 승인 → 생성

1. 제목 + 본문 전문을 유저에게 보여주고 승인을 받는다. 유저가 "바로 올려줘"라고 했으면 생략.
2. 본문은 스크래치패드 디렉터리에 쓴다. 저장소 안에 임시 파일을 남기지 않는다.

```bash
git push -u origin "$(git rev-parse --abbrev-ref HEAD)"
gh pr create --base "$BASE" --title "<제목>" --body-file <스크래치패드>/pr-body.md
```

3. 생성된 PR URL을 유저에게 전달한다.

## 주의

- base 브랜치는 CLAUDE.md `프로젝트 고유 값`을 따른다. 임의로 `main` 을 가정하지 않는다.
- `--body` 인라인 대신 `--body-file`을 쓴다. 한국어 + 마크다운이 셸에서 깨진다.
- PR 본문 끝에 다음 한 줄을 붙인다:
  `🤖 Generated with [Claude Code](https://claude.com/claude-code)`
- 머지는 하지 않는다. 유저가 명시적으로 요청할 때만 `gh pr merge`.
