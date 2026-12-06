import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'pnpm dlx serve out -l 3000',
    url: 'http://127.0.0.1:3000/ar/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'Mobile Safari', use: { ...devices['iPhone 15'] } },
    {
      name: 'Mobile Safari small',
      use: { ...devices['iPhone SE'], viewport: { width: 320, height: 568 } },
    },
    { name: 'Mobile Chrome', use: { ...devices['Pixel 7'] } },
    { name: 'Desktop Chrome', use: { ...devices['Desktop Chrome'] } },
  ],
});
