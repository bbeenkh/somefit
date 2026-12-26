# 최초 설정

## 1. 도구

- Java 17 이상
- Maestro CLI: `curl -fsSL "https://get.maestro.mobile.dev" | bash`
- iOS: macOS + Xcode 시뮬레이터
- Android: 에뮬레이터 + `adb`

앱에 설치할 패키지는 없다.

## 2. package.json

앱 ID를 실제 값으로 바꾼다.

```json
{
  "scripts": {
    "test:e2e:ios": "E2E_APP_ID_IOS=com.example.app node .maestro/run.mjs ios",
    "test:e2e:android": "E2E_APP_ID_ANDROID=com.example.app node .maestro/run.mjs android"
  }
}
```

`run.mjs`가 목 서버(기본 포트 4010, `E2E_MOCK_PORT`로 변경)를 띄우고, Android는 `adb reverse`까지 처리한 뒤 Maestro를 실행한다.

## 3. .gitignore

```
.maestro/output/
```

## 4. E2E용 앱 빌드

- API 주소를 `http://localhost:4010`으로 두고 빌드한다. 환경변수 이름은 CLAUDE.md `프로젝트 고유 값`을 따른다.
- **Release 구성**으로 시뮬레이터·에뮬레이터에 설치한다. 개발 빌드는 Metro가 필요하고, `clearState` 후 개발 메뉴가 떠서 flow가 막힐 수 있다. Expo Go는 `launchApp`으로 실행할 수 없다.
- HTTP 허용 (E2E 빌드에만 적용, 스토어 빌드에는 넣지 않는다):
  - Android: `usesCleartextTraffic="true"`
  - iOS: `NSAllowsLocalNetworking = true`
- JS 코드가 바뀌면 다시 빌드한다. 이전 빌드로 실행하면 변경이 반영되지 않는다.

| 환경   | iOS                                                  | Android                                            |
| ------ | ---------------------------------------------------- | -------------------------------------------------- |
| Expo   | `npx expo run:ios --configuration Release`           | `npx expo run:android --variant release`           |
| RN CLI | `npx react-native run-ios --mode Release`            | `npx react-native run-android --mode release`      |

## 5. 확인

예시 flow(`flows/login/`)와 `routes.mjs`의 로그인 라우트를 실제 화면에 맞게 고친 뒤 실행한다.

```bash
pnpm test:e2e:ios
pnpm test:e2e:android
```
