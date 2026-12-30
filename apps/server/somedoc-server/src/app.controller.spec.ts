import { describe, it, expect, beforeEach } from 'vitest';
import { Test } from '@nestjs/testing';
import { AppController } from './app.controller';

describe('AppController', () => {
  let controller: AppController;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      controllers: [AppController],
    }).compile();

    controller = module.get(AppController);
  });

  describe('GET /', () => {
    it('헬스체크 응답을 반환한다', () => {
      const result = controller.healthCheck();
      expect(result).toEqual({
        success: true,
        message: 'Somedoc server is running',
      });
    });
  });
});
