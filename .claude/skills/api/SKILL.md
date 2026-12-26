---
name: api
description: Use when creating API classes, React Query hooks (useSuspenseQuery, useSuspenseInfiniteQuery, useMutation), MSW handlers, or adding new domain entities with API calls
---

# API 호출 패턴

참고 구현: `src/entities/search-result/`. 새 도메인은 아래 1~5 순서로 만든다.

## 1. 타입 — `entities/<domain>/model/types.ts`

인터페이스와 모든 필드에 한 줄 JSDoc을 단다.

```ts
/** <도메인> 목록 요청 파라미터 */
export interface ListParams {
  /** 검색어 */
  query: string;
  /** 페이지 크기 */
  size?: number;
  /** 이전까지 탐색한 오프셋 (첫 요청 시 null) */
  from?: number | null;
}
```

## 2. API 클래스 — `entities/<domain>/api/<domain>Api.ts`

- 메서드는 전부 `static`, 각각 한 줄 JSDoc
- 클래스에는 API 호출 메서드, 키 팩토리, `<name>Options()`만 둔다.
- 키 팩토리에는 `queryKey`만 정의한다.
- `queryFn`·`initialPageParam`·`getNextPageParam`은 `<name>Options()`에 모은다. 훅에 쓰지 않는다.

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
          ? undefined
          : allPages.reduce((sum, p) => sum + p.items.length, 0), // 누적 오프셋
    };
  }
}
```

커서 응답이면 `initialPageParam: undefined`, `getNextPageParam: (last) => last.nextCursor ?? undefined`.

## 3. Query 훅 — `entities/<domain>/api/use<Name>Query.ts`

- `useSuspenseQuery` / `useSuspenseInfiniteQuery`만 쓴다. `isLoading` 분기 금지
- 조회 조건은 props가 아니라 URL 상태 훅에서 읽는다 (`query-params` 스킬).
- `default export`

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

## 4. Mutation 훅 — `entities/<domain>/api/use<Action>Mutation.ts`

- `useMutation` + `default export`
- invalidate만 필요하면 `onSuccess: () => queryClient.invalidateQueries({ queryKey: [DomainApi.baseQueryKey] })`
- 옵티미스틱 업데이트는 `optimistic-update` 스킬을 따른다.

## 5. 공개 API — `entities/<domain>/index.ts`

```ts
export { DomainApi } from './api/domainApi';
export { useSearchParams } from './model/useSearchParams';
export { default as useListQuery } from './api/useListQuery';
export { default as useCreateMutation } from './api/useCreateMutation';
export type { ListParams, ListResponse } from './model/types';
```

컴포넌트에서는 `data.pages.flatMap((page) => page.items)`로 펼친다. Suspense/ErrorBoundary는 `data-fetching`, 페이징은 `infinite-scroll` 스킬을 따른다.

## MSW — `src/mocks/`

| 파일          | 역할                                                      |
| ------------- | --------------------------------------------------------- |
| `data.ts`     | 목 데이터. 마지막 페이지 판정까지 검증할 분량을 확보한다. |
| `handlers.ts` | 기본 핸들러. **정상 응답만** 정의한다.                    |
| `server.ts`   | vitest용                                                  |
| `browser.ts`  | `pnpm dev:mock` 수동 개발용                               |
| `index.ts`    | 공개 API                                                  |

핸들러 경로에는 axios와 같은 baseURL env 변수(이름: CLAUDE.md `프로젝트 고유 값`)를 붙이고, 스켈레톤이 보이도록 `delay()`를 넣는다.

```ts
import { delay, http, HttpResponse } from 'msw';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export const handlers = [
  http.post(`${BASE_URL}/<resource>/:id`, async () => {
    await delay();
    return HttpResponse.json({ message: 'ok' });
  }),
];
```

예외 응답은 테스트 안에서 덮어쓴다. `server.listen()`은 `vitest.setup.ts`에 있으므로 다시 부르지 않는다.

```ts
server.use(
  http.get('*/<resource>', () =>
    HttpResponse.json({ message: 'error' }, { status: 500 }),
  ),
);
```

## 테스트

- `getNextPageParam` 같은 순수 계산 로직만 테스트한다 (`tdd` 스킬). 네트워크 왕복 자체는 테스트하지 않는다.
- E2E는 MSW를 쓰지 않는다. `mocks/data.ts`의 응답 생성 함수만 공유한다 (`e2e` 스킬).
