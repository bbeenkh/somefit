// apps/mobile/Somefit/metroResolver.js
const path = require('path');

/**
 * # SINGLETON_PACKAGES
 * ---
 * - 간단설명: 앱의 사본 하나로 강제 해석해야 하는 패키지 목록
 * - 제약사항 및 특이사항:
 *   - pnpm은 peer 조합이 다르면 같은 버전도 `.pnpm` 아래 별도 디렉토리로 설치한다.
 *     그래서 `apps/mobile/Somefit`과 `packages/ui`가 서로 다른
 *     `react-native-css-interop` 인스턴스를 쓰게 된다
 *   - 이 패키지는 컴파일된 CSS를 모듈 스코프 변수(`styles.js`의 `let rules = {}`)에 담고
 *     룰 태깅에 모듈별 `Symbol()`을 쓴다. `global.css` 주입은 앱 사본에만 적용되므로
 *     core-ui 컴포넌트는 className이 전부 무시된 채(무스타일) 렌더된다
 *   - 버전 중복이 아니라 **인스턴스 중복**이므로 pnpm overrides로는 해결되지 않는다
 */
const SINGLETON_PACKAGES = ['react-native-css-interop', 'nativewind'];

/**
 * # createSingletonResolver
 * ---
 * - 간단설명: SINGLETON_PACKAGES를 앱 node_modules 사본으로 고정 해석하는 Metro 리졸버를 만든다
 * - 제약사항 및 특이사항:
 *   - 해당 패키지는 origin을 앱 루트로 바꿔 위임하고, 그 외는 원래 origin을 그대로 쓴다
 * ---
 * @param projectRoot 앱 루트 절대경로 (`apps/mobile/Somefit`)
 * ---
 * @example
 * // packages/ui 안에서 호출돼도 앱의 react-native-css-interop 으로 해석된다
 * resolver.resolveRequest(context, 'react-native-css-interop/jsx-runtime', 'ios');
 */
const createSingletonResolver = projectRoot => {
  const appOrigin = path.join(projectRoot, 'noop.js');

  return (context, moduleName, platform) => {
    const isSingleton = SINGLETON_PACKAGES.some(
      name => moduleName === name || moduleName.startsWith(`${name}/`),
    );

    if (isSingleton) {
      return context.resolveRequest(
        { ...context, originModulePath: appOrigin },
        moduleName,
        platform,
      );
    }

    return context.resolveRequest(context, moduleName, platform);
  };
};

module.exports = { SINGLETON_PACKAGES, createSingletonResolver };
