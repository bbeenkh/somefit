# 디자인시스템 컴포넌트 레퍼런스

UI를 만들 때 이 문서를 먼저 보고, **기존 컴포넌트를 우선 활용**하세요. 없는 경우에만 새로 만듭니다.

---

## 위치

- **경로**: `apps/mobile/Somefit/src/shared/ui/`
- **배럴**: `apps/mobile/Somefit/src/shared/ui/index.ts`
- **import**: `import { Button, Typography } from '@/shared/ui';`
- **토큰 원본**: `apps/mobile/Somefit/tailwind.theme.cjs` (색·간격·radius·fontSize 단일 출처)
- **네이티브 prop용 색상값**: `colorTokens` (`@/shared/ui`) — `placeholderTextColor` 처럼 className을 못 쓰는 자리에만

별도 npm 패키지가 아니라 앱 소스입니다. 스타일은 NativeWind className으로만 주고,
`className` prop으로 호출부에서 덮어쓸 수 있습니다.

---

## 컴포넌트

| 컴포넌트                       | 주요 props                                                                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `Button`                       | `variant` `primary\|secondary\|ghost\|dark\|link`, `size` `sm\|md\|lg`, `className`, `children` + PressableProps |
| `Typography`                   | `variant` `h1\|h2\|h3\|subtitle\|body\|body-sm\|detail\|caption\|label-md\|label-sm`, `className`                |
| `Tag`                          | `variant` `filled\|outlined\|light`                                                                              |
| `Chip`                         | `selected`, `variant`, `className`                                                                               |
| `Input`                        | `label`, `currentLength`, `maxCharLength`, `inputClassName`                                                      |
| `Textarea`                     | `currentLength`, `maxCharLength`, `inputClassName`                                                               |
| `SearchInput`                  | `icon`                                                                                                           |
| `SelectButton`                 | `variant` `default\|choice`, `size`, `selected`                                                                  |
| `Checkbox`                     | `checked`, `label`                                                                                               |
| `CardUI`                       | `variant` `default\|hero\|bento`                                                                                 |
| `TmiCard`                      | `tag`, `title`, `preview`, `selected`, `showCheckbox`                                                            |
| `Badge`                        | `variant` `star\|galaxy\|solar\|luna`                                                                            |
| `Tip`                          | `variant` `guidance\|info\|insight`, `title`, `description`                                                      |
| `Popup`                        | `visible`, `title`, `message`, `confirmLabel`/`onConfirm`, `cancelLabel`/`onCancel`, `tone`, `align`             |
| `BottomSheet`                  | `open`, `onClose`, `snapPoints`, `title`, `backdrop`                                                             |
| `Accordion`                    | `title`, `content`, `defaultOpen`, `tag`                                                                         |
| `Skeleton`                     | `width`, `height`, `shape`, `radius`, `tone`                                                                     |
| `ProgressIndicator`            | `progress`                                                                                                       |
| `StepIndicator`                | `totalSteps`, `currentStep`                                                                                      |
| `UnderlineTab`                 | `label`, `active`                                                                                                |
| `NavigationBar`                | `label`, `icon`, `active`                                                                                        |
| `SocialLoginButton`            | `provider` `kakao\|google\|apple`                                                                                |
| `Header` / `Footer` / `Layout` | 레이아웃 래퍼                                                                                                    |

## 아이콘

`IconSearch` `IconHome` `IconChevronDown` `IconChevronRight` `IconChevronLeft` `IconBell`
`IconBellAlt` `IconPlus` `IconInfo` `IconClose` `IconSimulator` `IconMore` `IconStar`
`IconEdit` `IconPortfolio` `IconFlame` `IconUser` `IconUsers` `IconSettings`

각각 `size`(기본 24), `color`(기본 currentColor) + `SvgProps`.

## 유틸

`today`, `formatedDate`, `truncateString` — 모두 `@/shared/ui`에서 export.

---

## 주의

- 정확한 prop 시그니처는 각 `src/shared/ui/<Name>/index.tsx`를 직접 읽을 것. 이 표는 요약이다
- 앱 전용 컴포넌트(`AppHeader`, `GuideBubble`, `StepProgress`, `ChoiceGrid`, `DateField`,
  `MascotBot`, `ScreenLayout`)는 배럴에 없고 `@/shared/ui/<Name>`로 각각 import 한다
