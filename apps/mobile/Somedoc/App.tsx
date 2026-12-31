import React, { useEffect } from 'react';
import { Platform, StatusBar, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { NavigationContainer } from '@react-navigation/native';
import codePush from '@revopush/react-native-code-push';
import Config from 'react-native-config';
import BootSplash from 'react-native-bootsplash';
import { QueryProvider } from './src/app/providers/QueryProvider';
import { useAuthStore } from './src/entities/auth';
import { navigationRef } from './src/shared/lib';
import { logEvent } from './src/shared/lib/analytics';
import * as Sentry from '@sentry/react-native';
import { RootNavigator } from '@/app/navigation/RootNavigator';

Sentry.init({
  dsn: 'https://03d51a9fe11f2b4ad5be9a94b6a2e511@o4507820076040192.ingest.us.sentry.io/4512116550991872',

  // Adds more context data to events (IP address, cookies, user, etc.)
  // For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
  sendDefaultPii: true,

  // Enable Logs
  enableLogs: true,
  enabled: false,

  // uncomment the line below to enable Spotlight (https://spotlightjs.com)
  // spotlight: __DEV__,
});

/**
 * # App
 * ---
 * - 간단설명: 앱 루트 컴포넌트 (Keyboard + SafeArea + Navigation + QueryProvider 설정)
 * - 제약사항 및 특이사항:
 *   - useAuthStore.initialize()로 토큰 복원 후 인증 상태 자동 분기
 *   - navigationRef로 React 외부 명령형 네비게이션 지원
 *   - 네비게이션 준비 완료 시 부트 스플래시를 페이드 아웃으로 제거
 *   - KeyboardProvider가 최상단에 있어야 하위 화면에서 키보드 인셋을 쓸 수 있다.
 *     targetSdk 36은 edge-to-edge가 강제라 매니페스트 adjustResize가 무효이고,
 *     RN 기본 KeyboardAvoidingView도 Android에서 동작하지 않는다
 *   - GestureHandlerRootView가 가장 바깥에 있어야 한다. 제스처를 쓰는 하위 컴포넌트
 *     (바텀시트 등)가 없으면 "GestureDetector must be used as a descendant of
 *     GestureHandlerRootView" 에러로 터진다
 */
function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    useAuthStore.getState().initialize();
    // Firebase Analytics 연동 확인용 이벤트 (DebugView에서 수신 확인 후 제거 가능)
    logEvent('analytics_check', { platform: Platform.OS });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <SafeAreaProvider>
          <QueryProvider>
            <StatusBar
              barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            />
            <NavigationContainer
              ref={navigationRef}
              onReady={() => BootSplash.hide({ fade: true })}
            >
              <RootNavigator />
            </NavigationContainer>
          </QueryProvider>
        </SafeAreaProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

/**
 * # codePushOptions
 * ---
 * - 간단설명: Revopush OTA 업데이트 옵션
 * - 제약사항 및 특이사항:
 *   - ON_APP_RESUME: 앱 포그라운드 복귀 시 업데이트 확인
 *   - IMMEDIATE: 사용자 확인 후 즉시 업데이트 적용
 *   - updateDialog: 업데이트 발견 시 네이티브 Alert 팝업 표시
 */
const codePushOptions = {
  checkFrequency: codePush.CheckFrequency.ON_APP_RESUME,
  installMode: codePush.InstallMode.IMMEDIATE,
  updateDialog: {
    title: '업데이트 안내',
    optionalUpdateMessage: '새로운 버전이 있습니다. 업데이트하시겠습니까?',
    optionalInstallButtonLabel: '업데이트',
    optionalIgnoreButtonLabel: '나중에',
    mandatoryUpdateMessage: '필수 업데이트가 있습니다. 앱을 업데이트합니다.',
    mandatoryContinueButtonLabel: '업데이트',
  },
  deploymentKey: Platform.select({
    android: Config.CODEPUSH_KEY_ANDROID,
    ios: Config.CODEPUSH_KEY_IOS,
  }),
};

export default Sentry.wrap(codePush(codePushOptions)(App));
