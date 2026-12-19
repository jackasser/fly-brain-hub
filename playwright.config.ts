import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  testIgnore: ['three-hub.spec.ts', 'portal.spec.ts', 'heisei-home.spec.ts'],
  timeout: 30_000,
  use: { baseURL: 'http://127.0.0.1:4321' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4321',
    url: 'http://127.0.0.1:4321/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
