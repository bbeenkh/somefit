import EncryptedStorage from 'react-native-encrypted-storage';
import type { StateStorage } from 'zustand/middleware';

/**
 * # STORAGE_KEYS
 * ---
 * - 간단설명: 암호화 저장소에서 쓰는 키를 한곳에 모아둔 상수
 * - 제약사항 및 특이사항:
 *   - 키를 바꾸면 기존 기기에 저장된 값을 읽지 못하므로 변경 시 마이그레이션이 필요하다
 *   - 앱 이름이 썸닥으로 바뀐 뒤에도 키 접두사는 `somefit.`을 유지한다 (기존 기기 데이터 보존용, 바꾸려면 마이그레이션 필요)
 *   - iOS는 Keychain, Android는 EncryptedSharedPreferences에 저장된다
 * ---
 * @example
 * await encryptedStateStorage.getItem(STORAGE_KEYS.profile);
 */
export const STORAGE_KEYS = {
  /** 인증 토큰 (accessToken / refreshToken) */
  auth: 'somefit.auth',
  /** 내 정보 1건 */
  profile: 'somefit.profile',
  /** 등록한 상대방 목록 */
  partners: 'somefit.partners',
  /** 등록한 상황 목록 */
  situations: 'somefit.situations',
  /** 대화 세션 전체 */
  chatSessions: 'somefit.chatSessions',
} as const;

/**
 * # encryptedStateStorage
 * ---
 * - 간단설명: react-native-encrypted-storage를 zustand persist의 StateStorage로 쓰기 위한 어댑터
 * - 제약사항 및 특이사항:
 *   - 네이티브 API가 이미 getItem/setItem/removeItem Promise 형태라 시그니처를 그대로 쓴다
 *   - 읽기 실패는 null로 흡수한다. Android는 키가 없을 때 reject하고, iOS는 기기 잠금 등으로
 *     Keychain 접근이 막히면 throw하는데, 이게 그대로 올라가면 persist의 복원 단계에서 앱이 죽는다
 *   - 쓰기/삭제 실패도 흡수한다. 저장에 실패했다고 사용자의 화면 조작까지 멈추면 안 된다
 *   - 네이티브 모듈 자체가 없으면 import 시점에 터지는데, 이건 일부러 막지 않는다.
 *     조용히 저장이 안 되는 상태로 두는 것이 지금까지의 버그였다
 * ---
 * @example
 * create<IState>()(
 *   persist(initializer, {
 *     name: STORAGE_KEYS.profile,
 *     storage: createJSONStorage(() => encryptedStateStorage),
 *   }),
 * );
 */
export const encryptedStateStorage: StateStorage = {
  getItem: async (name: string) => {
    try {
      return await EncryptedStorage.getItem(name);
    } catch {
      return null;
    }
  },

  setItem: async (name: string, value: string) => {
    try {
      await EncryptedStorage.setItem(name, value);
    } catch (error) {
      console.warn(`[encryptedStorage] ${name} 저장 실패`, error);
    }
  },

  removeItem: async (name: string) => {
    try {
      await EncryptedStorage.removeItem(name);
    } catch (error) {
      console.warn(`[encryptedStorage] ${name} 삭제 실패`, error);
    }
  },
};
