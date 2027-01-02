import React from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import { GRADE_MIN_SCORE, RELATIONSHIP_START_SCORE } from '@somedoc/enums';
import { Typography, Button, CardUI } from '@/shared/ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { GuideBubble } from '@/shared/ui/GuideBubble';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore } from '@/entities/chat';
import type { HomeStackParamList } from '@/shared/types';

/**
 * # ChatContextScreen
 * ---
 * - 간단설명: 대화를 시작하기 전 상황을 고르는 화면 (등록된 상황 불러오기 / 새로 만들기)
 * - 제약사항 및 특이사항:
 *   - 상황을 고르면 상대방 + 상황 조합으로 대화 세션을 만들고 대화 화면으로 넘어간다
 *   - 새로 만들기는 같은 상황 작성 폼을 쓰되, 저장 직후 바로 대화가 시작된다
 */
function ChatContextScreenBase() {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const { params } = useRoute<RouteProp<HomeStackParamList, 'ChatContext'>>();
  const situations = useSituationStore(state => state.situations);
  const createSession = useChatSessionStore(state => state.createSession);

  const partnerId = params?.partnerId ?? '';

  const startChat = (situationId: string) => {
    const relationship = situations.find(
      item => item.id === situationId,
    )?.relationship;
    // 상황의 관계 단계는 자유 문자열이라 선택지에 없는 값이 들어올 수 있다
    const startScore =
      (RELATIONSHIP_START_SCORE as Record<string, number>)[
        relationship ?? ''
      ] ?? GRADE_MIN_SCORE.neutral;

    const sessionId = createSession(partnerId, situationId, startScore);
    navigation.navigate('ChatRoom', { sessionId });
  };

  return (
    <View className="flex-1 bg-surface">
      <AppHeader title="대화 설정" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerClassName="gap-lg px-gutter pb-lg pt-gutter">
        <GuideBubble
          message="어떤 상황에서 대화할까요?"
          description="등록해둔 상황을 불러오거나 새로 만들 수 있어요."
        />

        <View className="w-full gap-sm">
          <Typography variant="caption" className="w-full text-text-sub">
            상황 불러오기
          </Typography>

          {situations.length === 0 ? (
            <View className="w-full rounded-lg border border-outline-soft bg-surface-dim p-gutter">
              <Typography
                variant="caption"
                className="w-full text-text-secondary"
              >
                불러올 상황이 없어요
              </Typography>
            </View>
          ) : (
            <View className="w-full gap-3">
              {situations.map(situation => (
                <Pressable
                  key={situation.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${situation.relationship} · ${situation.place} 상황으로 대화 시작`}
                  onPress={() => startChat(situation.id)}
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
        </View>
      </ScrollView>

      <View className="w-full bg-surface px-gutter pb-lg pt-3">
        <Button
          variant="primary"
          size="lg"
          className="w-full items-center justify-center"
          onPress={() =>
            navigation.navigate('ChatSituationForm', { partnerId })
          }
        >
          <Typography variant="body">새 상황 만들기</Typography>
        </Button>
      </View>
    </View>
  );
}

export const ChatContextScreen = withLayout(ChatContextScreenBase);
