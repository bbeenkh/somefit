import { Injectable } from '@nestjs/common';
import {
  GoogleGenerativeAI,
  SchemaType,
  type ObjectSchema,
} from '@google/generative-ai';
import { CHAT_TURN_SCORE_LIMIT } from '@somedoc/schemas';
import type {
  IChatMessage,
  IChatResponse,
  IChatRoleplayContext,
} from '@somedoc/types';
import { HttpError } from '../../common/errors/http-error';
import { PERSONAS, buildRoleplayPrompt } from './personas';

/**
 * # TURN_RESPONSE_SCHEMA
 * ---
 * - 간단설명: 턴 1건의 응답(대사 + 점수)을 JSON으로 강제하는 스키마
 * - 제약사항 및 특이사항:
 *   - score를 따로 묻는 호출을 만들지 않으려고 대사와 같이 받는다. 호출을 나누면
 *     턴마다 토큰이 두 배로 든다
 */
const TURN_RESPONSE_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    reply: { type: SchemaType.STRING, description: '말풍선에 쓸 대사' },
    score: { type: SchemaType.INTEGER, description: '호감도 증감분' },
  },
  required: ['reply', 'score'],
} satisfies ObjectSchema;

/**
 * # clampTurnScore
 * ---
 * - 간단설명: 모델이 매긴 턴 점수를 유효 범위로 자른다
 * - 제약사항 및 특이사항:
 *   - 모델 출력은 신뢰 경계 밖이다. 폭은 모델 재량이지만 1000 같은 값이 누적 점수를
 *     한 턴에 날리지 못하게 반드시 자른다
 *   - 소수를 주면 버리지 않고 반올림한다. 2.5를 0으로 만들면 의도가 통째로 사라진다
 *   - 숫자가 아니면 0으로 둔다 (FB-41: 파싱 실패 시 0으로 처리해도 안전)
 * ---
 * @param value 모델이 돌려준 점수 후보
 * ---
 * @example
 * clampTurnScore(1000) // 10
 */
function clampTurnScore(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;

  const rounded = Math.round(value);

  return Math.min(
    CHAT_TURN_SCORE_LIMIT,
    Math.max(-CHAT_TURN_SCORE_LIMIT, rounded),
  );
}

/**
 * # parseTurnResponse
 * ---
 * - 간단설명: 모델이 돌려준 JSON 문자열에서 대사와 점수를 꺼낸다
 * - 제약사항 및 특이사항:
 *   - JSON이 아니거나 reply가 비면 원문을 그대로 대사로 쓰고 점수는 0으로 둔다.
 *     점수 하나 때문에 대화 자체가 끊기면 안 된다
 * ---
 * @param raw 모델 응답 원문
 */
function parseTurnResponse(raw: string): { reply: string; score: number } {
  try {
    const parsed: unknown = JSON.parse(raw);

    if (parsed === null || typeof parsed !== 'object') {
      return { reply: raw, score: 0 };
    }

    const { reply, score } = parsed as { reply?: unknown; score?: unknown };

    if (typeof reply !== 'string' || reply.trim() === '') {
      return { reply: raw, score: clampTurnScore(score) };
    }

    return { reply, score: clampTurnScore(score) };
  } catch {
    return { reply: raw, score: 0 };
  }
}

/**
 * # ChatService
 * ---
 * - 간단설명: Gemini API를 이용한 챗봇 대화 처리 서비스
 * - 제약사항 및 특이사항:
 *   - GEMINI_API_KEY는 첫 호출 시점에 읽는다 (키 없이도 모듈 로딩·테스트는 가능)
 *   - 모델은 GEMINI_MODEL로 바꿀 수 있다. 기본값은 flash-lite 별칭 — 특정 버전을
 *     핀으로 박으면 그 모델이 503(과부하)일 때 대화가 통째로 멈춘다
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
   *   - 대사와 함께 이번 턴의 호감도 증감분을 받는다. 누적은 클라이언트가 한다
   * ---
   * @param messages 대화 히스토리
   * @param persona 페르소나 키
   * @param context 롤플레이 설정 (연애 시뮬레이션 대화)
   */
  async chat(
    messages: IChatMessage[],
    persona: string,
    context?: IChatRoleplayContext,
  ): Promise<IChatResponse> {
    const systemPrompt = context
      ? buildRoleplayPrompt(context)
      : (PERSONAS[persona] ?? PERSONAS['default']!);
    const model = this.client.getGenerativeModel({
      model: process.env.GEMINI_MODEL ?? 'gemini-flash-lite-latest',
    });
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
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: TURN_RESPONSE_SCHEMA,
        },
      });

      const { reply, score } = parseTurnResponse(result.response.text());

      return {
        message: { role: 'model', content: reply },
        score,
      };
    } catch (error) {
      throw new HttpError(
        502,
        `Gemini API 호출 실패: ${error instanceof Error ? error.message : '알 수 없는 오류'}`,
      );
    }
  }
}
