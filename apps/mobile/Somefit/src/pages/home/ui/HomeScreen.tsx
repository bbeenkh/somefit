import React from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Typography, Button, Chip } from '@somefit/core-ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { getAge } from '@/shared/lib';
import { useProfileStore } from '@/entities/user';
import { usePartnerStore } from '@/entities/partner';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore } from '@/entities/chat';
import type { AppTabParamList, HomeStackParamList } from '@/shared/types';

/**
 * # HomeScreen
 * ---
 * - 간단설명: 내 정보 요약과 최근 대화 결과를 보여주고 대화 시작 동선을 제공하는 홈 화면
 * - 제약사항 및 특이사항:
 *   - 내 정보와 상대방 정보가 1개 이상 있어야 대화를 시작할 수 있다
 *   - 'MBTI와 잘 맞는 유형', '연애 스타일(2차 기능)'은 궁합 계산이 필요해 이번 범위에서 뺐다
 */
function HomeScreenBase() {
  const tabNavigation = useNavigation<NavigationProp<AppTabParamList>>();
  const stackNavigation = useNavigation<NavigationProp<HomeStackParamList>>();

  const profile = useProfileStore(state => state.profile);
  const partners = usePartnerStore(state => state.partners);
  const lastSessionId = useChatSessionStore(state => state.lastSessionId);
  const lastSession = useChatSessionStore(state =>
    state.lastSessionId ? state.sessions[state.lastSessionId] : undefined,
  );
  const recentPartner = usePartnerStore(state =>
    state.partners.find(item => item.id === lastSession?.partnerId),
  );
  const recentSituation = useSituationStore(state =>
    state.situations.find(item => item.id === lastSession?.situationId),
  );

  const goToMyInfo = (screen: 'MyInfo' | 'MyInfoStep1') =>
    tabNavigation.navigate({ name: 'MyInfoTab', params: { screen } });

  const blockedReason = !profile
    ? '내 정보를 먼저 등록해 주세요.'
    : partners.length === 0
      ? '상대방 정보를 1개 이상 등록해 주세요.'
      : undefined;

  return (
    <View className="flex-1 bg-surface">
      <AppHeader />

      <ScrollView contentContainerClassName="gap-md p-gutter">
        {profile ? (
          <View className="w-full gap-md rounded-xl border border-outline bg-surface p-gutter">
            <View className="w-full flex-row items-center justify-between">
              <Typography variant="caption" className="text-text-secondary">
                내 정보
              </Typography>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="내 정보 보기"
                onPress={() => goToMyInfo('MyInfo')}
                hitSlop={8}
              >
                <Typography variant="detail" className="text-text-secondary">
                  수정
                </Typography>
              </Pressable>
            </View>

            <View className="w-full flex-row items-center gap-sm pt-3">
              {[
                profile.mbti,
                profile.gender,
                `만 ${getAge(profile.birthDate)}세`,
              ].map(item => (
                <Chip
                  key={item}
                  variant="subtle"
                  className="rounded-full bg-background px-3 py-1.5"
                >
                  {item}
                </Chip>
              ))}
            </View>
          </View>
        ) : (
          <View className="w-full gap-gutter rounded-xl border border-primary bg-surface-dim p-gutter">
            <Typography variant="caption" className="text-text-secondary">
              내 정보
            </Typography>
            <View className="w-full gap-sm">
              <Typography variant="caption" className="w-full">
                아직 등록된 정보가 없어요
              </Typography>
              <Typography
                variant="caption"
                className="w-full text-text-secondary"
              >
                기본 정보를 등록해야 채팅이 가능해요.
              </Typography>
            </View>
            <Button
              variant="primary"
              size="lg"
              className="w-full items-center justify-center"
              onPress={() => goToMyInfo('MyInfoStep1')}
            >
              <Typography variant="body" className="text-on-primary">
                내 정보 등록하기
              </Typography>
            </Button>
          </View>
        )}

        {lastSession && lastSessionId ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="최근 대화 결과 보기"
            onPress={() =>
              stackNavigation.navigate('ChatResult', {
                sessionId: lastSessionId,
              })
            }
            className="w-full flex-row items-center justify-between rounded-xl border border-outline bg-surface p-gutter active:opacity-80"
          >
            <View className="flex-1">
              <Typography variant="caption" className="text-text-secondary">
                최근 결과
              </Typography>
              <Typography variant="detail" className="mt-1.5">
                {`${recentPartner?.mbti ?? ''} · ${recentPartner?.name ?? ''}`}
              </Typography>
              <Typography
                variant="caption"
                className="mt-1 text-text-secondary"
              >
                {recentSituation
                  ? `${recentSituation.relationship} · ${recentSituation.place}`
                  : ''}
              </Typography>
            </View>
            <Typography variant="body" className="text-text-secondary">
              ›
            </Typography>
          </Pressable>
        ) : null}

        <View className="w-full gap-sm">
          <Button
            variant="primary"
            size="lg"
            className={`w-full items-center justify-center ${
              blockedReason ? 'opacity-40' : ''
            }`}
            disabled={Boolean(blockedReason)}
            onPress={() => stackNavigation.navigate('ChatPartnerSelect')}
          >
            <Typography variant="body" className="text-on-primary">
              대화 시작하기
            </Typography>
          </Button>
          {blockedReason ? (
            <Typography
              variant="caption"
              className="w-full text-center text-text-secondary"
            >
              {blockedReason}
            </Typography>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

export const HomeScreen = withLayout(HomeScreenBase);
