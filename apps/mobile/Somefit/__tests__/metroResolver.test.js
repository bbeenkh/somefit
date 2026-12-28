const path = require('path');

const { createSingletonResolver } = require('../metroResolver');

const projectRoot = path.resolve(__dirname, '..');
const uiOrigin = path.resolve(
  projectRoot,
  '../../../packages/ui/lib/components/Button/index.tsx',
);

/**
 * # makeContext
 * ---
 * - 간단설명: resolveRequest에 넘길 가짜 Metro 컨텍스트를 만든다
 * - 제약사항 및 특이사항:
 *   - 실제 파일 해석은 하지 않고, 위임 시점의 originModulePath만 기록한다
 * ---
 * @param originModulePath import를 수행하는 파일 경로
 * ---
 * @example
 * const { context, calls } = makeContext(uiOrigin);
 */
const makeContext = originModulePath => {
  const calls = [];
  const context = {
    originModulePath,
    resolveRequest: (ctx, moduleName) => {
      calls.push({ origin: ctx.originModulePath, moduleName });
      return { type: 'sourceFile', filePath: moduleName };
    },
  };
  return { context, calls };
};

describe('metro resolver', () => {
  const resolveRequest = createSingletonResolver(projectRoot);

  it.each([
    'react-native-css-interop',
    'react-native-css-interop/jsx-runtime',
    'nativewind',
  ])(
    'packages/ui에서 %s를 import해도 앱 사본 기준으로 해석한다',
    moduleName => {
      const { context, calls } = makeContext(uiOrigin);

      resolveRequest(context, moduleName, 'ios');

      expect(calls).toHaveLength(1);
      expect(path.dirname(calls[0].origin)).toBe(projectRoot);
    },
  );

  it('그 외 모듈은 원래 origin 그대로 해석한다', () => {
    const { context, calls } = makeContext(uiOrigin);

    resolveRequest(context, 'react-native', 'ios');

    expect(calls).toHaveLength(1);
    expect(calls[0].origin).toBe(uiOrigin);
  });
});
