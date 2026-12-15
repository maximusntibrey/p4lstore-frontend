import { defineConfig } from '@playwright/test';

// Mock mode (MSW inside the Next.js server, no backend, no mock backend process): `next dev`.
export default defineConfig({
  testDir: 'e2e',
  testMatch: /mock-(dev|shell)\.spec\.ts/,
  reporter: [['dot']],
  webServer: {
    command: 'npm run dev -- --port 3102',
    url: 'http://localhost:3102/healthz',
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      STORE_API_MODE: 'mock',
      STORE_API_KEY: '',
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3102',
    },
  },
  use: { baseURL: 'http://localhost:3102' },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
    {
      name: 'tablet-768',
      use: { browserName: 'chromium', viewport: { width: 768, height: 1024 } },
    },
    { name: 'phone-360', use: { browserName: 'chromium', viewport: { width: 360, height: 740 } } },
  ],
});
