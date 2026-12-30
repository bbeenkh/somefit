import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { SituationStackParamList } from '@/shared/types';
import { SituationListScreen } from '@/pages/situation-list';
import { SituationDetailScreen } from '@/pages/situation-detail';
import { SituationFormScreen } from '@/pages/situation-form';

const Stack = createNativeStackNavigator<SituationStackParamList>();

/**
 * # SituationStack
 * ---
 * - 간단설명: 상황 탭 내부 스택 — 목록 → 상세(수정·삭제) / 상황 작성
 * - 제약사항 및 특이사항:
 *   - 각 화면이 상단바를 직접 그리므로 네비게이션 헤더는 숨긴다
 */
export function SituationStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SituationList" component={SituationListScreen} />
      <Stack.Screen name="SituationDetail" component={SituationDetailScreen} />
      <Stack.Screen name="SituationForm" component={SituationFormScreen} />
    </Stack.Navigator>
  );
}
