import React from 'react';
import { View } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { ProfileDetailStep } from '@/widgets/profile-form';
import { useProfileStore } from '@/entities/user';
import type { MyInfoStackParamList } from '@/shared/types';

/**
 * # MyInfoStep2Screen
 * ---
 * - 간단설명: 내 정보 입력 2단계 — 이름·생년월일·연애 스타일·직업을 입력하고 저장한다
 * - 제약사항 및 특이사항:
 *   - 1단계에서 넘어온 draft와 합쳐 내 정보 1건으로 저장한다 (이미 있으면 교체)
 *   - 저장 후에는 내 정보 화면으로 이동한다
 */
function MyInfoStep2ScreenBase() {
  const navigation = useNavigation<NavigationProp<MyInfoStackParamList>>();
  const { params } = useRoute<RouteProp<MyInfoStackParamList, 'MyInfoStep2'>>();
  const setProfile = useProfileStore(state => state.setProfile);

  return (
    <View className="flex-1 bg-surface">
      <AppHeader onBack={() => navigation.goBack()} />
      <ProfileDetailStep
        guideMessage="내 정보를 더 알려주세요"
        ctaLabel="내 정보 저장"
        initial={params?.draft}
        onSubmit={values => {
          setProfile({
            gender: params?.draft?.gender ?? '',
            mbti: params?.draft?.mbti ?? '',
            ...values,
          });
          navigation.navigate('MyInfo');
        }}
      />
    </View>
  );
}

export const MyInfoStep2Screen = withLayout(MyInfoStep2ScreenBase);
