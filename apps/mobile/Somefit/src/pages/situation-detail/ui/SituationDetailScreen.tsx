import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import { Typography, Button, Popup, CardUI } from '@somefit/core-ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { useSituationStore } from '@/entities/situation';
import type { SituationStackParamList } from '@/shared/types';

/**
 * # SituationDetailScreen
 * ---
 * - 간단설명: 상황 상세 — 저장된 관계 단계·장소를 보여주고 수정·삭제를 제공한다
 * - 제약사항 및 특이사항:
 *   - 삭제는 되돌릴 수 없으므로 확인 dialog를 거친다
 */
function SituationDetailScreenBase() {
  const navigation = useNavigation<NavigationProp<SituationStackParamList>>();
  const { params } =
    useRoute<RouteProp<SituationStackParamList, 'SituationDetail'>>();
  const situation = useSituationStore(state =>
    state.situations.find(item => item.id === params?.situationId),
  );
  const remove = useSituationStore(state => state.remove);
  const [deleteWarningVisible, setDeleteWarningVisible] = useState(false);

  if (!situation) {
    return (
      <View className="flex-1 bg-surface">
        <AppHeader title="상황" onBack={() => navigation.goBack()} />
        <View className="w-full px-gutter py-lg">
          <Typography variant="caption" className="w-full text-text-secondary">
            상황 정보를 찾을 수 없어요
          </Typography>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-surface">
      <AppHeader title="상황" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerClassName="gap-gutter px-gutter py-lg">
        <CardUI className="w-full gap-3 p-gutter">
          <Typography variant="h3" className="w-full text-[18px]">
            {situation.relationship}
          </Typography>
          <View className="w-full flex-row items-center justify-between">
            <Typography variant="caption" className="text-text-sub">
              장소
            </Typography>
            <Typography variant="detail">{situation.place}</Typography>
          </View>
        </CardUI>

        <View className="w-full gap-sm">
          <Button
            variant="secondary"
            size="lg"
            className="w-full items-center justify-center"
            onPress={() =>
              navigation.navigate('SituationForm', {
                situationId: situation.id,
              })
            }
          >
            <Typography variant="body" className="text-primary">
              상황 수정
            </Typography>
          </Button>

          <Button
            variant="ghost"
            size="lg"
            className="w-full items-center justify-center"
            onPress={() => setDeleteWarningVisible(true)}
          >
            <Typography variant="body" className="text-danger">
              상황 삭제
            </Typography>
          </Button>
        </View>
      </ScrollView>

      <Popup
        visible={deleteWarningVisible}
        align="left"
        tone="danger"
        title="상황을 삭제할까요?"
        message={`${situation.relationship} · ${situation.place} 상황이 삭제됩니다.`}
        cancelLabel="취소"
        confirmLabel="삭제"
        onClose={() => setDeleteWarningVisible(false)}
        onCancel={() => setDeleteWarningVisible(false)}
        onConfirm={() => {
          setDeleteWarningVisible(false);
          remove(situation.id);
          navigation.navigate('SituationList');
        }}
      >
        <Typography variant="caption" className="w-full text-danger">
          삭제한 정보는 복구할 수 없어요.
        </Typography>
      </Popup>
    </View>
  );
}

export const SituationDetailScreen = withLayout(SituationDetailScreenBase);
