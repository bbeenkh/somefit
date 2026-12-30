import { defineNodeConfig } from '@somedoc/testing-config';

export default defineNodeConfig({
  test: {
    include: ['**/*.test.ts', '**/*.spec.ts'],
    exclude: ['**/node_modules/**'],
    passWithNoTests: true,
  },
});
