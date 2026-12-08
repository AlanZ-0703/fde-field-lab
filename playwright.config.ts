import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  reporter: 'list',
  timeout: 30000,
  expect: { timeout: 7000 },
  use: {
    baseURL: process.env.FIELD_BASE_URL,
    viewport: { width: 1420, height: 990 },
    locale: 'zh-CN',
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
  },
  forbidOnly: true,
})
