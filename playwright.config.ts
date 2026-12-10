import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  // API pública y compartida: reintentos en CI para absorber caídas puntuales de red.
  retries: process.env.CI ? 2 : 0,
  workers: 4,
  timeout: 30_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://restful-booker.herokuapp.com',
    extraHTTPHeaders: { 'Content-Type': 'application/json' },
  },
});
