import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import type { ArgumentsHost } from '@nestjs/common';
import { z } from 'zod';
import { HttpExceptionFilter } from './http-exception.filter';
import { HttpError } from '../errors/http-error';

describe('HttpExceptionFilter', () => {
  const json = vi.fn();
  const status = vi.fn(() => ({ json }));
  const host = {
    switchToHttp: () => ({ getResponse: () => ({ status }) }),
  } as unknown as ArgumentsHost;

  const filter = new HttpExceptionFilter();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('AC-5 거부 응답 형식', () => {
    it('검증 실패 요청은 400으로 응답한다', () => {
      const parsed = z.object({ content: z.string().max(1) }).safeParse({
        content: '너무 길다',
      });

      filter.catch(parsed.error, host);

      expect(status).toHaveBeenCalledWith(400);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false }),
      );
    });

    it('검증 실패를 500으로 응답하지 않는다', () => {
      const parsed = z.object({ content: z.string().max(1) }).safeParse({
        content: '너무 길다',
      });

      filter.catch(parsed.error, host);

      expect(status).not.toHaveBeenCalledWith(500);
    });
  });

  describe('기존 분기 유지', () => {
    it('HttpError는 지정한 상태코드로 응답한다', () => {
      filter.catch(new HttpError(502, 'Gemini 실패'), host);

      expect(status).toHaveBeenCalledWith(502);
      expect(json).toHaveBeenCalledWith({
        success: false,
        error: 'Gemini 실패',
      });
    });

    it('HttpException은 해당 상태코드로 응답한다', () => {
      filter.catch(new BadRequestException('잘못된 요청'), host);

      expect(status).toHaveBeenCalledWith(400);
    });

    it('알 수 없는 예외는 500으로 응답한다', () => {
      filter.catch(new Error('터졌다'), host);

      expect(status).toHaveBeenCalledWith(500);
    });
  });
});
