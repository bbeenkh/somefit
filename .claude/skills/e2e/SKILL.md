---
name: e2e
description: Use when writing or modifying Playwright E2E specs — e2e/ 관심사별 분할, pw-testid 셀렉터, page.route 목 제어, 스크린샷 리포트
---

# E2E (Playwright) 작성 가이드라인

## 전제

- **엘리먼트 획득은 `pw-testid` 만 사용한다.** 역할·접근성 이름·텍스트·CSS 셀렉터로 잡지 않는다. 필요한 곳에 속성을 새로 심어라
- **목 제어는 Playwright 라우트로 한다** (`e2e/support/mock.ts`). 앱은 실 API 를 호출한다고 믿고 돌며, 브라우저 MSW(`dev:mock`)는 수동 개발용으로만 남아 있다 — E2E 는 쓰지 않는다
- 정상 응답은 **fixture 가 자동 설치**한다. spec 은 `@playwright/test` 가 아니라 `./support/fixtures` 에서 `test`/`expect` 를 가져온다
- 예외(에러·0건)는 그 spec 이 헬퍼로 라우트를 하나 더 얹는다 — 기본 목에 테스트 전용 분기를 심지 마라
- 시나리오가 실패하면 **왜 관측되지 않는지 먼저 밝힌다.** 목을 느슨하게 만들거나 지연·timeout 을 늘려 통과시키지 마라 (아래 "관측 불가 함정")

## 파일 위치 / 분할

- `e2e/` 안에 관심사(기능) 단위로 파일을 나눈다. 페이지 단위로 나누지 않는다
- 파일명은 kebab-case, 테스트 Desc는 한국어로
- spec 을 `src/` 안에 co-locate 하지 않는다 (vitest 가 수집한다)

## 기본 구조

파일 상단에 JSDoc(`# 관심사 E2E`)으로 무엇을 덮는지와 어떤 목을 쓰는지 적는다. 아래 경로·testid 값은 이 레포의 예시다.

```ts
import { expect, test } from './support/fixtures';
import { mockBookmarkError } from './support/mock';

/**
 * # 북마크 E2E
 * ---
 * saved 상태는 react-query 캐시(클라이언트)만이 원천이므로 새로고침하면 초기화된다.
 * 실패 케이스는 목록을 받은 뒤 북마크 API 라우트만 401 로 덮는다.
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

### description 규칙

- 한국어 평서문, **관측 가능한 결과**로 끝낸다 (`~한다`, `~된다`, `~가 뜬다`)
- 구현 용어(`useEffect`, `store`)가 아니라 **사용자가 보는 것**으로 쓴다
- 한 시나리오에 자연스럽게 이어지는 동작은 합친다 (예: "clear 후 재검색 시 스켈레톤이 다시 뜨고 새 목록으로 바뀐다")
- 덮을 게 많으면 `test.describe` 를 중첩한다 (`검색 - 검색페이지 > 타이핑 시 > ...`)

## pw-testid

`playwright.config.ts` 의 `testIdAttribute: 'pw-testid'` → `page.getByTestId('x')` 가 `[pw-testid="x"]` 를 찾는다.

심는 방법:

- `Input`·`Button` 은 나머지 props 를 DOM 으로 흘리므로 사용처에서 `<Input pw-testid="..." />` 로 넘기면 된다. TS 는 하이픈 포함 JSX 속성을 검사하지 않으므로 `Props` 수정 불필요
- 네이티브 태그(`<a>`, `<div>`)에 직접 붙이려면 eslint `react/no-unknown-property` 예외가 필요하다 (`.eslintrc.cjs` 에 설정돼 있음)
- 같은 역할이면 화면이 달라도 같은 값을 재사용한다 (여러 화면의 검색창이 모두 같은 testid)
- 리스트에서 반복되는 요소는 같은 testid 를 붙이고 `.nth(n)` / `.first()` / `.last()` 로 지목한다
- 프로덕션 번들에서 속성을 떼는 처리는 하지 않는다

## 목 제어 — `e2e/support`

목은 Node(spec) 쪽에서 Playwright 가 가로챈다. 두 파일로 끝난다.

- `support/mock.ts` — 라우트 정의. 기본(정상) 응답 `installDefaultMocks` + 예외 헬퍼들
- `support/fixtures.ts` — `page` fixture 가 `installDefaultMocks` 를 자동 호출한다. spec 은 여기서 `test`/`expect` 를 가져온다

```ts
import { expect, test } from './support/fixtures';
import { mockSearchError, resetMocks } from './support/mock';

