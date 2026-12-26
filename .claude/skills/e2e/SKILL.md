---
name: e2e
description: Use when writing, modifying, or debugging Playwright E2E specs in e2e/ — pw-testid selectors, page.route mocks, screenshot reports
---

# E2E (Playwright)

## 작성 순서

1. 시나리오 목록을 확정한다. 중복은 제거하고 이어지는 동작은 한 시나리오로 합친다.
2. 필요한 `pw-testid`를 컴포넌트에 심는다.
3. 예외 상황이 있으면 `e2e/support/mock.ts`에 헬퍼를 추가한다.
4. spec을 작성하고 `pnpm test:e2e` → `pnpm lint` → `pnpm tsc --noEmit`을 통과시킨다.
5. `commit` 스킬로 설정 / 구현 변경 / testid / 목 / spec을 나눠 커밋한다.

## 규칙

- 엘리먼트는 `page.getByTestId()`로만 찾는다. `getByRole`·`getByText`·CSS 셀렉터 금지
- `test`/`expect`는 `./support/fixtures`에서 가져온다. `@playwright/test`에서 가져오면 기본 목이 설치되지 않는다.
- spec은 `e2e/`에 기능 단위로 나눈다. 파일명은 kebab-case. 페이지 단위 분할과 `src/` 안 배치 금지
- 테스트 이름은 한국어 평서문이고, 사용자가 관측하는 결과로 끝낸다 (`~된다`, `~가 뜬다`). 구현 용어 금지
- **실패하면 왜 관측되지 않는지 먼저 밝힌다.** 목을 느슨하게 하거나 지연·timeout을 늘려 통과시키지 않는다.

```ts
import { expect, test } from './support/fixtures';

/**
 * # 북마크 E2E
 * ---
 * 덮는 범위와 사용하는 목을 적는다.
 * ---
 */
test.describe('북마크', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/search-result?query=react');
    await expect(page.getByTestId('result-item').first()).toBeVisible();
  });

  test('클릭하면 saved 상태로 전환된다', async ({ page }) => {
    const bookmark = page.getByTestId('bookmark-button').first();
    await bookmark.click();
    await expect(bookmark).toHaveAttribute('aria-pressed', 'true');
  });
});
```

## pw-testid

- `Input`·`Button`은 `<Input pw-testid="..." />`로 넘긴다. `Props` 타입은 수정하지 않는다.
- 역할이 같으면 화면이 달라도 같은 값을 쓴다.
- 반복 요소는 같은 값을 붙이고 `.first()` / `.nth(n)` / `.last()`로 지목한다.
- 프로덕션 번들에서 속성을 제거하는 처리를 넣지 않는다.

## 목 — `e2e/support/mock.ts`

- 정상 응답은 fixture가 `installDefaultMocks`로 자동 설치한다. 정상 흐름이 바뀔 때만 이 함수를 고치고, 테스트 전용 분기는 넣지 않는다.
- 예외 응답은 헬퍼를 추가해 덮는다. 나중에 등록한 라우트가 먼저 매칭된다. spec에서 `page.route`를 직접 호출하지 않는다.
- 헬퍼 이름은 `mock<대상><상황>`, JSDoc은 한 줄, 응답은 지연 없이 반환한다.
- 경로는 상수로 빼지 않고 `` `${VITE_API_BASE_URL}/<경로>*` ``로 직접 쓴다. 경로 파라미터는 `/<경로>/*`
- 응답 데이터는 `@/mocks/data`(`searchPage(from, size)`)에서 가져온다. 새로 만들지 않는다.
- 요청별로 응답이 달라야 하면 `new URL(route.request().url())`로 쿼리를 읽는다.
- 원복은 `resetMocks(page)`로 한다. `unroute`를 직접 부르지 않는다.
- 기본 라우트의 `delayForLoading`(200ms)은 스켈레톤 관측용이므로 지우지 않는다.
- 라우트는 새로고침과 직접 진입 후에도 유지된다. 목을 먼저 깔고 `goto`한다.
- 요청이 통째로 실패하면 catch-all `abort`에 걸린 것이다. 라우트 경로를 확인한다.

```ts
/** 검색 결과를 0건으로 만든다 */
export async function mockSearchEmpty(page: Page) {
  await page.route(`${VITE_API_BASE_URL}/search/documents*`, (route) =>
    route.fulfill({ json: { documents: [], isLast: true } }),
  );
}
```

## 단정 함정

| 상황              | 처리                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 스켈레톤          | 클라이언트 이동(홈에서 Enter, 헤더 재검색)에서만 표시를 단정한다. `goto` 직접 진입은 이미 렌더가 끝나 있으므로 `toHaveCount(0)`으로 쓴다. |
| "아무 일도 없음"  | 즉시 참이 되어 거짓 통과한다. `waitForTimeout(300)` 후 단정한다.                                                                         |
| 낙관적 갱신 롤백  | 에러 Dialog를 먼저 기다린 뒤 롤백을 단정한다.                                                                                            |
| 무한 스크롤       | 아래 코드처럼 마지막 아이템을 스크롤한다. 기대 개수는 목 총량 ÷ `size`로 계산한다.                                                       |
| "더 안 늘어남"    | 목 지연보다 오래 기다린 뒤 개수와 스켈레톤 부재를 함께 단정한다.                                                                         |

```ts
const items = page.getByTestId('result-item');
await expect(items).toHaveCount(SIZE);
for (const expected of [SIZE * 2, SIZE * 3 /* … 목 총량까지 */]) {
  await items.last().scrollIntoViewIfNeeded();
  await expect(items).toHaveCount(expected);
}
```

## 실행과 결과

```bash
pnpm test:e2e         # dev 서버 자동 기동
pnpm test:e2e:report  # HTML 리포트
pnpm test:e2e:ui      # 단계별 디버깅
```

- 종료 시점 스크린샷은 자동 첨부된다. Dialog를 닫으며 끝나는 테스트는 닫기 전에 직접 첨부한다.

  ```ts
  await test.info().attach('결과 없음 Dialog', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  ```

- `test-results/`, `playwright-report/`는 `.gitignore`와 `.eslintrc.cjs`의 `ignorePatterns` 양쪽에 있어야 한다.
