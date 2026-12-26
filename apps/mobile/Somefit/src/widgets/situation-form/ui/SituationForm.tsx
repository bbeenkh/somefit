import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Typography, Button } from '@somefit/core-ui';
import { GuideBubble } from '@/shared/ui/GuideBubble';
import { ChoiceGrid } from '@/shared/ui/ChoiceGrid';
import type { ISituationFields } from '@/entities/situation';
import { RELATIONSHIP_OPTIONS, PLACE_OPTIONS } from '../lib/constants';

/**
 * SituationForm Props
 */
interface ISituationFormProps {
  /** 말풍선 안내 문구 */
  guideMessage: string;
  /** 말풍선 보조 설명 */
  guideDescription?: string;
  /** 하단 버튼 라벨 */
  ctaLabel: string;
  /** 수정 진입 시 채워둘 기존 값 */
  initial?: Partial<ISituationFields>;
  /** 하단 버튼 콜백 — 선택값을 넘긴다 */
  onSubmit: (values: ISituationFields) => void;
}

/**
 * # SituationForm
 * ---
 * - 간단설명: 관계 단계와 장소를 골라 상황 1건을 만드는 입력 폼
 * - 제약사항 및 특이사항:
 *   - 상황 탭의 추가/수정과 대화 시작 플로우의 '새 상황 만들기'가 이 폼을 공유한다
 *   - 관계 단계와 장소를 모두 고르기 전에는 제출할 수 없다
 *   - 상단바는 이 위젯을 쓰는 화면이 직접 그린다
 * ---
 * @param guideMessage 말풍선 안내 문구
 * @param guideDescription 말풍선 보조 설명
 * @param ctaLabel 하단 버튼 라벨
 * @param initial 수정 진입 시 기존 값
 * @param onSubmit 선택값 콜백
 * ---
 * @example
 * <SituationForm guideMessage="어떤 상황에서 대화할까요?" ctaLabel="상황 저장" onSubmit={save} />
 */
export function SituationForm({
  guideMessage,
  guideDescription,
  ctaLabel,
  initial,
  onSubmit,
}: ISituationFormProps) {
  const [relationship, setRelationship] = useState(initial?.relationship);
  const [place, setPlace] = useState(initial?.place);

  const completed = Boolean(relationship && place);

  return (
    <View className="flex-1 bg-surface">
      <ScrollView contentContainerClassName="gap-lg px-gutter pb-lg pt-gutter">
        <GuideBubble message={guideMessage} description={guideDescription} />
        <ChoiceGrid
          label="관계 단계"
          options={RELATIONSHIP_OPTIONS}
          value={relationship}
          onChange={setRelationship}
          size="md"
        />
        <ChoiceGrid
          label="장소"
          options={PLACE_OPTIONS}
          value={place}
          onChange={setPlace}
          size="md"
        />
      </ScrollView>

      <View className="w-full bg-surface px-gutter pb-lg pt-3">
        <Button
          variant="primary"
          size="lg"
          className={`w-full items-center justify-center ${
            completed ? '' : 'opacity-40'
          }`}
          disabled={!completed}
          onPress={() => {
            if (!relationship || !place) return;
            onSubmit({ relationship, place });
          }}
        >
          <Typography variant="body" className="text-on-primary">
            {ctaLabel}
          </Typography>
        </Button>
      </View>
    </View>
  );
}