await mockSearchError(page); // 검색 API 500
await page.goto('/search-result?query=react'); // 직접 진입해도 유지된다
await expect(page.getByTestId('dialog-title')).toBeVisible();

await resetMocks(page); // unrouteAll + 기본 응답 재설치
```

**나중에 등록한 라우트가 먼저 매칭된다.** `installDefaultMocks` 가 맨 먼저 `` `${VITE_API_BASE_URL}/**` `` 를 `abort` 로 깔아 목 없는 엔드포인트의 실 API 누수를 막고, 그 위에 구체 라우트를 얹는 구조다.

### 새 목 추가하기

`mock.ts` 에 함수 하나를 더한다. 그 외 파일은 건드리지 않는다 — fixture 도, spec 의 import 경로도 그대로다.

```ts
/** 검색 결과를 0건으로 만든다 */
export async function mockSearchEmpty(page: Page) {
  await page.route(`${VITE_API_BASE_URL}/search/documents*`, (route) =>
    route.fulfill({ json: { documents: [], isLast: true } }),
  );
}
```

- 이름은 `mock<대상><상황>`, JSDoc 은 **한 줄 평서문**. 예외 헬퍼에 `# 제목 / ---` 블록까지 붙이지 않는다
- 경로는 상수로 빼지 말고 호출부마다 `` `${VITE_API_BASE_URL}/<경로>*` `` 로 직접 쓴다 (MSW 핸들러와 같은 모양). 쿼리스트링이 붙는 엔드포인트는 `*`, 경로 파라미터는 `/collection/document/*`
- 정상 흐름을 바꾸는 목이면 헬퍼가 아니라 `installDefaultMocks` 를 고친다. **기본 목에 테스트 전용 분기를 심지 마라**
- 응답 데이터는 `@/mocks/data` 에서 가져온다 (`searchPage(from, size)` — vitest MSW 핸들러와 같은 원천). 목 데이터를 spec 이나 헬퍼 안에 새로 짓지 마라
- 요청 내용에 따라 응답이 달라져야 하면 `new URL(route.request().url())` 로 쿼리를 읽는다 (`installDefaultMocks` 의 `from`/`size` 가 그 예)
- 기본 라우트의 200ms 지연(`delayForLoading`)은 스켈레톤을 관측 가능하게 만드는 게 유일한 목적이니 지우지 마라. 예외 헬퍼는 지연 없이 즉시 응답한다
- 한 spec 안에서 덮었다가 원복해야 하면 `resetMocks(page)` — 개별 `unroute` 를 직접 부르지 않는다

라우트는 **새로고침·URL 직접 진입 후에도 살아 있다.** 화면 진입 전에 응답을 바꿔야 하면 그냥 목을 깔고 `goto` 하면 된다. 요청이 통째로 실패하면 catch-all `abort` 에 걸린 것이니 라우트 경로부터 확인해라.

## 관측 불가 함정

**1. URL 직접 진입에서는 스켈레톤을 못 잡는다.**
`page.goto('/search-result?query=react')` 는 `load` 까지 기다리는데 그 사이 목 응답까지 끝나 이미 리스트가 렌더돼 있다 (`waitUntil: 'commit'` 으로도 안 된다).
→ 스켈레톤은 **클라이언트 이동 경로**(홈에서 Enter, 헤더에서 재검색)에서만 단정한다. 직접 진입 케이스는 "스켈레톤이 남지 않는다"(`toHaveCount(0)`)로 쓴다.

**2. "아무 일도 안 일어남"은 즉시 참이라 거짓 통과한다.**
공백 검색처럼 네거티브 단정은 `waitForTimeout(300)` 으로 한 번 정착시킨 뒤 확인한다.

