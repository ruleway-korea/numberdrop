import { defineConfig } from 'vitest/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['**/*.{test,spec}.?(c|m)[jt]s?(x)'],
    server: {
      deps: {
        inline: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
      'react-native': path.resolve(rootDir, './test/react-native.ts'),
      '@testing-library/react-native': path.resolve(rootDir, './test/react-native-testing-library.ts'),
    },
  },
});
