import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { CHAT_TURN_SCORE_LIMIT } from '@somedoc/schemas';
import { ChatService } from './chat.service';
import type { IChatMessage, IChatRoleplayContext } from '@somedoc/types';

const mockGenerateContent = vi.fn();

vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: class {
    getGenerativeModel() {
      return { generateContent: mockGenerateContent };
    }
  },
  SchemaType: { OBJECT: 'object', STRING: 'string', INTEGER: 'integer' },
}));

/** 모델이 JSON으로 대사와 점수를 돌려주게 만든다 */
const mockTurn = (reply: string, score: number) => {
  mockGenerateContent.mockResolvedValue({
    response: { text: () => JSON.stringify({ reply, score }) },
  });
};

/** 모델이 스키마를 무시하고 임의 문자열을 돌려주게 만든다 */
const mockRaw = (raw: string) => {
  mockGenerateContent.mockResolvedValue({ response: { text: () => raw } });
};

/** 프롬프트에 쓰이는 정상 롤플레이 설정 */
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

/** 직전 호출에 실린 시스템 프롬프트를 꺼낸다 */
const lastSystemPrompt = (): string =>
  mockGenerateContent.mock.calls[0]![0].contents[0].parts[0].text;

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
    it('사용자 메시지에 대해 AI 응답과 점수를 반환한다', async () => {
      const messages: IChatMessage[] = [
        { role: 'user', content: '안녕하세요' },
      ];

      mockTurn('안녕하세요! 무엇을 도와드릴까요?', 2);

      const result = await service.chat(messages, 'default');

      expect(result).toEqual({
        message: { role: 'model', content: '안녕하세요! 무엇을 도와드릴까요?' },
        score: 2,
      });
    });

    it('멀티턴 대화 히스토리를 전달한다', async () => {
      const messages: IChatMessage[] = [
        { role: 'user', content: '안녕' },
        { role: 'model', content: '안녕하세요!' },
        { role: 'user', content: '이름이 뭐야?' },
      ];

      mockTurn('저는 AI 어시스턴트입니다.', 0);

      const result = await service.chat(messages, 'default');

      expect(result.message.content).toBe('저는 AI 어시스턴트입니다.');
      expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    });

    it('존재하지 않는 페르소나는 default로 폴백한다', async () => {
      const messages: IChatMessage[] = [{ role: 'user', content: '테스트' }];

      mockTurn('응답', 0);

      const result = await service.chat(messages, 'nonexistent');

      expect(result.message.role).toBe('model');
    });

    it('롤플레이 설정이 있으면 상대·상황을 프롬프트에 담는다', async () => {
      mockTurn('오늘 카페 좋다', 1);

      await service.chat(
        [{ role: 'user', content: '안녕' }],
        'default',
        context,
      );

      const systemPrompt = lastSystemPrompt();
      expect(systemPrompt).toContain('서연');
      expect(systemPrompt).toContain('썸 2주차');
      expect(systemPrompt).toContain('카페');
    });

    it('서버 프롬프트에 상세 직군이 포함된다', async () => {
      mockTurn('오늘도 배포 하나 쳤어', 0);

      await service.chat([{ role: 'user', content: '안녕' }], 'default', {
        ...context,
        partner: { ...context.partner, job: '직장인', jobDetail: 'IT·개발' },
      });

      expect(lastSystemPrompt()).toContain('IT·개발');
    });

    it('GEMINI_API_KEY가 없으면 예외를 던진다', async () => {
      vi.stubEnv('GEMINI_API_KEY', '');

      await expect(
        service.chat([{ role: 'user', content: '안녕' }], 'default'),
      ).rejects.toThrow('GEMINI_API_KEY');
    });

    it('Gemini API 에러 시 예외를 던진다', async () => {
      mockGenerateContent.mockRejectedValue(new Error('API 호출 실패'));

      await expect(
        service.chat([{ role: 'user', content: '안녕' }], 'default'),
      ).rejects.toThrow();
    });
  });

  describe('턴 점수', () => {
    it('점수 규칙을 프롬프트에 담는다', async () => {
      mockTurn('응', 0);

      await service.chat(
        [{ role: 'user', content: '안녕' }],
        'default',
        context,
      );

      expect(lastSystemPrompt()).toContain('score');
    });

    it('JSON 응답을 강제하는 설정으로 호출한다', async () => {
      mockTurn('응', 0);

      await service.chat([{ role: 'user', content: '안녕' }], 'default');

      const { generationConfig } = mockGenerateContent.mock.calls[0]![0];
      expect(generationConfig.responseMimeType).toBe('application/json');
      expect(generationConfig.responseSchema.required).toEqual([
        'reply',
        'score',
      ]);
    });

    it('JSON이 아니면 원문을 대사로 쓰고 점수는 0으로 둔다', async () => {
      mockRaw('오늘 날씨 좋다');

      const result = await service.chat(
        [{ role: 'user', content: '안녕' }],
        'default',
      );

      expect(result.message.content).toBe('오늘 날씨 좋다');
      expect(result.score).toBe(0);
    });

    it('score가 빠져 있으면 0으로 둔다', async () => {
      mockRaw(JSON.stringify({ reply: '응 그래' }));

      const result = await service.chat(
        [{ role: 'user', content: '안녕' }],
        'default',
      );

      expect(result.message.content).toBe('응 그래');
      expect(result.score).toBe(0);
    });

    it('상한을 넘는 점수는 잘라낸다', async () => {
      mockTurn('좋아!', 1000);

      const result = await service.chat(
        [{ role: 'user', content: '안녕' }],
        'default',
      );

      expect(result.score).toBe(CHAT_TURN_SCORE_LIMIT);
    });

    it('하한을 넘는 음수 점수도 잘라낸다', async () => {
      mockTurn('...', -1000);

      const result = await service.chat(
        [{ role: 'user', content: '안녕' }],
        'default',
      );

      expect(result.score).toBe(-CHAT_TURN_SCORE_LIMIT);
    });

    it('소수 점수는 버리지 않고 반올림한다', async () => {
      mockTurn('음', 2.6);

      const result = await service.chat(
        [{ role: 'user', content: '안녕' }],
        'default',
      );

      expect(result.score).toBe(3);
    });

    it('숫자가 아닌 점수는 0으로 둔다', async () => {
      mockRaw(JSON.stringify({ reply: '그렇구나', score: '아주 좋음' }));

      const result = await service.chat(
        [{ role: 'user', content: '안녕' }],
        'default',
      );

      expect(result.score).toBe(0);
    });
  });
});
