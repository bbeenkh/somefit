/**
 * 테스트 전역 타입
 * - jest.setup.js가 주입하는 네비게이션/라우트/암호화저장소 목을 타입으로 노출한다
 */
declare global {
  var mockNavigation: {
    navigate: jest.Mock;
    goBack: jest.Mock;
  };
  var mockRoute: {
    params: Record<string, unknown>;
  };
  /** react-native-encrypted-storage를 대신하는 메모리 저장소 */
  var mockEncryptedStore: Map<string, string>;
}

export {};
