import { defineConfig } from '@playwright/test';
export default defineConfig({
  workers: 1,
  timeout: 60_000,
  testDir: 'tests/e2e', testMatch: ['three-hub.spec.ts', 'portal.spec.ts', 'heisei-home.spec.ts'],
  use: { baseURL: 'http://127.0.0.1:4327' },
  webServer: { command: 'node src/three-hub/preview.mjs 4327', url: 'http://127.0.0.1:4327', reuseExistingServer: false, timeout: 180_000 },
});
