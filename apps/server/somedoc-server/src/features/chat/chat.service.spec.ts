import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { ChatService } from './chat.service';
import type { IChatMessage, IChatRoleplayContext } from '@somedoc/types';

const mockGenerateContent = vi.fn();

vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: class {
    getGenerativeModel() {
      return { generateContent: mockGenerateContent };
    }
  },
}));

describe('ChatService', () => {
  let service: ChatService;

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.stubEnv('GEMINI_API_KEY', 'test-api-key');

    const module = await Test.createTestingModule({
      providers: [ChatService],
    }).compile();

    service = module.get(ChatService);
  });

  describe('chat', () => {
    it('사용자 메시지에 대해 AI 응답을 반환한다', async () => {
      const messages: IChatMessage[] = [
        { role: 'user', content: '안녕하세요' },
      ];

      mockGenerateContent.mockResolvedValue({
        response: { text: () => '안녕하세요! 무엇을 도와드릴까요?' },
      });

      const result = await service.chat(messages, 'default');

      expect(result).toEqual({
        role: 'model',
        content: '안녕하세요! 무엇을 도와드릴까요?',
      });
    });

    it('멀티턴 대화 히스토리를 전달한다', async () => {
      const messages: IChatMessage[] = [
        { role: 'user', content: '안녕' },
        { role: 'model', content: '안녕하세요!' },
        { role: 'user', content: '이름이 뭐야?' },
      ];

      mockGenerateContent.mockResolvedValue({
        response: { text: () => '저는 AI 어시스턴트입니다.' },
      });

      const result = await service.chat(messages, 'default');

      expect(result).toEqual({
        role: 'model',
        content: '저는 AI 어시스턴트입니다.',
      });
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    });

    it('존재하지 않는 페르소나는 default로 폴백한다', async () => {
      const messages: IChatMessage[] = [{ role: 'user', content: '테스트' }];

      mockGenerateContent.mockResolvedValue({
        response: { text: () => '응답' },
      });

      const result = await service.chat(messages, 'nonexistent');

      expect(result.role).toBe('model');
    });

    it('롤플레이 설정이 있으면 상대·상황을 프롬프트에 담는다', async () => {
      const messages: IChatMessage[] = [{ role: 'user', content: '안녕' }];
      const context: IChatRoleplayContext = {
        partner: {
          name: '서연',
          gender: '여성',
          age: 28,
          mbti: 'ENFP',
          job: '전문직',
          datingStyle: '맞춤형',
        },
        relationship: '썸 2주차',
        place: '카페',
      };

      mockGenerateContent.mockResolvedValue({
        response: { text: () => '오늘 카페 좋다' },
      });

      await service.chat(messages, 'default', context);

      const systemPrompt =
        mockGenerateContent.mock.calls[0]![0].contents[0].parts[0].text;
      expect(systemPrompt).toContain('서연');
      expect(systemPrompt).toContain('썸 2주차');
      expect(systemPrompt).toContain('카페');
    });

    it('서버 프롬프트에 상세 직군이 포함된다', async () => {
      const messages: IChatMessage[] = [{ role: 'user', content: '안녕' }];
      const context: IChatRoleplayContext = {
        partner: {
          name: '서연',
          gender: '여성',
          age: 28,
          mbti: 'ENFP',
          job: '직장인',
          jobDetail: 'IT·개발',
          datingStyle: '맞춤형',
        },
        relationship: '썸 2주차',
        place: '카페',
      };

      mockGenerateContent.mockResolvedValue({
        response: { text: () => '오늘도 배포 하나 쳤어' },
      });

      await service.chat(messages, 'default', context);

      const systemPrompt =
        mockGenerateContent.mock.calls[0]![0].contents[0].parts[0].text;
      expect(systemPrompt).toContain('IT·개발');
    });

    it('GEMINI_API_KEY가 없으면 예외를 던진다', async () => {
      vi.stubEnv('GEMINI_API_KEY', '');

      await expect(
        service.chat([{ role: 'user', content: '안녕' }], 'default'),
      ).rejects.toThrow('GEMINI_API_KEY');
    });

    it('Gemini API 에러 시 예외를 던진다', async () => {
      const messages: IChatMessage[] = [{ role: 'user', content: '안녕' }];

      mockGenerateContent.mockRejectedValue(new Error('API 호출 실패'));

      await expect(service.chat(messages, 'default')).rejects.toThrow();
    });
  });
});
