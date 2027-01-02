import React, { useRef, useState } from 'react';
import { View, ScrollView, TextInput, Pressable } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { CHAT_CONTENT_MAX_LENGTH } from '@somedoc/schemas';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import { Typography, Button, Popup, colorTokens } from '@/shared/ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { ChatBubble, ChatBubbleSkeleton } from '@/widgets/chat';
import { usePartnerStore } from '@/entities/partner';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore, MAX_CHAT_TURN } from '@/entities/chat';
import { useProfileStore } from '@/entities/user';
import {
  useChatMutation,
  buildRoleplayContext,
  toChatHistory,
} from '@/features/chat';
import type { HomeStackParamList } from '@/shared/types';

/** 대화 진행 중 상태 안내 문구 */
const IN_PROGRESS_STATUS = '서로의 취향을 알아가는 중';

/** 대화 종료 상태 안내 문구 */
const COMPLETED_STATUS = '대화가 완료되었어요';

/** 상대 응답을 기다리는 중 안내 문구 */
const WAITING_STATUS = '답장을 쓰는 중';

/** 응답 실패 다이얼로그 제목 */
const FAILED_TITLE = '답장을 받지 못했어요';

/** 응답 실패 다이얼로그 본문 */
const FAILED_MESSAGE = '네트워크 상태를 확인하고 다시 보내주세요.';

/**
 * # ChatRoomScreen
 * ---
 * - 간단설명: 상대방과 메시지를 주고받는 대화 화면
 * - 제약사항 및 특이사항:
 *   - 전송하면 상대·상황 정보를 담아 서버(/api/chat)에 묻고 AI 응답을 말풍선으로 붙인다
 *   - 응답을 기다리는 동안에는 추가 전송을 막고, 답장 자리에 로딩 말풍선을 띄운다
 *   - 실패하면 안내 다이얼로그를 띄우고 보냈던 말풍선·턴을 되돌린 뒤 입력창에 원문을 복구한다
 *   - 10턴을 채우면 입력창이 결과 확인 버튼으로 바뀐다
 *   - 빈 메시지는 전송되지 않는다
 *   - 키보드 보정은 react-native-keyboard-controller의 KeyboardAvoidingView를 쓴다.
 *     targetSdk 36은 edge-to-edge가 강제라 매니페스트 adjustResize가 무효이고,
 *     RN 기본 KeyboardAvoidingView는 Android에서 패딩을 0으로 계산해 동작하지 않는다
 */
function ChatRoomScreenBase() {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const { params } = useRoute<RouteProp<HomeStackParamList, 'ChatRoom'>>();
  const sessionId = params?.sessionId ?? '';

  const session = useChatSessionStore(state => state.sessions[sessionId]);
  const myProfile = useProfileStore(state => state.profile);
  const appendMessage = useChatSessionStore(state => state.appendMessage);
  const cancelLastMessage = useChatSessionStore(
    state => state.cancelLastMessage,
  );
  const partner = usePartnerStore(state =>
    state.partners.find(item => item.id === session?.partnerId),
  );
  const situation = useSituationStore(state =>
    state.situations.find(item => item.id === session?.situationId),
  );

  const [draft, setDraft] = useState('');
  const [errorVisible, setErrorVisible] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const { mutateAsync, isPending } = useChatMutation();

  /** 메시지 목록을 맨 아래로 내린다 (새 메시지, 키보드로 높이가 바뀔 때) */
  const scrollToEnd = () => scrollRef.current?.scrollToEnd({ animated: true });

  const completed = session?.completed ?? false;
  const statusLabel = completed
    ? COMPLETED_STATUS
    : isPending
      ? WAITING_STATUS
      : IN_PROGRESS_STATUS;
  const contextLabel = situation
    ? `${situation.relationship} · ${situation.place}`
    : '';

  const send = async () => {
    const text = draft.trim();
    if (!text || !session || !partner || !situation || completed || isPending) {
      return;
    }

    const history = toChatHistory(session.messages);
    appendMessage(sessionId, { text, mine: true });
    setDraft('');

    try {
      const { message, score } = await mutateAsync({
        messages: [...history, { role: 'user', content: text }],
        context: buildRoleplayContext(partner, situation, myProfile),
      });
      appendMessage(sessionId, { text: message.content, mine: false, score });
    } catch {
      // 낙관적으로 붙였던 내 말풍선과 턴을 되돌리고, 바로 다시 보낼 수 있게 원문을 살린다
      cancelLastMessage(sessionId);
      setDraft(text);
      setErrorVisible(true);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <AppHeader
        variant="conversation"
        title={partner?.name ?? '대화'}
        subtitle={contextLabel}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        ref={scrollRef}
        onContentSizeChange={scrollToEnd}
        onLayout={scrollToEnd}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-3.5 px-gutter pb-lg pt-gutter"
      >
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

        {isPending ? <ChatBubbleSkeleton /> : null}
      </ScrollView>

      {completed ? (
        <View className="w-full bg-surface px-gutter pb-lg pt-3">
          <Button
            variant="primary"
            size="lg"
            className="w-full items-center justify-center"
            onPress={() => navigation.navigate('ChatResult', { sessionId })}
          >
            <Typography variant="body">결과 확인하기</Typography>
          </Button>
        </View>
      ) : (
        <View className="w-full bg-surface px-gutter py-2.5">
          <View className="w-full flex-row items-center gap-sm">
            <TextInput
              className="h-12 flex-1 rounded-md bg-background px-md text-caption text-text-primary"
              placeholder="메시지를 입력하세요"
              placeholderTextColor={colorTokens.textPlaceholder}
              value={draft}
              onChangeText={setDraft}
              maxLength={CHAT_CONTENT_MAX_LENGTH}
              editable={!isPending}
              onSubmitEditing={send}
            />
            <Pressable
              accessibilityRole="button"
              onPress={send}
              disabled={isPending}
              className="h-12 w-14 items-center justify-center rounded-md bg-primary active:opacity-80 disabled:opacity-50"
            >
              <Typography variant="caption" className="text-on-primary">
                전송
              </Typography>
            </Pressable>
          </View>
        </View>
      )}

      <Popup
        visible={errorVisible}
        title={FAILED_TITLE}
        message={FAILED_MESSAGE}
        confirmLabel="확인"
        onConfirm={() => setErrorVisible(false)}
        onClose={() => setErrorVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

export const ChatRoomScreen = withLayout(ChatRoomScreenBase);
