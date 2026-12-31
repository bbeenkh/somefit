import { defineNodeConfig } from '@somedoc/testing-config';

export default defineNodeConfig({
  test: {
    // 패키지 진입점이 루트의 index.ts라 테스트도 루트에 둔다 (프리셋 기본값은 src/** 만 본다)
    include: ['*.test.ts', 'src/**/*.test.ts'],
    passWithNoTests: true,
  },
});
