import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import { Typography, Button, Popup } from '@somefit/core-ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { ProfileFieldList } from '@/widgets/profile-form';
import { usePartnerStore } from '@/entities/partner';
import type { PartnerStackParamList } from '@/shared/types';

/**
 * # PartnerDetailScreen
 * ---
 * - 간단설명: 상대방 정보 상세 — 저장된 정보를 보여주고 수정·삭제를 제공한다
 * - 제약사항 및 특이사항:
 *   - 삭제는 되돌릴 수 없으므로 확인 dialog를 거친다
 *   - 수정은 기존 값을 draft로 넘겨 추가와 같은 2단계 폼을 재사용한다
 */
function PartnerDetailScreenBase() {
  const navigation = useNavigation<NavigationProp<PartnerStackParamList>>();
  const { params } =
    useRoute<RouteProp<PartnerStackParamList, 'PartnerDetail'>>();
  const partner = usePartnerStore(state =>
    state.partners.find(item => item.id === params?.partnerId),
  );
  const remove = usePartnerStore(state => state.remove);
  const [deleteWarningVisible, setDeleteWarningVisible] = useState(false);

  if (!partner) {
    return (
      <View className="flex-1 bg-surface">
        <AppHeader title="상대방 정보" onBack={() => navigation.goBack()} />
        <View className="w-full px-gutter py-lg">
          <Typography variant="caption" className="w-full text-text-secondary">
            상대방 정보를 찾을 수 없어요
          </Typography>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-surface">
      <AppHeader title="상대방 정보" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerClassName="gap-gutter px-gutter py-lg">
        <ProfileFieldList profile={partner} />

        <View className="w-full gap-sm">
          <Button
            variant="secondary"
            size="lg"
            className="w-full items-center justify-center"
            onPress={() =>
              navigation.navigate('PartnerAddStep1', {
                partnerId: partner.id,
                draft: partner,
              })
            }
          >
            <Typography variant="body" className="text-primary">
              정보 수정
            </Typography>
          </Button>

          <Button
            variant="ghost"
            size="lg"
            className="w-full items-center justify-center"
            onPress={() => setDeleteWarningVisible(true)}
          >
            <Typography variant="body" className="text-danger">
              정보 삭제
            </Typography>
          </Button>
        </View>
      </ScrollView>

      <Popup
        visible={deleteWarningVisible}
        align="left"
        tone="danger"
        title="상대방 정보를 삭제할까요?"
        message={`${partner.name} 님의 정보가 삭제됩니다.`}
        cancelLabel="취소"
        confirmLabel="삭제"
        onClose={() => setDeleteWarningVisible(false)}
        onCancel={() => setDeleteWarningVisible(false)}
        onConfirm={() => {
          setDeleteWarningVisible(false);
          remove(partner.id);
          navigation.navigate('PartnerList');
        }}
      >
        <Typography variant="caption" className="w-full text-danger">
          삭제한 정보는 복구할 수 없어요.
        </Typography>
      </Popup>
    </View>
  );
}

export const PartnerDetailScreen = withLayout(PartnerDetailScreenBase);
