import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '@/shared/types';
import { HomeScreen } from '@/pages/home';
import { PartnerListScreen } from '@/pages/partner-list';
import { ChatContextScreen } from '@/pages/chat-context';
import { SituationFormScreen } from '@/pages/situation-form';
import { ChatRoomScreen } from '@/pages/chat-room';
import { ChatResultScreen } from '@/pages/chat-result';

const Stack = createNativeStackNavigator<HomeStackParamList>();

/**
 * # HomeStack
 * ---
 * - 간단설명: 홈 탭 내부 스택 — 홈에서 상대 선택 → 상황 선택 → 대화 → 결과로 이어진다
 * - 제약사항 및 특이사항:
 *   - 각 화면이 상단바를 직접 그리므로 네비게이션 헤더는 숨긴다
 *   - 상대 선택은 상대방 목록 화면을, 새 상황 만들기는 상황 작성 화면을 선택 모드로 재사용한다
 */
export function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen
        name="ChatPartnerSelect"
        component={PartnerListScreen}
        initialParams={{ mode: 'select' }}
      />
      <Stack.Screen name="ChatContext" component={ChatContextScreen} />
      <Stack.Screen name="ChatSituationForm" component={SituationFormScreen} />
      <Stack.Screen name="ChatRoom" component={ChatRoomScreen} />
      <Stack.Screen name="ChatResult" component={ChatResultScreen} />
    </Stack.Navigator>
  );
}
