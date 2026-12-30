import EncryptedStorage from 'react-native-encrypted-storage';
import { STORAGE_KEYS, encryptedStateStorage } from '../encryptedStorage';

/**
 * EncryptedStorage의 메서드는 콜백 오버로드를 함께 갖고 있어 jest.mocked가
 * 반환 타입을 void로 좁혀버린다. Promise 시그니처로 명시해 reject를 주입한다.
 */
const asMock = <T extends unknown[], R>(fn: unknown) =>
  fn as jest.MockedFunction<(...args: T) => Promise<R>>;

/** jest.setup.js가 심어둔 메모리 저장소 */
const store = global.mockEncryptedStore;

describe('encryptedStateStorage', () => {
  beforeEach(() => {
    store.clear();
    jest.clearAllMocks();
  });

  it('저장한 값을 그대로 다시 읽을 수 있다', async () => {
    await encryptedStateStorage.setItem(STORAGE_KEYS.profile, '{"a":1}');

    await expect(
      encryptedStateStorage.getItem(STORAGE_KEYS.profile),
    ).resolves.toBe('{"a":1}');
  });

  it('저장된 적 없는 키는 null을 돌려준다', async () => {
    await expect(
      encryptedStateStorage.getItem(STORAGE_KEYS.profile),
    ).resolves.toBeNull();
  });

  it('removeItem 후에는 값이 사라진다', async () => {
    await encryptedStateStorage.setItem(STORAGE_KEYS.partners, '[]');
    await encryptedStateStorage.removeItem(STORAGE_KEYS.partners);

    await expect(
      encryptedStateStorage.getItem(STORAGE_KEYS.partners),
    ).resolves.toBeNull();
  });

  // 아래 3건이 이 어댑터의 존재 이유다.
  // 네이티브가 reject해도 persist의 복원/저장 단계에서 앱이 죽으면 안 된다
  it('읽기 중 네이티브가 reject하면 null로 흡수한다', async () => {
    asMock(EncryptedStorage.getItem).mockRejectedValueOnce(
      new Error('keychain locked'),
    );

    await expect(
      encryptedStateStorage.getItem(STORAGE_KEYS.auth),
    ).resolves.toBeNull();
  });

  it('쓰기 중 네이티브가 reject해도 예외를 밖으로 던지지 않는다', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    asMock(EncryptedStorage.setItem).mockRejectedValueOnce(
      new Error('disk full'),
    );

    await expect(
      encryptedStateStorage.setItem(STORAGE_KEYS.auth, '{}'),
    ).resolves.toBeUndefined();
  });

  it('삭제 중 네이티브가 reject해도 예외를 밖으로 던지지 않는다', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    asMock(EncryptedStorage.removeItem).mockRejectedValueOnce(
      new Error('no such key'),
    );

    await expect(
      encryptedStateStorage.removeItem(STORAGE_KEYS.auth),
    ).resolves.toBeUndefined();
  });
});
