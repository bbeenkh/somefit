import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import {
  Typography,
  Button,
  CardUI,
  IconPlus,
  colorTokens,
} from '@somefit/core-ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { usePartnerStore } from '@/entities/partner';
import type { HomeStackParamList, PartnerStackParamList } from '@/shared/types';

/** 이 화면이 받을 수 있는 라우트 파라미터 (상대방 탭 / 대화 상대 선택 겸용) */
type PartnerListRoute = RouteProp<
  { PartnerList: { mode?: 'select' } | undefined },
  'PartnerList'
>;

/**
 * # PartnerListScreen
 * ---
 * - 간단설명: 등록된 상대방 목록 화면. 비어 있으면 등록 안내 카드를 보여준다
 * - 제약사항 및 특이사항:
 *   - mode가 'select'면 대화 시작 플로우의 상대 선택 화면으로 동작한다 (항목 선택 → 상황 선택)
 *   - 기본 모드에서는 항목을 누르면 상세로 이동한다
 * ---
 * @example
 * <Stack.Screen name="ChatPartnerSelect" component={PartnerListScreen} initialParams={{ mode: 'select' }} />
 */
function PartnerListScreenBase() {
  const navigation =
    useNavigation<NavigationProp<PartnerStackParamList & HomeStackParamList>>();
  const { params } = useRoute<PartnerListRoute>();
  const partners = usePartnerStore(state => state.partners);

  const selectMode = params?.mode === 'select';
  const isEmpty = partners.length === 0;

  const goAdd = () => navigation.navigate('PartnerAddStep1');

  return (
    <View className="flex-1 bg-surface">
      <AppHeader
        title={selectMode ? '대화 상대 선택' : undefined}
        onBack={selectMode ? () => navigation.goBack() : undefined}
        right={
          selectMode ? undefined : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="상대방 정보 추가하기"
              hitSlop={8}
              onPress={goAdd}
            >
              <IconPlus size={24} color={colorTokens.textPrimary} />
            </Pressable>
          )
        }
      />

      <ScrollView contentContainerClassName="gap-gutter px-gutter py-lg">
        <View className="w-full gap-sm">
          <Typography variant="h3" className="w-full">
            상대방 정보
          </Typography>
          <Typography variant="caption" className="w-full text-text-secondary">
            {`등록된 상대방 ${partners.length}명`}
          </Typography>
        </View>

        {isEmpty ? (
          <View className="w-full gap-gutter rounded-xl border border-primary bg-surface-dim p-gutter">
            <Typography variant="caption" className="text-text-secondary">
              상대방 정보
            </Typography>
            <View className="w-full gap-sm">
              <Typography variant="caption" className="w-full">
                아직 등록된 정보가 없어요
              </Typography>
              <Typography
                variant="caption"
                className="w-full text-text-secondary"
              >
                기본 정보를 1개 이상 등록해야 채팅이 가능해요.
              </Typography>
            </View>
            <Button
              variant="primary"
              size="lg"
              className="w-full items-center justify-center"
              onPress={goAdd}
            >
              <Typography variant="body" className="text-on-primary">
                상대방 정보 등록하기
              </Typography>
            </Button>
          </View>
        ) : (
          <>
            <View className="w-full gap-3">
              {partners.map(partner => (
                <Pressable
                  key={partner.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${partner.name} ${
                    selectMode ? '선택' : '정보 보기'
                  }`}
                  onPress={() =>
                    selectMode
                      ? navigation.navigate('ChatContext', {
                          partnerId: partner.id,
                        })
                      : navigation.navigate('PartnerDetail', {
                          partnerId: partner.id,
                        })
                  }
                >
                  <CardUI className="w-full gap-3 p-gutter">
                    <Typography variant="h3" className="w-full text-[18px]">
                      {partner.name}
                    </Typography>
                    <Typography variant="detail" className="w-full">
                      {partner.mbti}
                    </Typography>
                  </CardUI>
                </Pressable>
              ))}
            </View>

            {selectMode ? null : (
              <Button
                variant="primary"
                size="lg"
                className="w-full items-center justify-center"
                onPress={goAdd}
              >
                <Typography variant="body" className="text-on-primary">
                  상대방 정보 추가
                </Typography>
              </Button>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

export const PartnerListScreen = withLayout(PartnerListScreenBase);
