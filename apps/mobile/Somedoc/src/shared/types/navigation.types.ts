import type { NavigatorScreenParams } from '@react-navigation/native';
import type { IProfileFields } from './profile.types';

/**
 * 프로필 입력 중간 결과
 * - 1단계에서 모은 값을 2단계로 넘기거나, 수정 진입 시 기존 값을 주입할 때 쓴다
 */
export type ProfileDraft = Partial<IProfileFields>;

/**
 * 홈 탭 스택 파라미터
 * - Home = 홈 (내 정보 요약 · 최근 결과)
 * - ChatPartnerSelect = 대화할 상대 선택
 * - ChatContext = 상황 불러오기 / 새로 만들기 선택
 * - ChatSituationForm = 대화 플로우에서 상황을 새로 만드는 화면
 * - ChatRoom = 대화 화면
 * - ChatResult = 대화 결과 리포트
 */
export type HomeStackParamList = {
  Home: undefined;
  ChatPartnerSelect: { mode?: 'select' } | undefined;
  ChatContext: { partnerId: string };
  ChatSituationForm: { partnerId: string };
  ChatRoom: { sessionId: string };
  ChatResult: { sessionId: string };
};

/**
 * 내 정보 탭 스택 파라미터
 * - MyInfo = 내 정보 (없으면 등록 안내, 있으면 정보 + 수정 버튼)
 * - MyInfoStep1 = 1단계 (성별 · MBTI)
 * - MyInfoStep2 = 2단계 (이름 · 생년월일 · 연애 스타일 · 직업)
 */
export type MyInfoStackParamList = {
  MyInfo: undefined;
  MyInfoStep1: { draft?: ProfileDraft } | undefined;
  MyInfoStep2: { draft: ProfileDraft };
};

/**
 * 상대방 정보 탭 스택 파라미터
 * - PartnerList = 상대방 목록
 * - PartnerDetail = 상대방 상세 (수정 · 삭제)
 * - PartnerAddStep1 = 추가/수정 1단계 (성별 · MBTI)
 * - PartnerAddStep2 = 추가/수정 2단계 (이름 · 생년월일 · 연애 스타일 · 직업)
 */
export type PartnerStackParamList = {
  PartnerList: undefined;
  PartnerDetail: { partnerId: string };
  PartnerAddStep1: { partnerId?: string; draft?: ProfileDraft } | undefined;
  PartnerAddStep2: { partnerId?: string; draft: ProfileDraft };
};

/**
 * 상황 탭 스택 파라미터
 * - SituationList = 상황 목록
 * - SituationDetail = 상황 상세 (수정 · 삭제)
 * - SituationForm = 상황 추가/수정 (situationId가 있으면 수정)
 */
export type SituationStackParamList = {
  SituationList: undefined;
  SituationDetail: { situationId: string };
  SituationForm: { situationId?: string } | undefined;
};

/**
 * 설정 탭 스택 파라미터
 * - Settings = 설정 (테마 · 데이터 초기화 · 앱 정보)
 */
export type SettingsStackParamList = {
  Settings: undefined;
};

/**
 * 앱 하단 탭 네비게이터 파라미터
 */
export type AppTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  MyInfoTab: NavigatorScreenParams<MyInfoStackParamList>;
  PartnerTab: NavigatorScreenParams<PartnerStackParamList>;
  SituationTab: NavigatorScreenParams<SituationStackParamList>;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};
