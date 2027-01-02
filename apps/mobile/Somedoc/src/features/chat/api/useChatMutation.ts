import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/shared/api';
import type { IChatRequest, IChatResponse } from '@somedoc/types';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * # sendChat
 * ---
 * - 간단설명: POST /api/chat 호출하여 AI 응답과 턴 점수를 받아오는 함수
 * - 제약사항 및 특이사항:
 *   - 서버 주소는 env의 API_URL을 쓰는 apiClient가 붙인다
 *   - 메시지만 꺼내지 않고 응답 전체를 돌려준다. 점수가 같이 실려 오기 때문이다
 * ---
 * @param request 대화 요청 (messages, persona, context)
 */
async function sendChat(request: IChatRequest): Promise<IChatResponse> {
  const res = await apiClient('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  const json = (await res.json()) as ApiResponse<IChatResponse>;

  if (!json.success || !json.data) {
    throw new Error(json.error ?? '챗봇 응답 실패');
  }

  return json.data;
}

/**
 * # useChatMutation
 * ---
 * - 간단설명: 챗봇 대화 전송용 React Query mutation 훅
 * ---
 * @example
 * const { mutateAsync, isPending } = useChatMutation();
 * const { message, score } = await mutateAsync({ messages, context });
 */
export function useChatMutation() {
  return useMutation({
    mutationFn: sendChat,
  });
}
