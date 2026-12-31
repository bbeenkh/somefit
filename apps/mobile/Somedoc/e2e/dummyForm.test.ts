import { by, device, element, expect } from 'detox';

import { step } from './support/step';

describe('DummyForm E2E', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('폼 입력 후 제출 완료 메시지가 표시된다', async () => {
    await step('진입', async () => {
      await expect(element(by.text('테스트 환경 검증'))).toBeVisible();
    });

    await step('이름 입력', async () => {
      await element(by.id('input-name')).tap();
      await element(by.id('input-name')).typeText('abc');
    });

    await step('이메일 입력', async () => {
      await element(by.id('input-email')).tap();
      await element(by.id('input-email')).typeText('test@test.com');
    });

    await step('제출', async () => {
      await element(by.id('btn-submit')).tap();
      await expect(element(by.text('제출 완료'))).toBeVisible();
    });
  });
});
