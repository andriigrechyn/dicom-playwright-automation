import { defineConfig } from '@playwright/test';
import process from 'process';

export default defineConfig({
  testDir: './tests',

  timeout: 30_000,

  expect: {
    timeout: 5_000,
  },

  fullyParallel: false,

  retries: 0,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],

  use: {
    baseURL: process.env.ORTHANC_URL || 'http://localhost:8042',
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
  },
});
