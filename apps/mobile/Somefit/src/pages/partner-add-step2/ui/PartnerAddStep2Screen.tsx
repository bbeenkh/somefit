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
import { usePartnerStore } from '@/entities/partner';
import type { PartnerStackParamList } from '@/shared/types';

/**
 * # PartnerAddStep2Screen
 * ---
 * - 간단설명: 상대방 정보 추가/수정 2단계 — 이름·생년월일·연애 스타일·직업을 입력하고 저장한다
 * - 제약사항 및 특이사항:
 *   - partnerId가 있으면 해당 상대방을 교체하고 상세로, 없으면 새로 추가하고 목록으로 이동한다
 */
function PartnerAddStep2ScreenBase() {
  const navigation = useNavigation<NavigationProp<PartnerStackParamList>>();
  const { params } =
    useRoute<RouteProp<PartnerStackParamList, 'PartnerAddStep2'>>();
  const add = usePartnerStore(state => state.add);
  const update = usePartnerStore(state => state.update);

  return (
    <View className="flex-1 bg-surface">
      <AppHeader onBack={() => navigation.goBack()} />
      <ProfileDetailStep
        guideMessage="상대방 정보를 더 알려주세요"
        ctaLabel="상대방 정보 저장"
        initial={params?.draft}
        onSubmit={values => {
          const fields = {
            gender: params?.draft?.gender ?? '',
            mbti: params?.draft?.mbti ?? '',
            ...values,
          };

          if (params?.partnerId) {
            update(params.partnerId, fields);
            navigation.navigate('PartnerDetail', {
              partnerId: params.partnerId,
            });
            return;
          }

          add(fields);
          navigation.navigate('PartnerList');
        }}
      />
    </View>
  );
}

export const PartnerAddStep2Screen = withLayout(PartnerAddStep2ScreenBase);
