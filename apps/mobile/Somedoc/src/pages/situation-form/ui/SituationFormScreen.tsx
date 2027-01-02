import React from 'react';
import { View } from 'react-native';
import {
  useNavigation,
  useRoute,
  type NavigationProp,
  type RouteProp,
} from '@react-navigation/native';
import { GRADE_MIN_SCORE, RELATIONSHIP_START_SCORE } from '@somedoc/enums';
import { withLayout } from '@/shared/ui/ScreenLayout';
import { AppHeader } from '@/shared/ui/AppHeader';
import { SituationForm } from '@/widgets/situation-form';
import { useSituationStore } from '@/entities/situation';
import { useChatSessionStore } from '@/entities/chat';
import type {
  HomeStackParamList,
  SituationStackParamList,
} from '@/shared/types';

/** 상황 탭의 추가/수정과 대화 플로우의 '새 상황 만들기'가 함께 쓰는 파라미터 */
type SituationFormRoute = RouteProp<
  { SituationForm: { situationId?: string; partnerId?: string } | undefined },
  'SituationForm'
>;

/**
 * # SituationFormScreen
 * ---
 * - 간단설명: 상황을 새로 만들거나 수정하는 화면
 * - 제약사항 및 특이사항:
 *   - situationId가 있으면 수정 후 상세로, 없으면 추가 후 목록으로 이동한다
 *   - partnerId가 있으면 대화 시작 플로우이므로, 저장한 상황으로 바로 세션을 만들어 대화로 넘어간다
 *   - 같은 화면을 상황 탭과 홈 탭에 각각 등록해 쓴다
 */
function SituationFormScreenBase() {
  const navigation =
    useNavigation<
      NavigationProp<SituationStackParamList & HomeStackParamList>
    >();
  const { params } = useRoute<SituationFormRoute>();
  const add = useSituationStore(state => state.add);
  const update = useSituationStore(state => state.update);
  const situation = useSituationStore(state =>
    state.situations.find(item => item.id === params?.situationId),
  );
  const createSession = useChatSessionStore(state => state.createSession);

  const fromChat = Boolean(params?.partnerId);
  const editing = Boolean(params?.situationId);

  const ctaLabel = fromChat
    ? '대화 시작하기'
    : editing
      ? '수정 완료'
      : '상황 저장';

  return (
    <View className="flex-1 bg-surface">
      <AppHeader
        title={editing ? '상황 수정' : '상황 추가'}
        onBack={() => navigation.goBack()}
      />
      <SituationForm
        guideMessage="어떤 상황에서 대화할까요?"
        guideDescription="관계와 장소를 고르면 지금에 맞는 대화가 시작돼요."
        ctaLabel={ctaLabel}
        initial={situation}
        onSubmit={values => {
          if (params?.situationId) {
            update(params.situationId, values);
            navigation.navigate('SituationDetail', {
              situationId: params.situationId,
            });
            return;
          }

          const situationId = add(values);

          if (params?.partnerId) {
            // 관계 단계는 자유 문자열이라 선택지에 없는 값이 들어올 수 있다
            const startScore =
              (RELATIONSHIP_START_SCORE as Record<string, number>)[
                values.relationship
              ] ?? GRADE_MIN_SCORE.neutral;
            const sessionId = createSession(
              params.partnerId,
              situationId,
              startScore,
            );
            navigation.navigate('ChatRoom', { sessionId });
            return;
          }

          navigation.navigate('SituationList');
        }}
      />
    </View>
  );
}

export const SituationFormScreen = withLayout(SituationFormScreenBase);
