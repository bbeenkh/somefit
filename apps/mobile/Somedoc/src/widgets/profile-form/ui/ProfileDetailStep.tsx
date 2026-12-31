import React, { useState } from 'react';
import { View } from 'react-native';
import { NAME_MAX_LENGTH } from '@somedoc/schemas';
import { Typography, Input } from '@/shared/ui';
import {
  DATING_STYLE_OPTIONS,
  JOB_OPTIONS,
  getJobDetails,
} from '../lib/constants';
import { ChoiceGrid } from '@/shared/ui/ChoiceGrid';
import { DateField } from '@/shared/ui/DateField';
import type { IProfileFields, ProfileDraft } from '@/shared/types';
import { FormScaffold } from './FormScaffold';

/** 상세 직군을 고르지 않음을 뜻하는 선택지. 저장값으로는 나가지 않고 undefined로 바뀐다 */
const JOB_DETAIL_NONE = '선택 안 함';

/** 2단계에서 모으는 값 */
export type ProfileDetailValues = Pick<
  IProfileFields,
  'name' | 'birthDate' | 'datingStyle' | 'job' | 'jobDetail'
>;

/**
 * ProfileDetailStep Props
 */
interface IProfileDetailStepProps {
  /** 말풍선 안내 문구 */
  guideMessage: string;
  /** 하단 버튼 라벨 */
  ctaLabel: string;
  /** 수정 진입 시 채워둘 기존 값 */
  initial?: ProfileDraft;
  /** 하단 버튼 콜백 — 2단계 입력값을 넘긴다 */
  onSubmit: (values: ProfileDetailValues) => void;
}

/**
 * # ProfileDetailStep
 * ---
 * - 간단설명: 프로필 입력 2단계 — 이름·생년월일·연애 스타일·직업을 입력한다
 * - 제약사항 및 특이사항:
 *   - 내 정보 / 상대방 정보 두 플로우가 같은 폼을 쓰므로 문구와 초기값만 주입받는다
 *   - 네 항목을 모두 채우기 전에는 저장할 수 없다 (상세 직군은 선택사항)
 *   - 상세 직군은 선택 항목이다. '선택 안 함' 선택지로 건너뛸 수 있다
 *   - 직업군을 바꾸면 이전에 고른 상세 직군은 초기화한다
 *   - 상세 직군은 고정 선택지만 받는다 (자유 입력은 프롬프트 인젝션 통로가 된다)
 *   - 나이는 저장하지 않고 생년월일에서 계산한다
 * ---
 * @param guideMessage 말풍선 안내 문구
 * @param ctaLabel 하단 버튼 라벨
 * @param initial 수정 진입 시 기존 값
 * @param onSubmit 2단계 입력값 콜백
 * ---
 * @example
 * <ProfileDetailStep guideMessage="상대방 정보를 더 알려주세요" ctaLabel="상대방 정보 저장" onSubmit={save} />
 */
export function ProfileDetailStep({
  guideMessage,
  ctaLabel,
  initial,
  onSubmit,
}: IProfileDetailStepProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [birthDate, setBirthDate] = useState(initial?.birthDate);
  const [datingStyle, setDatingStyle] = useState(initial?.datingStyle);
  const [job, setJob] = useState(initial?.job);
  const [jobDetail, setJobDetail] = useState(initial?.jobDetail);

  const completed = Boolean(name && birthDate && datingStyle && job);
  const jobDetailOptions = getJobDetails(job);

  return (
    <FormScaffold
      currentStep={2}
      guideMessage={guideMessage}
      ctaLabel={ctaLabel}
      submitDisabled={!completed}
      onSubmit={() => {
        if (!name || !birthDate || !datingStyle || !job) return;
        onSubmit({
          name,
          birthDate,
          datingStyle,
          job,
          ...(jobDetail ? { jobDetail } : {}),
        });
      }}
    >
      <View className="w-full gap-sm">
        <Typography variant="caption">이름</Typography>
        <Input
          label="이름"
          placeholder="이름을 입력해 주세요"
          value={name}
          onChangeText={setName}
          currentLength={name.length}
          maxCharLength={NAME_MAX_LENGTH}
        />
      </View>

      <DateField
        label="생년월일"
        placeholder="생년월일 선택"
        value={birthDate}
        onChange={setBirthDate}
      />

      <ChoiceGrid
        label="연애 스타일"
        options={DATING_STYLE_OPTIONS}
        value={datingStyle}
        onChange={setDatingStyle}
        columns={3}
      />

      <ChoiceGrid
        label="직업"
        options={JOB_OPTIONS}
        value={job}
        onChange={next => {
          setJob(next);
          setJobDetail(undefined);
        }}
      />

      {jobDetailOptions ? (
        <ChoiceGrid
          label="상세 직군"
          hint="선택"
          options={[...jobDetailOptions, JOB_DETAIL_NONE]}
          value={jobDetail ?? JOB_DETAIL_NONE}
          onChange={next =>
            setJobDetail(next === JOB_DETAIL_NONE ? undefined : next)
          }
          columns={2}
        />
      ) : null}
    </FormScaffold>
  );
}
