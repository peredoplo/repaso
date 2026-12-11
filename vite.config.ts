import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5180 },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    // Las copias de otras sesiones de Claude (.claude/worktrees) tienen sus propios tests.
    exclude: [...configDefaults.exclude, '.claude/**'],
  },
});
