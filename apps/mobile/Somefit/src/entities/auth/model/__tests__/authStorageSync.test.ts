import EncryptedStorage from 'react-native-encrypted-storage';
import { STORAGE_KEYS } from '@/shared/lib';
import authManager from '../authManager';
import {
  clearPersistedTokens,
  loadTokensFromStorage,
  persistTokens,
} from '../authStorageSync';

/** jest.setup.js가 심어둔 메모리 저장소 */
const store = global.mockEncryptedStore;

/** 테스트용 토큰 쌍 */
const TOKENS = { accessToken: 'access-1', refreshToken: 'refresh-1' };

describe('authStorageSync', () => {
  beforeEach(() => {
    store.clear();
    authManager.clearToken();
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('persistTokens가 암호화 저장소에 토큰을 기록한다', async () => {
    await persistTokens(TOKENS);

    expect(EncryptedStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEYS.auth,
      JSON.stringify(TOKENS),
    );
    expect(authManager.isLogined).toBe(true);
  });

  it('저장된 토큰을 다시 불러오면 로그인 상태가 복원된다', async () => {
    await persistTokens(TOKENS);
    authManager.clearToken();

    await loadTokensFromStorage();

    expect(authManager.accessToken).toBe('access-1');
    expect(authManager.isLogined).toBe(true);
  });

  it('저장된 값이 없으면 비로그인 상태 그대로 둔다', async () => {
    await loadTokensFromStorage();

    expect(authManager.isLogined).toBe(false);
  });

  // App.tsx가 catch 없이 호출하므로 아래 두 건이 throw하면 부팅이 깨진다
  it('저장값이 깨져 있으면 throw하지 않고 해당 키를 지운다', async () => {
    store.set(STORAGE_KEYS.auth, '{깨진 JSON');

    await expect(loadTokensFromStorage()).resolves.toBeUndefined();
    expect(store.has(STORAGE_KEYS.auth)).toBe(false);
    expect(authManager.isLogined).toBe(false);
  });

  it('토큰 한쪽이 비어 있으면 throw하지 않고 해당 키를 지운다', async () => {
    store.set(
      STORAGE_KEYS.auth,
      JSON.stringify({ accessToken: 'access-1', refreshToken: null }),
    );

    await expect(loadTokensFromStorage()).resolves.toBeUndefined();
    expect(store.has(STORAGE_KEYS.auth)).toBe(false);
    expect(authManager.isLogined).toBe(false);
  });

  it('clearPersistedTokens가 저장소와 authManager를 모두 비운다', async () => {
    await persistTokens(TOKENS);

    await clearPersistedTokens();

    expect(store.has(STORAGE_KEYS.auth)).toBe(false);
    expect(authManager.isLogined).toBe(false);
  });
});
