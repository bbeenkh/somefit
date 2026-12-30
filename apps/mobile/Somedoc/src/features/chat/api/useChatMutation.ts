import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/shared/api';
import type { IChatMessage, IChatRequest, IChatResponse } from '@somedoc/types';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * # sendChat
 * ---
 * - 간단설명: POST /api/chat 호출하여 AI 응답을 받아오는 함수
 * - 제약사항 및 특이사항:
 *   - 서버 주소는 env의 API_URL을 쓰는 apiClient가 붙인다
 * ---
 * @param request 대화 요청 (messages, persona, context)
 */
async function sendChat(request: IChatRequest): Promise<IChatMessage> {
  const res = await apiClient('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  const json = (await res.json()) as ApiResponse<IChatResponse>;

  if (!json.success || !json.data) {
    throw new Error(json.error ?? '챗봇 응답 실패');
  }

  return json.data.message;
}

/**
 * # useChatMutation
 * ---
 * - 간단설명: 챗봇 대화 전송용 React Query mutation 훅
 * ---
 * @example
 * const { mutateAsync, isPending } = useChatMutation();
 * const reply = await mutateAsync({ messages, context });
 */
export function useChatMutation() {
  return useMutation({
    mutationFn: sendChat,
  });
}
