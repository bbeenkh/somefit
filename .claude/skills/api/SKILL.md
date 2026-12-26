---
name: api
description: Use when creating API classes, React Query hooks (useSuspenseQuery, useSuspenseInfiniteQuery, useMutation), optimistic updates, or adding new domain entities with API calls
---

# API 호출 패턴

새 도메인을 추가할 때 아래 순서를 따른다. 이 레포의 실제 예시: `src/entities/search-result/`.

## 0. Axios 인스턴스 (`shared/api/instance.ts`)

이미 존재하며 인터셉터는 없다. `baseURL`은 env 변수에서 읽는다 (변수·파일 이름은 CLAUDE.md `프로젝트 고유 값`).

```ts
import { API } from '@/shared/api'; // default export를 index.ts에서 API로 re-export
```

## 1. 타입 정의 (`entities/<domain>/model/types.ts`)

인터페이스와 모든 필드에 한 줄 JSDoc.

```ts
/** <도메인> 목록 요청 파라미터 */
export interface ListParams {
  /** 검색어 */
  query: string;
  /** 이전까지 탐색한 오프셋 (첫 요청 시 null) */
  from?: number | null;
}
```

## 2. API 클래스 (`entities/<domain>/api/<domain>Api.ts`)

- 클래스명 `<Domain>Api`, 메서드는 전부 `static`, 각 메서드에 한 줄 JSDoc
- `static baseQueryKey` → `createQueryKeys(this.baseQueryKey, …)`. 팩토리에는 **queryKey만** 정의
- `queryFn`/페이지네이션 로직은 `static <name>Options()` 메서드에 응집 → 훅에서 그대로 spread

```ts
import { API } from '@/shared/api';
import { createQueryKeys } from '@lukemorales/query-key-factory';
import type { ListParams, ListResponse } from '../model/types';

/**
 * <도메인> API 클래스
 * @description <도메인> 조회 및 변경 API 호출을 담당
 */
export class DomainApi {
  static baseQueryKey = 'Domain';

  /** 목록 조회 */
  static fetchList(params: ListParams) {
    return API.get<ListResponse>('/<resource>', { params });
  }

  /** 단건 생성 */
  static create(id: string) {
    return API.post<void>(`/<resource>/${id}`);
  }

  /** 쿼리 키 팩토리 */
  static query = createQueryKeys(this.baseQueryKey, {
    list: (query: string) => ({ queryKey: [query] }),
  });

  /** 무한 스크롤 쿼리 옵션 */
  static infiniteListOptions(query: string, size: number = 20) {
    return {
      ...DomainApi.query.list(query),
      queryFn: async ({ pageParam }: { pageParam: number | null }) => {
        const { data } = await DomainApi.fetchList({
          query,
          size,
          from: pageParam,
        });
        return data;
      },
      initialPageParam: null,
      getNextPageParam: (lastPage: ListResponse, allPages: ListResponse[]) =>
        lastPage.isLast
          ? undefined // undefined = hasNextPage false
          : allPages.reduce((sum, p) => sum + p.items.length, 0), // 누적 오프셋
    };
  }
}
```

응답이 커서를 주면 `initialPageParam: undefined`, `getNextPageParam: (last) => last.nextCursor ?? undefined`.

## 3. Query 훅 (`entities/<domain>/api/use<Name>Query.ts`)

Suspense 계열만 사용(`useSuspenseQuery` / `useSuspenseInfiniteQuery`). `isLoading` 분기 없음. `default export`.
조회 조건은 props 로 받지 않고 URL 상태 훅(nuqs, `query-params` 스킬)에서 읽는다.

```ts
import { useSuspenseInfiniteQuery } from '@tanstack/react-query';
import { DomainApi } from './domainApi';
import { useSearchParams } from '../model/useSearchParams';

export default function useListQuery(size: number = 20) {
  const { queryParams } = useSearchParams();
  return useSuspenseInfiniteQuery(
    DomainApi.infiniteListOptions(queryParams.query, size),
  );
}
```

## 4. Mutation 훅 (`entities/<domain>/api/use<Action>Mutation.ts`)

`useMutation` + `default export`. 옵티미스틱 업데이트(`onMutate` 스냅샷 → 롤백 → invalidate) 전체 패턴은 `optimistic-update` 스킬 참조.
단순 invalidate만 필요하면 `onSuccess: () => queryClient.invalidateQueries({ queryKey: [DomainApi.baseQueryKey] })`.

