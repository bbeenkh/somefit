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
import { ProfileBasicStep } from '@/widgets/profile-form';
import type { MyInfoStackParamList } from '@/shared/types';

/**
 * # MyInfoStep1Screen
 * ---
 * - 간단설명: 내 정보 입력 1단계 — 성별과 MBTI를 고른다
 * - 제약사항 및 특이사항:
 *   - 폼 본문은 `widgets/profile-form`을 그대로 쓰고 문구와 이동만 주입한다
 *   - 수정 진입 시 route params의 draft로 기존 값을 채운다
 *   - 1단계 값은 저장하지 않고 2단계로 넘긴다 (저장은 2단계에서 한 번에)
 */
function MyInfoStep1ScreenBase() {
  const navigation = useNavigation<NavigationProp<MyInfoStackParamList>>();
  const { params } = useRoute<RouteProp<MyInfoStackParamList, 'MyInfoStep1'>>();

  return (
    <View className="flex-1 bg-surface">
      <AppHeader onBack={() => navigation.goBack()} />
      <ProfileBasicStep
        guideMessage="나를 알려주세요"
        ctaLabel="다음"
        initial={params?.draft}
        onSubmit={values =>
          navigation.navigate('MyInfoStep2', {
            draft: { ...params?.draft, ...values },
          })
        }
      />
    </View>
  );
}

export const MyInfoStep1Screen = withLayout(MyInfoStep1ScreenBase);
