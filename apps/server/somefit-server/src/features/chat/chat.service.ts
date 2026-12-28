import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { IChatMessage, IChatRoleplayContext } from '@somefit/types';
import { HttpError } from '../../common/errors/http-error';
import { PERSONAS, buildRoleplayPrompt } from './personas';

/**
 * # ChatService
 * ---
 * - 간단설명: Gemini API를 이용한 챗봇 대화 처리 서비스
 * - 제약사항 및 특이사항:
 *   - GEMINI_API_KEY는 첫 호출 시점에 읽는다 (키 없이도 모듈 로딩·테스트는 가능)
 * ---
 * @example
 * const response = await chatService.chat(messages, 'default')
 */
@Injectable()
export class ChatService {
  private genAI: GoogleGenerativeAI | null = null;

  /**
   * # client
   * ---
   * - 간단설명: Gemini 클라이언트를 지연 생성해 돌려준다
   * - 제약사항: GEMINI_API_KEY가 없으면 500 에러를 던진다
   */
  private get client(): GoogleGenerativeAI {
    if (this.genAI) return this.genAI;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new HttpError(500, 'GEMINI_API_KEY 환경변수가 설정되지 않았습니다');
    }
    this.genAI = new GoogleGenerativeAI(apiKey);

    return this.genAI;
  }

  /**
   * # chat
   * ---
   * - 간단설명: 대화 히스토리와 페르소나(또는 롤플레이 설정)를 기반으로 Gemini API에 응답을 요청
   * - 제약사항 및 특이사항:
   *   - context가 있으면 persona 키를 무시하고 롤플레이 프롬프트를 쓴다
   * ---
   * @param messages 대화 히스토리
   * @param persona 페르소나 키
   * @param context 롤플레이 설정 (연애 시뮬레이션 대화)
   */
  async chat(
    messages: IChatMessage[],
    persona: string,
    context?: IChatRoleplayContext,
  ): Promise<IChatMessage> {
    const systemPrompt = context
      ? buildRoleplayPrompt(context)
      : (PERSONAS[persona] ?? PERSONAS['default']!);
    const model = this.client.getGenerativeModel({ model: 'gemini-3.6-flash' });
    const history = messages.slice(0, -1).map(msg => ({
      role: msg.role,
      parts: [{ text: msg.content }],
    }));

    const lastMessage = messages[messages.length - 1]!.content;

    try {
      const result = await model.generateContent({
        contents: [
          { role: 'user', parts: [{ text: systemPrompt }] },
          { role: 'model', parts: [{ text: '네, 알겠습니다.' }] },
          ...history,
          { role: 'user', parts: [{ text: lastMessage }] },
        ],
      });

      return {
        role: 'model',
        content: result.response.text(),
      };
    } catch (error) {
      throw new HttpError(
        502,
        `Gemini API 호출 실패: ${error instanceof Error ? error.message : '알 수 없는 오류'}`,
      );
    }
  }
}
