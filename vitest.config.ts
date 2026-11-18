import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';
export default defineConfig({
  resolve: { alias: { '@': resolve('src'), 'server-only': resolve('tests/server-only.ts') } },
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    environment: 'node',
    testTimeout: 30000,
    coverage: {
      provider: 'v8',
      include: [
        'src/domain/**',
        'src/server/repositories/demo-workspace.ts',
        'src/features/billing/**',
      ],
      reporter: ['text', 'html'],
      thresholds: { lines: 65, functions: 70, branches: 55 },
    },
  },
});
