import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ChatService } from './chat.service';
import { chatRequestSchema, chatResultRequestSchema } from '@somedoc/schemas';
import type { ApiResponse } from '../../common/types/api-response';
import type { IChatResponse, IChatResultResponse } from '@somedoc/types';

/**
 * # ChatController
 * ---
 * - 간단설명: 챗봇 대화 API 엔드포인트 컨트롤러
 * ---
 */
@Controller('api/chat')
export class ChatController {
  // tsx가 emitDecoratorMetadata를 지원하지 않아 토큰을 직접 지정해 주입한다
  constructor(@Inject(ChatService) private readonly chatService: ChatService) {}

  /**
   * # POST /api/chat
   * ---
   * - 간단설명: 사용자 메시지를 받아 Gemini AI 응답을 반환
   * ---
   * @param body 대화 요청 바디 (messages, persona)
   */
  @Post()
  async chat(@Body() body: unknown): Promise<ApiResponse<IChatResponse>> {
    const { messages, persona, context } = chatRequestSchema.parse(body);
    const response = await this.chatService.chat(messages, persona, context);

    return {
      success: true,
      data: response,
    };
  }

  /**
   * # POST /api/chat/result
   * ---
   * - 간단설명: 대화 전체 로그로 결과 리포트(좋은점·아쉬운점)를 생성해 반환
   * - 제약사항 및 특이사항:
   *   - 대화가 끝난 뒤 1회만 부르는 호출이다. 전체 로그를 태우므로 턴 호출보다 비싸다
   * ---
   * @param body 결과 요청 바디 (messages, context, grade)
   */
  @Post('result')
  async result(
    @Body() body: unknown,
  ): Promise<ApiResponse<IChatResultResponse>> {
    const { messages, context, grade } = chatResultRequestSchema.parse(body);
    const report = await this.chatService.generateResult(
      messages,
      context,
      grade,
    );

    return {
      success: true,
      data: report,
    };
  }
}
