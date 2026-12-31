jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({children}) => children,
  SafeAreaView: ({children}) => children,
  useSafeAreaInsets: () => ({top: 0, bottom: 0, left: 0, right: 0}),
}));

// 테스트마다 같은 인스턴스를 돌려줘야 navigate 호출을 단언할 수 있다.
// (jest.config의 clearMocks가 테스트 사이에 호출 기록을 비운다)
const mockNavigation = {navigate: jest.fn(), goBack: jest.fn()};
global.mockNavigation = mockNavigation;

// 라우트 파라미터는 테스트에서 global.mockRoute.params에 직접 넣는다.
// (clearMocks가 지우지 않으므로 각 테스트의 beforeEach에서 비울 것)
const mockRoute = {params: {}};
global.mockRoute = mockRoute;

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNavigation,
  useRoute: () => mockRoute,
  NavigationContainer: ({children}) => children,
  createNavigatorFactory: jest.fn(() => jest.fn(() => ({Navigator: ({children}) => children, Screen: () => null}))),
  createScreenFactory: jest.fn(() => jest.fn()),
  useNavigationBuilder: jest.fn(() => ({state: {routes: [], index: 0}, navigation: {}, descriptors: {}})),
}));

// Navigator는 children을 그대로 렌더하고, Screen은 등록된 라벨/라우트명을 Text로 남긴다.
// 실제 화면을 마운트하지 않으면서 "어떤 라우트가 어떤 순서로 등록됐는지"를 테스트할 수 있다.
const mockScreenFactory = prefix => {
  const React = require('react');
  const {Text} = require('react-native');
  return ({name, options}) =>
    React.createElement(
      Text,
      {testID: `${prefix}-${name}`},
      (options && options.tabBarLabel) || name,
    );
};

jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({children}) => children,
    Screen: mockScreenFactory('tab'),
  }),
}));

jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: () => ({
    Navigator: ({children}) => children,
    Screen: mockScreenFactory('screen'),
  }),
}));

jest.mock('react-native-config', () => ({
  API_URL: 'http://test.local',
  APP_ENV: 'test',
}));

jest.mock('@revopush/react-native-code-push', () => {
  const fn = () => component => component;
  fn.SyncStatus = {};
  fn.CheckFrequency = {ON_APP_START: 0};
  fn.InstallMode = {IMMEDIATE: 0};
  return {__esModule: true, default: fn};
});

jest.mock('@sentry/react-native', () => ({
  init: jest.fn(),
  wrap: fn => fn,
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  multiGet: jest.fn(() => Promise.resolve([])),
  multiSet: jest.fn(() => Promise.resolve()),
}));

// 암호화 저장소는 네이티브라 테스트에서 메모리 Map으로 대체한다.
// 항상 null을 주면 저장->복원 왕복을 검증할 수 없어 실제로 값을 담아둔다.
// (mock 프리픽스 + 모듈 스코프여야 jest.mock 팩토리 안에서 참조할 수 있다)
const mockEncryptedStore = new Map();
global.mockEncryptedStore = mockEncryptedStore;

jest.mock('react-native-encrypted-storage', () => ({
  __esModule: true,
  default: {
    setItem: jest.fn((key, value) => {
      mockEncryptedStore.set(key, value);
      return Promise.resolve();
    }),
    getItem: jest.fn(key =>
      Promise.resolve(
        mockEncryptedStore.has(key) ? mockEncryptedStore.get(key) : null,
      ),
    ),
    removeItem: jest.fn(key => {
      mockEncryptedStore.delete(key);
      return Promise.resolve();
    }),
    clear: jest.fn(() => {
      mockEncryptedStore.clear();
      return Promise.resolve();
    }),
  },
}));

jest.mock('react-native-screens', () => ({
  enableScreens: jest.fn(),
}));

jest.mock('react-native-bootsplash', () => ({
  hide: jest.fn(() => Promise.resolve()),
  show: jest.fn(() => Promise.resolve()),
  getVisibilityStatus: jest.fn(() => Promise.resolve('hidden')),
}));

// 제스처 루트 뷰는 네이티브에 의존하므로 자식을 그대로 통과시키는 View로 대체한다
const mockGestureHandlerRootView = ({children, ...rest}) => {
  const React = require('react');
  const {View} = require('react-native');
  return React.createElement(View, rest, children);
};

jest.mock('react-native-gesture-handler', () => ({
  GestureHandlerRootView: mockGestureHandlerRootView,
}));

// 키보드 보정은 네이티브 인셋에 의존하므로 테스트에서는 평범한 View로 대체한다.
// (mock 프리픽스 + 모듈 스코프여야 nativewind의 babel 변환이 mock 팩토리 밖에 남는다)
const mockKeyboardAvoidingView = ({children, behavior, keyboardVerticalOffset, ...rest}) => {
  const React = require('react');
  const {View} = require('react-native');
  return React.createElement(View, rest, children);
};

jest.mock('react-native-keyboard-controller', () => ({
  KeyboardProvider: ({children}) => children,
  KeyboardAvoidingView: mockKeyboardAvoidingView,
}));


jest.mock('react-native-worklets', () => ({}));

jest.mock('react-native-reanimated', () => ({
  useSharedValue: jest.fn(init => ({value: init})),
  useAnimatedStyle: jest.fn(() => ({})),
  useDerivedValue: jest.fn(fn => ({value: fn()})),
  withTiming: jest.fn(v => v),
  withSpring: jest.fn(v => v),
  runOnJS: jest.fn(fn => fn),
  default: {addWhitelistedNativeProps: jest.fn()},
}));

jest.mock('@gorhom/bottom-sheet', () => ({
  __esModule: true,
  default: ({children}) => children,
  BottomSheetView: ({children}) => children,
  BottomSheetBackdrop: () => null,
}));

jest.mock('@react-native-firebase/analytics', () => ({
  getAnalytics: jest.fn(() => ({})),
  logEvent: jest.fn(),
}));

// 네이티브 날짜 선택기는 누르면 고정 날짜(1996-03-02)를 선택하는 스텁으로 대체한다.
// 이렇게 해야 "피커가 열렸는지 / 고른 날짜가 필드에 반영되는지"를 테스트할 수 있다.
const mockDateTimePicker = ({onChange}) => {
  const React = require('react');
  const {Pressable, Text} = require('react-native');
  return React.createElement(
    Pressable,
    {
      accessibilityLabel: '날짜 선택기',
      onPress: () => onChange({type: 'set'}, new Date(1996, 2, 2)),
    },
    React.createElement(Text, null, '날짜 선택기'),
  );
};

jest.mock('@react-native-community/datetimepicker', () => ({
  __esModule: true,
  default: mockDateTimePicker,
}));
