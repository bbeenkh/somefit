import React from 'react';
import { View, ScrollView } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import { Typography, Button } from '@somefit/core-ui';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { usePartnerStore } from '@/entities/partner';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore } from '@/entities/chat';
import type { HomeStackParamList } from '@/shared/types';

/** 리포트 한 섹션 */
interface IResultSection {
  /** 섹션 제목 */
  title: string;
  /** 섹션 본문 문단들 */
  paragraphs: string[];
}

/**
 * 리포트 본문
 * - 채점·생성은 이번 범위가 아니라 스토리보드(05-chat-result-text) 문구를 그대로 쓴다
 */
const RESULT_SECTIONS: IResultSection[] = [
  {
    title: '대화 요약',
    paragraphs: [
      '서연이 좋아하는 조용한 카페를 기억하고 장소를 고른 점이 긍정적인 반응으로 이어졌어요. “다음에도 같이 오자”는 말로 다음 만남에 대한 기대도 표현했어요.',
    ],
  },
  {
    title: '잘한 점',
    paragraphs: [
      '• 상대의 취향을 기억해 관심을 구체적으로 전했어요.',
      '• 짧고 편안한 답변으로 대화의 흐름을 이어갔어요.',
    ],
  },
  {
    title: '다음 대화 제안',
    paragraphs: [
      '“나도 좋아. 다음에는 네가 가보고 싶었던 곳으로 가볼까?”처럼 상대의 의견을 묻는 질문을 더해보세요.',
    ],
  },
  {
    title: '한 줄 피드백',
    paragraphs: [
      '기억해 준 취향에 다음 만남을 묻는 질문을 더하면, 서로를 알아가는 대화를 이어갈 수 있어요.',
    ],
  },
];

/**
 * # ChatResultScreen
 * ---
 * - 간단설명: 대화가 끝난 뒤 결과 리포트를 보여주는 화면
 * - 제약사항 및 특이사항:
 *   - 상대·상황은 세션에서 읽고, 리포트 본문은 고정 문구다 (채점·생성은 별도 티켓)
 *   - 결과 이미지 저장·공유 기능은 별도 티켓
 *   - 다시 시도는 같은 상대·상황으로 대화만 초기화한다
 */
function ChatResultScreenBase() {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const { params } = useRoute<RouteProp<HomeStackParamList, 'ChatResult'>>();
  const sessionId = params?.sessionId ?? '';

  const session = useChatSessionStore(state => state.sessions[sessionId]);
  const reset = useChatSessionStore(state => state.reset);
  const partner = usePartnerStore(state =>
    state.partners.find(item => item.id === session?.partnerId),
  );
  const situation = useSituationStore(state =>
    state.situations.find(item => item.id === session?.situationId),
  );

  if (!session) {
    return (
      <View className="flex-1 bg-surface">
        <AppHeader title="채팅 결과" onBack={() => navigation.goBack()} />
        <View className="w-full px-gutter py-lg">
          <Typography variant="caption" className="w-full text-text-secondary">
            대화 결과를 찾을 수 없어요
          </Typography>
        </View>
      </View>
    );
  }

  const partnerName = partner?.name ?? '상대방';
  const contextLabel = situation
    ? `${situation.relationship} · ${situation.place}`
    : '';

  return (
    <View className="flex-1 bg-surface">
      <AppHeader
        variant="conversation"
        title="채팅 결과"
        subtitle={`${partnerName} · ${contextLabel}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerClassName="gap-md px-gutter pb-lg pt-lg">
        <Typography variant="h3" className="w-full text-[18px]">
          {`${partnerName}과의 대화를 돌아봤어요`}
        </Typography>

        {RESULT_SECTIONS.map(section => (
          <View key={section.title} className="w-full gap-sm">
            <Typography variant="detail" className="w-full">
              {section.title}
            </Typography>
            {section.paragraphs.map(paragraph => (
              <Typography
                key={paragraph}
                variant="body-sm"
                className="w-full font-normal"
              >
                {paragraph}
              </Typography>
            ))}
          </View>
        ))}
      </ScrollView>

      <View className="w-full bg-surface px-gutter pb-lg pt-3">
        <Button
          variant="primary"
          size="lg"
          className="w-full items-center justify-center"
          onPress={() => {
            reset(sessionId);
            navigation.navigate('ChatRoom', { sessionId });
          }}
        >
          <Typography variant="body" className="text-on-primary">
            다시 시도
          </Typography>
        </Button>
      </View>
    </View>
  );
}

export const ChatResultScreen = withLayout(ChatResultScreenBase);
