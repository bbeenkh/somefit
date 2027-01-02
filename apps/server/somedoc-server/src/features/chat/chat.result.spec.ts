import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { ChatService } from './chat.service';
import { FALLBACK_GOOD_POINT, MAX_GOOD_POINTS } from './personas/resultPrompt';
import type { IChatMessage, IChatRoleplayContext } from '@somedoc/types';

const mockGenerateContent = vi.fn();

vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: class {
    getGenerativeModel() {
      return { generateContent: mockGenerateContent };
    }
  },
  SchemaType: {
    OBJECT: 'object',
    STRING: 'string',
    INTEGER: 'integer',
    ARRAY: 'array',
  },
}));

/** 모델이 리포트를 JSON으로 돌려주게 만든다 */
const mockReport = (goodPoints: unknown, improvement: unknown) => {
  mockGenerateContent.mockResolvedValue({
    response: { text: () => JSON.stringify({ goodPoints, improvement }) },
  });
};

/** 모델이 스키마를 무시하고 임의 문자열을 돌려주게 만든다 */
const mockRaw = (raw: string) => {
  mockGenerateContent.mockResolvedValue({ response: { text: () => raw } });
};

/** 평가에 쓰는 정상 롤플레이 설정 */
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

/** 평가할 대화 로그 */
const messages: IChatMessage[] = [
  { role: 'user', content: '조용한 카페로 골라봤어' },
  { role: 'model', content: '기억하고 있었구나' },
];

/** 직전 호출에 실린 평가 프롬프트를 꺼낸다 */
const lastPrompt = (): string =>
  mockGenerateContent.mock.calls[0]![0].contents[0].parts[0].text;

/** 직전 호출에 실린 대화 기록 블록을 꺼낸다 */
const lastLog = (): string =>
  mockGenerateContent.mock.calls[0]![0].contents[2].parts[0].text;

describe('ChatService.generateResult', () => {
  let service: ChatService;

  beforeEach(async () => {
    vi.clearAllMocks();
    vi.stubEnv('GEMINI_API_KEY', 'test-api-key');

    const module = await Test.createTestingModule({
      providers: [ChatService],
    }).compile();

    service = module.get(ChatService);
  });

  describe('AC-1 상대 이름 일치', () => {
    it('프롬프트에 상대 이름을 넣는다', async () => {
      mockReport(['"조용한 카페로 골라봤어"가 좋았어요'], '조금 아쉬워요');

      await service.generateResult(messages, context, 'good');

      expect(lastPrompt()).toContain('서연');
    });

    it('대화 기록에서 누가 한 말인지 구분해 넘긴다', async () => {
      mockReport(['좋았어요'], '아쉬워요');

      await service.generateResult(messages, context, 'good');

      const log = lastLog();
      expect(log).toContain('사용자: 조용한 카페로 골라봤어');
      expect(log).toContain('서연: 기억하고 있었구나');
    });
  });

  describe('AC-2 좋은점 보장', () => {
    it('좋은점이 비면 폴백 문구를 넣는다', async () => {
      mockReport([], '질문이 적었어요');

      const report = await service.generateResult(messages, context, 'bad');

      expect(report.goodPoints).toEqual([FALLBACK_GOOD_POINT]);
    });

    it('좋은점이 배열이 아니어도 폴백 문구를 넣는다', async () => {
      mockReport('좋았어요', '아쉬워요');

      const report = await service.generateResult(messages, context, 'good');

      expect(report.goodPoints).toEqual([FALLBACK_GOOD_POINT]);
    });

    it('JSON이 아니어도 좋은점 1개는 돌려준다', async () => {
      mockRaw('모델이 그냥 문장을 뱉었다');

      const report = await service.generateResult(messages, context, 'good');

      expect(report.goodPoints).toHaveLength(1);
      expect(report.improvement).toBe('');
    });

    it('공백뿐인 좋은점은 버린다', async () => {
      mockReport(['  ', '진짜 좋았어요'], '아쉬워요');

      const report = await service.generateResult(messages, context, 'good');

      expect(report.goodPoints).toEqual(['진짜 좋았어요']);
    });
  });

  describe('AC-3 등급별 개수', () => {
    it('최하 등급이면 좋은점을 1개로 줄인다', async () => {
      mockReport(['하나', '둘', '셋'], '아쉬워요');

      const report = await service.generateResult(messages, context, 'bad');

      expect(report.goodPoints).toEqual(['하나']);
    });

    it('최하 등급이 아니면 최대 개수까지 남긴다', async () => {
      mockReport(['하나', '둘', '셋', '넷', '다섯'], '아쉬워요');

      const report = await service.generateResult(messages, context, 'good');

      expect(report.goodPoints).toHaveLength(MAX_GOOD_POINTS);
    });

    it('최하 등급 프롬프트는 좋은점을 1개만 요구한다', async () => {
      mockReport(['하나'], '아쉬워요');

      await service.generateResult(messages, context, 'bad');

      expect(lastPrompt()).toContain('1개만');
    });
  });

  describe('AC-4 내부 키 비노출', () => {
    it('프롬프트가 등급 내부 키를 쓰지 말라고 요구한다', async () => {
      mockReport(['좋았어요'], '아쉬워요');

      await service.generateResult(messages, context, 'neutral');

      expect(lastPrompt()).toContain('쓰지 않는다');
    });
  });

  describe('AC-5 호출 실패', () => {
    it('Gemini API 에러 시 예외를 던진다', async () => {
      mockGenerateContent.mockRejectedValue(new Error('API 호출 실패'));

      await expect(
        service.generateResult(messages, context, 'good'),
      ).rejects.toThrow();
    });

    it('JSON 응답을 강제하는 설정으로 호출한다', async () => {
      mockReport(['좋았어요'], '아쉬워요');

      await service.generateResult(messages, context, 'good');

      const { generationConfig } = mockGenerateContent.mock.calls[0]![0];
      expect(generationConfig.responseMimeType).toBe('application/json');
      expect(generationConfig.responseSchema.required).toEqual([
        'goodPoints',
        'improvement',
      ]);
    });
  });
});
