import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../errors/http-error';

/**
 * # HttpExceptionFilter
 * ---
 * - 간단설명: 전역 예외 필터. ZodError/HttpError/HttpException을 처리
 * - 제약사항 및 특이사항:
 *   - 요청 본문 검증 실패(ZodError)는 400으로 내린다. 이 분기가 없으면 정상적인 입력
 *     거부가 전부 500으로 보여 에러 트래킹이 오염된다
 * ---
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    if (exception instanceof ZodError) {
      const [issue] = exception.issues;
      const field = issue?.path.join('.');

      return response.status(400).json({
        success: false,
        error: field
          ? `${field}: ${issue?.message}`
          : (issue?.message ?? '요청 형식이 올바르지 않습니다'),
      });
    }

    if (exception instanceof HttpError) {
      return response.status(exception.statusCode).json({
        success: false,
        error: exception.message,
      });
    }

    if (exception instanceof HttpException) {
      return response.status(exception.getStatus()).json({
        success: false,
        error: exception.message,
      });
    }
    const msg =
      exception instanceof Error ? exception.message : '알 수 없는 오류';
    console.error('[unhandled]', exception);
    return response.status(500).json({
      success: false,
      error: msg,
    });
  }
}
