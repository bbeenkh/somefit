import React from 'react';
import { View } from 'react-native';
import { Typography, CardUI } from '@/shared/ui';
import { getAge } from '@/shared/lib';
import type { IProfileFields } from '@/shared/types';

/**
 * # ProfileRow
 * ---
 * - 간단설명: 라벨 + 값 한 줄
 * ---
 * @param label 항목 이름
 * @param value 항목 값
 */
function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="w-full flex-row items-center justify-between">
      <Typography variant="caption" className="text-text-sub">
        {label}
      </Typography>
      <Typography variant="detail">{value}</Typography>
    </View>
  );
}

/**
 * # ProfileFieldList
 * ---
 * - 간단설명: 저장된 프로필(내 정보 · 상대방 정보)을 읽기 전용으로 보여주는 카드
 * - 제약사항 및 특이사항:
 *   - 나이는 저장하지 않고 생년월일에서 계산해 표시한다
 *   - 내 정보 화면과 상대방 상세 화면이 같은 표시를 쓰므로 위젯으로 둔다
 * ---
 * @param profile 표시할 프로필
 * ---
 * @example
 * <ProfileFieldList profile={profile} />
 */
export function ProfileFieldList({ profile }: { profile: IProfileFields }) {
  return (
    <CardUI className="w-full gap-3 p-gutter">
      <View className="w-full gap-xs">
        <Typography variant="h3" className="w-full text-[18px]">
          {profile.name}
        </Typography>
        <Typography variant="caption" className="w-full text-text-sub">
          {`만 ${getAge(profile.birthDate)}세`}
        </Typography>
      </View>

      <ProfileRow label="성별" value={profile.gender} />
      <ProfileRow label="MBTI" value={profile.mbti} />
      <ProfileRow
        label="직업"
        value={
          profile.jobDetail
            ? `${profile.job}·${profile.jobDetail}`
            : profile.job
        }
      />
      <ProfileRow label="연애 스타일" value={profile.datingStyle} />
    </CardUI>
  );
}
