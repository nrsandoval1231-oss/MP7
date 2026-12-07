import { defineConfig } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { resolveQualityEnvironment } from './environment.mjs';

const { privateEvidence, baseURL, useExternalBase, privateMode } = resolveQualityEnvironment(
  process.env,
  fileURLToPath(new URL('../', import.meta.url))
);
const useExternalEvidence = privateMode;

export default defineConfig({
  testDir: './specs',
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 2,
  reporter: privateEvidence
    ? [['list'], ['html', { outputFolder: resolve(privateEvidence, 'report'), open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  outputDir: privateMode ? resolve(privateEvidence, 'results') : 'test-results',
  use: {
    baseURL,
    trace: useExternalEvidence ? 'off' : 'retain-on-failure',
    screenshot: useExternalEvidence ? 'off' : 'only-on-failure'
  },
  projects: [
    { name: 'mobile-320', use: { browserName: 'chromium', viewport: { width: 320, height: 720 }, isMobile: true, hasTouch: true } },
    { name: 'mobile-375', use: { browserName: 'chromium', viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true } },
    { name: 'tablet-768', use: { browserName: 'chromium', viewport: { width: 768, height: 900 } } },
    { name: 'desktop-982', use: { browserName: 'chromium', viewport: { width: 982, height: 880 } } },
    { name: 'desktop-1440', use: { browserName: 'chromium', viewport: { width: 1440, height: 900 } } }
  ],
  webServer: useExternalBase ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4321',
    cwd: fileURLToPath(new URL('../', import.meta.url)),
    url: baseURL,
    reuseExistingServer: false,
    timeout: 30000
  }
});
