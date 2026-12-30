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
import type { PartnerStackParamList } from '@/shared/types';

/**
 * # PartnerAddStep1Screen
 * ---
 * - 간단설명: 상대방 정보 추가/수정 1단계 — 성별과 MBTI를 고른다
 * - 제약사항 및 특이사항:
 *   - 폼 본문은 `widgets/profile-form`을 그대로 쓰고 문구와 이동만 주입한다
 *   - route params의 partnerId가 있으면 수정, 없으면 추가다 (2단계까지 그대로 전달)
 */
function PartnerAddStep1ScreenBase() {
  const navigation = useNavigation<NavigationProp<PartnerStackParamList>>();
  const { params } =
    useRoute<RouteProp<PartnerStackParamList, 'PartnerAddStep1'>>();

  return (
    <View className="flex-1 bg-surface">
      <AppHeader onBack={() => navigation.goBack()} />
      <ProfileBasicStep
        guideMessage="상대방을 알려주세요"
        ctaLabel="다음"
        initial={params?.draft}
        onSubmit={values =>
          navigation.navigate('PartnerAddStep2', {
            partnerId: params?.partnerId,
            draft: { ...params?.draft, ...values },
          })
        }
      />
    </View>
  );
}

export const PartnerAddStep1Screen = withLayout(PartnerAddStep1ScreenBase);
