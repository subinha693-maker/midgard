import { defineConfig } from 'vite';

// 상대 경로 빌드: dist/ 를 어느 정적 호스팅에 올려도 열린다
export default defineConfig({
  base: './',
  build: { target: 'es2022' },
  test: { include: ['tests/**/*.test.ts'] },
} as any);
