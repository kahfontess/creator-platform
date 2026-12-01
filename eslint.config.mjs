import next from 'eslint-config-next/core-web-vitals';
import ts from 'eslint-config-next/typescript';
const config = [
  ...next,
  ...ts,
  {
    ignores: [
      '.next/**',
      '.next-e2e/**',
      'node_modules/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      '.demo/**',
      '.tooling/**',
      'dist/**',
    ],
  },
];
export default config;
