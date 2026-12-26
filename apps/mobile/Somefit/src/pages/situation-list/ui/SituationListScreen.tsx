import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import {
  Typography,
  Button,
  CardUI,
  IconPlus,
  colorTokens,
} from '@somefit/core-ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { useSituationStore } from '@/entities/situation';
import type { SituationStackParamList } from '@/shared/types';

/**
 * # SituationListScreen
 * ---
 * - 간단설명: 등록된 대화 상황 목록 화면. 비어 있으면 등록 안내 카드를 보여준다
 * - 제약사항 및 특이사항:
 *   - 추가/수정/삭제 동작은 상대방 정보와 같은 규칙을 따른다
 */
function SituationListScreenBase() {
  const navigation = useNavigation<NavigationProp<SituationStackParamList>>();
  const situations = useSituationStore(state => state.situations);

  const isEmpty = situations.length === 0;
  const goAdd = () => navigation.navigate('SituationForm');

  return (
    <View className="flex-1 bg-surface">
      <AppHeader
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="상황 추가하기"
            hitSlop={8}
            onPress={goAdd}
          >
            <IconPlus size={24} color={colorTokens.textPrimary} />
          </Pressable>
        }
      />

      <ScrollView contentContainerClassName="gap-gutter px-gutter py-lg">
        <View className="w-full gap-sm">
          <Typography variant="h3" className="w-full">
            상황
          </Typography>
          <Typography variant="caption" className="w-full text-text-secondary">
            {`등록된 상황 ${situations.length}개`}
          </Typography>
        </View>

        {isEmpty ? (
          <View className="w-full gap-gutter rounded-xl border border-primary bg-surface-dim p-gutter">
            <Typography variant="caption" className="text-text-secondary">
              상황
            </Typography>
            <View className="w-full gap-sm">
              <Typography variant="caption" className="w-full">
                아직 등록된 정보가 없어요
              </Typography>
              <Typography
                variant="caption"
                className="w-full text-text-secondary"
              >
                상황을 등록해두면 대화를 시작할 때 바로 불러올 수 있어요.
              </Typography>
            </View>
            <Button
              variant="primary"
              size="lg"
              className="w-full items-center justify-center"
              onPress={goAdd}
            >
              <Typography variant="body" className="text-on-primary">
                상황 등록하기
              </Typography>
            </Button>
          </View>
        ) : (
          <View className="w-full gap-3">
            {situations.map(situation => (
              <Pressable
                key={situation.id}
                accessibilityRole="button"
                accessibilityLabel={`${situation.relationship} · ${situation.place} 상세 보기`}
                onPress={() =>
                  navigation.navigate('SituationDetail', {
                    situationId: situation.id,
                  })
                }
              >
                <CardUI className="w-full gap-3 p-gutter">
                  <Typography variant="h3" className="w-full text-[18px]">
                    {situation.relationship}
                  </Typography>
                  <Typography variant="detail" className="w-full">
                    {situation.place}
                  </Typography>
                </CardUI>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

export const SituationListScreen = withLayout(SituationListScreenBase);
