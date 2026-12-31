import { defineConfig, devices } from '@playwright/test';

// Tests run against the built site served by Wrangler, so the real headers and 404 apply.
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://127.0.0.1:8787', trace: 'retain-on-failure' },
  projects: [{ name: 'android-chrome', use: { ...devices['Pixel 7'] } }],
  webServer: {
    command: 'npm run build && npm run serve:dist',
    url: 'http://127.0.0.1:8787',
    env: { VITE_UBER_CLIENT_ID: 'test-client-id', WRANGLER_SEND_METRICS: 'false' },
    timeout: 120_000,
  },
});
