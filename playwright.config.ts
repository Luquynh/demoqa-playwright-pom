import { defineConfig, devices } from '@playwright/test';

const IS_CI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './src/tests',
  fullyParallel: false,
  forbidOnly: IS_CI,
  // Retry only on CI, to absorb flaky third-party responses from demoqa.com.
  retries: IS_CI ? 2 : 0,
  workers: IS_CI ? 1 : undefined,
  reporter: IS_CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://demoqa.com',
    // Headed locally for visibility; CI has no display, so it stays headless there.
    headless: true,
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  expect: {
    timeout: 5_000,
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 1000 },
      },
    },
  ],
});
