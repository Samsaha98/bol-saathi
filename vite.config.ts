import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: { rollupOptions: { input: ['index.html', '404.html'] } },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