**3. 낙관적 갱신의 롤백은 순서가 중요하다.**
실패 흐름은 낙관 갱신(true) → 에러 응답 → 롤백(false) 이라, 롤백된 상태를 먼저 보면 뒤집히기 전 값을 통과시킨다. **에러 Dialog 를 먼저 기다린 뒤** 롤백을 단정한다.

## 무한 스크롤

sentinel 이 리스트 뒤에 있어(`IntersectionObserverWrapper`) 마지막 아이템을 뷰포트에 넣으면 다음 페이지가 발동한다. 기대 개수 배열은 **목 데이터 총량 ÷ 페이지 `size`** 로 직접 계산해 적는다 (하드코딩한 숫자를 목 변경 후 방치하지 않는다).

```ts
const items = page.getByTestId('result-item');
await expect(items).toHaveCount(SIZE);
for (const expected of [SIZE * 2, SIZE * 3 /* … 목 총량까지 */]) {
  await items.last().scrollIntoViewIfNeeded();
  await expect(items).toHaveCount(expected);
}
```

"더는 안 늘어난다"를 볼 때는 추가 요청이 끝날 만큼(목 지연 초과) 기다린 뒤 개수와 스켈레톤 부재를 함께 단정한다.

## 실행 / 결과 확인

```bash
pnpm test:e2e         # 실행 (webServer 가 pnpm dev 자동 기동)
pnpm test:e2e:report  # 마지막 실행 결과를 HTML 리포트로 열기
pnpm test:e2e:ui      # UI 모드 — 단계별 스크린샷 보며 디버깅
```

- `screenshot: 'on'` 이라 **통과한 테스트도** 종료 시점 화면(`test-finished-1.png`)이 리포트에 붙는다
- **종료 시점 스크린샷만으로는 부족하다.** Dialog 를 닫으며 끝나는 테스트는 마지막 화면이 빈 페이지다. 그 경우 성공 시점에 직접 첨부한다

  ```ts
  await expect(page.getByTestId('dialog')).toBeVisible();
  await test.info().attach('결과 없음 Dialog', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
  await page.getByTestId('dialog-ok').click(); // 닫으면 화면이 빈다
  ```

- 단계별로 화면을 훑어야 하면 리포트의 **트레이스 타임라인**을 본다. UI 모드는 좌측 트리에서 `describe` 가 아니라 **개별 테스트 행**까지 펼쳐 선택해야 화면이 나온다 (`describe` 선택 시 `about:blank`)
- 산출물(`test-results/`, `playwright-report/`)은 `.gitignore` 와 `.eslintrc.cjs` 의 `ignorePatterns` **양쪽 모두**에 들어 있어야 한다

## 작성 순서

1. 시나리오 목록을 먼저 확정한다 — 중복 제거, 애매한 문구 보강, 한 흐름으로 합칠 것 합치기
2. 필요한 `pw-testid` 를 컴포넌트에 심는다
3. 예외 상황이 있으면 `e2e/support/mock.ts` 에 헬퍼를 추가한다
4. spec 작성 → `pnpm test:e2e`, 커밋 전 검증은 pre-commit 과 동일(`pnpm lint`, `tsc --noEmit`)
5. 커밋은 관심사별로 나눈다 (`commit` 스킬): 설정 / 구현 변경 / testid / 목 / spec

## Common Mistakes

| 실수                                     | 올바른 처리                                         |
| ---------------------------------------- | --------------------------------------------------- |
| `getByRole`·`getByText` 로 엘리먼트 획득 | `getByTestId` 만. 없으면 `pw-testid` 를 심는다      |
| spec 에서 `page.route` 를 직접 호출      | `mock.ts` 헬퍼를 쓴다. 없으면 거기에 추가한다       |
| spec 안에서 목 데이터를 새로 만듦        | `@/mocks/data` 의 `searchPage()` 를 공유한다        |
| 기본 목에 테스트 전용 분기를 심음        | `mock.ts` 에 예외 헬퍼를 더해 라우트를 덮는다       |
| `test` 를 `@playwright/test` 에서 가져옴 | `./support/fixtures` 에서 가져와야 기본 목이 깔린다 |
| spec 을 `src/` 안에 co-locate            | vitest 가 수집한다. `e2e/` 에 둔다                  |
| 페이지 단위로만 파일을 나눔              | 관심사(기능) 단위로 나눈다                          |
