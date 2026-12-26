import React, { useState } from 'react';
import { View } from 'react-native';
import { Typography } from '@somefit/core-ui';
import { GENDER_OPTIONS, MBTI_TYPES } from '../lib/constants';
import { ChoiceGrid } from '@/shared/ui/ChoiceGrid';
import type { IProfileFields, ProfileDraft } from '@/shared/types';
import { FormScaffold } from './FormScaffold';

/** 1단계에서 모으는 값 */
export type ProfileBasicValues = Pick<IProfileFields, 'gender' | 'mbti'>;

/**
 * ProfileBasicStep Props
 */
interface IProfileBasicStepProps {
  /** 말풍선 안내 문구 (내 정보 / 상대방 정보에 따라 달라진다) */
  guideMessage: string;
  /** 하단 버튼 라벨 */
  ctaLabel: string;
  /** 수정 진입 시 채워둘 기존 값 */
  initial?: ProfileDraft;
  /** 하단 버튼 콜백 — 1단계 선택값을 넘긴다 */
  onSubmit: (values: ProfileBasicValues) => void;
}

/**
 * # ProfileBasicStep
 * ---
 * - 간단설명: 프로필 입력 1단계 — 성별과 MBTI 16유형을 고른다
 * - 제약사항 및 특이사항:
 *   - 내 정보 / 상대방 정보 두 플로우가 같은 폼을 쓰므로 문구와 초기값만 주입받는다
 *   - 성별과 MBTI를 모두 고르기 전에는 다음 단계로 넘어갈 수 없다
 *   - '모름 · 2문항으로 찾기'의 간이 진단은 별도 티켓
 * ---
 * @param guideMessage 말풍선 안내 문구
 * @param ctaLabel 하단 버튼 라벨
 * @param initial 수정 진입 시 기존 값
 * @param onSubmit 1단계 선택값 콜백
 * ---
 * @example
 * <ProfileBasicStep guideMessage="상대방을 알려주세요" ctaLabel="다음" onSubmit={goNext} />
 */
export function ProfileBasicStep({
  guideMessage,
  ctaLabel,
  initial,
  onSubmit,
}: IProfileBasicStepProps) {
  const [gender, setGender] = useState(initial?.gender);
  const [mbti, setMbti] = useState(initial?.mbti);

  const completed = Boolean(gender && mbti);

  return (
    <FormScaffold
      currentStep={1}
      guideMessage={guideMessage}
      ctaLabel={ctaLabel}
      submitDisabled={!completed}
      onSubmit={() => {
        if (!gender || !mbti) return;
        onSubmit({ gender, mbti });
      }}
    >
      <ChoiceGrid
        label="성별"
        options={GENDER_OPTIONS}
        value={gender}
        onChange={setGender}
        columns={2}
      />

      <View className="w-full gap-sm">
        <ChoiceGrid
          label="MBTI"
          hint="선택"
          options={MBTI_TYPES}
          value={mbti}
          onChange={setMbti}
        />
        <Typography
          variant="caption"
          className="w-full text-center text-text-secondary"
        >
          모름 · 2문항으로 찾기
        </Typography>
      </View>
    </FormScaffold>
  );
}
