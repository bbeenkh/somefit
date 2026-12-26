import React, { useState } from 'react';
import { View, ScrollView, TextInput, Pressable } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import { Typography, Button, colorTokens } from '@somefit/core-ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { ChatBubble } from '@/widgets/chat';
import { usePartnerStore } from '@/entities/partner';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore, MAX_CHAT_TURN } from '@/entities/chat';
import { getDummyReply } from '@/features/chat';
import type { HomeStackParamList } from '@/shared/types';

/** 대화 진행 중 상태 안내 문구 */
const IN_PROGRESS_STATUS = '서로의 취향을 알아가는 중';

/** 대화 종료 상태 안내 문구 */
const COMPLETED_STATUS = '대화가 완료되었어요';

/**
 * # ChatRoomScreen
 * ---
 * - 간단설명: 상대방과 메시지를 주고받는 대화 화면
 * - 제약사항 및 특이사항:
 *   - 전송하면 내 메시지 뒤에 고정 더미 응답이 붙는다 (캐릭터 반응은 별도 티켓)
 *   - 10턴을 채우면 입력창이 결과 확인 버튼으로 바뀐다
 *   - 빈 메시지는 전송되지 않는다
 */
function ChatRoomScreenBase() {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const { params } = useRoute<RouteProp<HomeStackParamList, 'ChatRoom'>>();
  const sessionId = params?.sessionId ?? '';

  const session = useChatSessionStore(state => state.sessions[sessionId]);
  const appendMessage = useChatSessionStore(state => state.appendMessage);
  const partner = usePartnerStore(state =>
    state.partners.find(item => item.id === session?.partnerId),
  );
  const situation = useSituationStore(state =>
    state.situations.find(item => item.id === session?.situationId),
  );

  const [draft, setDraft] = useState('');

  const completed = session?.completed ?? false;
  const statusLabel = completed ? COMPLETED_STATUS : IN_PROGRESS_STATUS;
  const contextLabel = situation
    ? `${situation.relationship} · ${situation.place}`
    : '';

  const send = () => {
    const text = draft.trim();
    if (!text || !session || completed) return;

    appendMessage(sessionId, { text, mine: true });
    appendMessage(sessionId, {
      text: getDummyReply(session.turn + 1),
      mine: false,
    });
    setDraft('');
  };

  return (
    <View className="flex-1 bg-surface">
      <AppHeader
        variant="conversation"
        title={partner?.name ?? '대화'}
        subtitle={contextLabel}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerClassName="gap-3.5 px-gutter pb-lg pt-gutter">
        <View className="w-full flex-row items-center justify-between">
          <View className="self-start rounded-lg bg-surface-dim px-3 py-1.5">
            <Typography variant="caption" className="font-normal">
              {statusLabel}
            </Typography>
          </View>
          <Typography variant="caption" className="text-text-sub">
            {`${session?.turn ?? 0} / ${MAX_CHAT_TURN}턴`}
          </Typography>
        </View>

        {(session?.messages ?? []).map(message => (
          <ChatBubble key={message.id} message={message} />
        ))}
      </ScrollView>

      {completed ? (
        <View className="w-full bg-surface px-gutter pb-lg pt-3">
          <Button
            variant="primary"
            size="lg"
            className="w-full items-center justify-center"
            onPress={() => navigation.navigate('ChatResult', { sessionId })}
          >
            <Typography variant="body" className="text-on-primary">
              결과 확인하기
            </Typography>
          </Button>
        </View>
      ) : (
        <View className="w-full flex-row items-center gap-sm bg-surface px-gutter py-2.5">
          <TextInput
            className="h-12 flex-1 rounded-md bg-background px-md text-caption text-text-primary"
            placeholder="메시지를 입력하세요"
            placeholderTextColor={colorTokens.textPlaceholder}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={send}
          />
          <Pressable
            accessibilityRole="button"
            onPress={send}
            className="h-12 w-14 items-center justify-center rounded-md bg-primary active:opacity-80"
          >
            <Typography variant="caption" className="text-on-primary">
              전송
            </Typography>
          </Pressable>
        </View>
      )}
    </View>
  );
}

export const ChatRoomScreen = withLayout(ChatRoomScreenBase);
