import React from 'react';
import { View } from 'react-native';
import { Skeleton } from '@/shared/ui';

/**
 * # ChatBubbleSkeleton
 * ---
 * - 간단설명: 상대 답장을 기다리는 동안 대화 목록 끝에 두는 로딩 말풍선
 * - 제약사항 및 특이사항:
 *   - ChatBubble의 상대 말풍선과 같은 껍데기(좌측 정렬, 최대 너비 266px)를 쓴다
 *   - 점 블록은 접근성에서 숨겨지므로 testID('chat-loading')로 찾는다
 * ---
 * @example
 * {isPending ? <ChatBubbleSkeleton /> : null}
 */
export function ChatBubbleSkeleton() {
  return (
    <View
      testID="chat-loading"
      className="w-full flex-row items-start justify-start"
    >
      <View className="max-w-[266px] flex-row items-center gap-1.5 rounded-lg bg-background px-3.5 py-3">
        <Skeleton shape="circle" width={6} tone="soft" />
        <Skeleton shape="circle" width={6} tone="soft" />
        <Skeleton shape="circle" width={6} tone="soft" />
      </View>
    </View>
  );
}