## 5. index.ts (`entities/<domain>/index.ts`)

클래스·타입·model 훅은 named, api 훅은 `default as`.

```ts
export { DomainApi } from './api/domainApi';
export { useSearchParams } from './model/useSearchParams';
export { default as useListQuery } from './api/useListQuery';
export { default as useCreateMutation } from './api/useCreateMutation';
export type { ListParams, ListResponse } from './model/types';
```

## 6. 컴포넌트에서 사용

렌더링 측 패턴(Suspense/ErrorBoundary)은 `data-fetching`, 리스트 페이징은 `infinite-scroll` 스킬.

```tsx
const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = useListQuery();
const items = data.pages.flatMap((page) => page.items);
```

## 7. Mock Service Worker (msw 2.x)

파일은 `src/mocks/` 에 모여 있다. 기본 핸들러는 **정상 응답만** 정의하고, 케이스별 예외는 테스트가 `server.use()` 로 덮어쓴다. 소비처는 vitest 와 수동 개발(`dev:mock`) 뿐이며, **E2E 는 MSW 를 쓰지 않는다**(아래).

```
src/mocks/
├── data.ts       # 목 데이터 — 페이지네이션·마지막 페이지 판정 검증용 분량 확보
├── handlers.ts   # 기본 핸들러 (정상 응답)
├── server.ts     # setupServer — vitest (node)
├── browser.ts    # setupWorker — dev:mock (수동 개발 전용)
└── index.ts      # 공개 API
```

### 핸들러 (`mocks/handlers.ts`)

경로는 baseURL env 변수(CLAUDE.md `프로젝트 고유 값`)를 붙여 axios 인스턴스와 동일하게 맞춘다. 스켈레톤이 관측 가능하도록 `delay()` 를 넣는다.

```ts
import { delay, http, HttpResponse } from 'msw';
import { mockItems } from './data';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export const handlers = [
  http.get(`${BASE_URL}/<resource>`, async ({ request }) => {
    // .. 내용 작성
  }),
  http.post(`${BASE_URL}/<resource>/:id`, () =>
    HttpResponse.json({ message: 'ok' }),
  ),
];
```

### 단위 테스트 (`vitest.setup.ts`)

이미 전역 설정되어 있으므로 테스트 파일에서 `server.listen()` 을 다시 부르지 않는다.

```ts
beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

케이스별 응답은 테스트 안에서 `server.use()`:

```ts
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks';

it('요청 실패 시 에러 다이얼로그가 뜬다', async () => {
  server.use(
    http.get('*/<resource>', () =>
      HttpResponse.json({ message: 'error' }, { status: 500 }),
    ),
  );
  // …
});
```

### 수동 개발 (`mocks/browser.ts`)

`pnpm dev:mock`(`VITE_MSW_ENABLED=true vite`) 에서만 워커가 뜬다 (`src/app/main.tsx`). 실 API 없이 화면을 돌려보기 위한 용도다.

```ts
if (import.meta.env.VITE_MSW_ENABLED === 'true') {
  const { worker } = await import('../mocks/browser');
  await worker.start({ onUnhandledRequest: 'warn' });
}
```

### E2E 는 MSW 를 쓰지 않는다

Playwright 가 Node 쪽에서 `page.route` 로 가로챈다 (`e2e/support/mock.ts`, 기본 목은 `e2e/support/fixtures.ts` fixture 가 자동 설치). 응답을 만드는 순수 함수만 `mocks/data.ts` 에 두고 MSW 핸들러와 공유해 목 로직을 한 벌로 유지한다. 자세한 규칙은 `e2e` 스킬 참조.

## 8. 유의사항

- API 클래스에는 API 호출 메서드, 키 팩토리, `<name>Options()` 외 어떤 함수도 두지 않는다
- 네트워크 왕복 자체를 검증하는 테스트는 만들지 않는다. 테스트 대상은 `getNextPageParam` 같은 순수 계산 로직 (`tdd` 스킬)
- 무한 스크롤은 `queryFn`·`initialPageParam`·`getNextPageParam`을 전부 `<name>Options()` 안에 모은다. 훅에 흘리지 않는다
