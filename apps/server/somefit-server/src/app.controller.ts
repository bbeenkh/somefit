import { Controller, Get } from '@nestjs/common';

/**
 * # AppController
 * ---
 * - 간단설명: 헬스체크용 컨트롤러
 * ---
 */
@Controller()
export class AppController {
  /**
   * # GET /
   * ---
   * - 간단설명: 서버 헬스체크
   * ---
   */
  @Get()
  healthCheck() {
    return { success: true, message: 'Somefit server is running' };
  }
}
