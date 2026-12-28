---
name: e2e-mobile
description: Use when writing, running, or debugging React Native E2E tests with Maestro — .maestro/ flows, testID selectors, mock server scenarios, iOS simulator / Android emulator QA
---

# 모바일 E2E (Maestro)

최초 설정이 안 돼 있으면 [setup.md](setup.md)를 먼저 따른다.

```
.maestro/
├── config.yaml              # flows/** 만 실행 대상
├── run.mjs                  # 목 서버 + maestro 실행
├── flows/<기능>/<이름>.yaml  # desc 하나 = flow 하나
├── subflows/start.yaml      # 시나리오 설정 + 앱 초기화 실행
├── scripts/set-scenario.js
└── mock-server/routes.mjs   # 정상 응답(defaults) + 예외 응답(scenarios)
```

## 단계별 담당

| 단계   | agent         | 작업                                                                           |
| ------ | ------------- | ------------------------------------------------------------------------------ |
| 테스트 | `test-writer` | 승인된 desc로 flow와 시나리오 작성, 문법 검사. 화면이 없으므로 실행하지 않는다 |
| UI     | `ui-dev`      | flow에 있는 `id`를 해당 컴포넌트의 `testID`로 심는다                           |
| 리뷰   | `reviewer`    | iOS·Android에서 전체 실행                                                      |

```bash
maestro check-syntax $(find .maestro/flows .maestro/subflows -name '*.yaml')  # 문법 검사 (기기 불필요)
pnpm test:e2e:ios                                          # 전체
pnpm test:e2e:android .maestro/flows/login/success.yaml    # 하나만
```

## flow 작성

```yaml
appId: ${MAESTRO_APP_ID}
name: AC-2 비밀번호가 틀리면 에러 문구를 보여준다 # 인수조건 번호 + desc 그대로
tags:
  - login
---
- runFlow:
    file: ../../subflows/start.yaml
    env:
      SCENARIO: loginUnauthorized # 정상 응답이면 default
- tapOn:
    id: login-email
- inputText: user@example.com
- tapOn:
    id: login-password
- inputText: wrong-password
- hideKeyboard
- tapOn:
    id: login-submit
- assertVisible:
    id: login-error
```

- 첫 단계는 항상 `subflows/start.yaml`이다. flow끼리 순서나 상태에 의존하지 않는다.
- 요소는 `id`로만 찾는다. 텍스트·좌표(`point`) 금지. 단, `testID`를 심을 수 없는 OS 권한창·시스템 알림은 텍스트로 찾는다.
- 문구가 desc의 검증 대상이면 `id`와 `text`를 함께 단정한다.
- 마지막 단계는 반드시 desc의 결과를 확인하는 단정이다.
- 반복되는 단계(로그인 등)는 `subflows/`로 뺀다.

## testID

- 형식: `<화면>-<요소>` 케밥 케이스 (`login-submit`). 화면 루트는 `<화면>-screen`
- 리스트 항목은 같은 값을 쓰고 `index`로 고른다.
- iOS에서 터치 요소가 중첩돼 안쪽을 못 찾으면 바깥에 `accessible={false}`, 안쪽에 `accessible={true}`를 준다.
- 커스텀 컴포넌트는 `testID`를 네이티브 요소까지 전달해야 한다.

## 목 — `mock-server/routes.mjs`

```js
export const scenarios = {
  /** 로그인 API 401 */
  loginUnauthorized: {
    'POST /auth/login': () => ({
      status: 401,
      json: { message: 'unauthorized' },
    }),
  },
};
```

- 정상 흐름이 바뀔 때만 `defaults`를 고친다. 예외는 `scenarios`에 바뀌는 라우트만 추가한다.
- 이름은 `<대상><상황>`, JSDoc 한 줄
- 핸들러 인자는 `{ params, query, body }`. 로딩 화면을 봐야 하면 `delay: <ms>`를 반환한다.
- `[mock] 정의되지 않은 요청` 로그가 뜨면 해당 라우트를 추가한다.
- 시나리오는 서버 전체에 적용된다. 여러 기기에서 동시에 실행하지 않는다 (`--shard-*` 금지).

## 단정 함정

| 상황             | 처리                                                                              |
| ---------------- | --------------------------------------------------------------------------------- |
| 느린 화면        | `extendedWaitUntil`로 특정 요소를 기다린다. 고정 시간 대기 금지                   |
| 화면 밖 요소     | `scrollUntilVisible` 후 조작한다                                                  |
| "표시되지 않음"  | 먼저 다른 요소로 화면 전환을 확인한 뒤 `assertNotVisible`을 쓴다                  |
| 낙관적 갱신 롤백 | 에러 표시를 먼저 확인한 뒤 롤백된 상태를 단정한다                                 |
| 키보드           | 가려진 버튼은 `hideKeyboard` 후 누른다. iOS에서 안 닫히면 입력창 밖 요소를 누른다 |

## 실패 처리

1. 실행 로그에 나온 폴더의 스크린샷과 `commands.json`을 확인한다. 전체 실행은 `.maestro/output/`에 저장된다.
2. 요소를 못 찾으면 `maestro hierarchy`로 실제 `id`를 확인한다.
3. 원인에 따라 넘긴다: 화면·`testID` → `ui-dev`, 로직 → `logic-dev`, flow·목 → `test-writer`, desc 오류 → 메인 세션에 보고

대기 시간을 늘리거나 단정을 지우거나 `optional: true`를 붙여 통과시키지 않는다.

## 통과 조건

iOS와 Android 모두 전체 통과. 한쪽을 실행할 수 없으면 통과로 처리하지 말고 이유를 보고한다.
