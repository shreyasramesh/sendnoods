import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:5196';
export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL,
    viewport: { width: 820, height: 905 },
    isMobile: true,
    hasTouch: true,
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5196 --strictPort',
    url: baseURL,
  },
});
