import type { Tokens } from '@somefit/authmanager';
import { encryptedStateStorage, STORAGE_KEYS } from '@/shared/lib';
import authManager from './authManager';

/**
 * # loadTokensFromStorage
 * ---
 * - 간단설명: 암호화 저장소에서 저장된 토큰을 불러와 authManager에 세팅
 * - 제약사항 및 특이사항:
 *   - 앱 부팅 시 catch 없이 호출되므로 이 함수가 예외를 밖으로 흘리면 안 된다
 *   - 저장값이 깨졌거나 토큰 한쪽이 비면 해당 키를 지우고 비로그인 상태로 둔다
 *     (authManager.setTokens는 둘 중 하나라도 falsy면 throw한다)
 * ---
 * @example
 * await loadTokensFromStorage(); // 앱 시작 시 호출
 */
export async function loadTokensFromStorage(): Promise<void> {
  const stored = await encryptedStateStorage.getItem(STORAGE_KEYS.auth);
  if (!stored) return;

  try {
    const tokens: Tokens = JSON.parse(stored);
    authManager.setTokens(tokens);
  } catch (error) {
    console.warn('[auth] 저장된 토큰을 복원하지 못해 제거한다', error);
    await encryptedStateStorage.removeItem(STORAGE_KEYS.auth);
  }
}

/**
 * # persistTokens
 * ---
 * - 간단설명: 토큰을 암호화 저장소에 저장하고 authManager에도 동기화
 * ---
 * @param tokens accessToken, refreshToken 객체
 * ---
 * @example
 * await persistTokens({ accessToken: 'abc', refreshToken: 'def' });
 */
export async function persistTokens(tokens: Tokens): Promise<void> {
  authManager.setTokens(tokens);
  await encryptedStateStorage.setItem(
    STORAGE_KEYS.auth,
    JSON.stringify(tokens),
  );
}

/**
 * # clearPersistedTokens
 * ---
 * - 간단설명: 암호화 저장소와 authManager에서 토큰 모두 제거 (로그아웃)
 * ---
 * @example
 * await clearPersistedTokens();
 */
export async function clearPersistedTokens(): Promise<void> {
  authManager.clearToken();
  await encryptedStateStorage.removeItem(STORAGE_KEYS.auth);
}
