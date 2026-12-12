import { defineConfig } from '@playwright/test';

// A production build of the storefront (real-API mode) against a tiny mock backend. The mock backend
// only accepts the key below, so the pages can only render if the server sends it, and the specs
// check the key never reaches the browser.
export const E2E_KEY = 'e2e-secret-key-do-not-leak';
const SHOP = 'http://localhost:3100';
const BACKEND_PORT = '3101';

export default defineConfig({
  testDir: 'e2e',
  testIgnore: /mock-dev/,
  fullyParallel: true,
  reporter: [['dot']],
  webServer: [
    {
      command: 'node scripts/mock-backend.mjs',
      url: `http://127.0.0.1:${BACKEND_PORT}/health/`,
      reuseExistingServer: false,
      env: { MOCK_BACKEND_PORT: BACKEND_PORT, MOCK_API_KEY: E2E_KEY },
    },
    {
      command: 'npm run build && npm start -- --port 3100',
      url: `${SHOP}/healthz`,
      reuseExistingServer: false,
      timeout: 300_000,
      env: {
        STORE_API_MODE: 'real',
        STORE_API_URL: `http://127.0.0.1:${BACKEND_PORT}`,
        STORE_API_KEY: E2E_KEY,
        NEXT_PUBLIC_SITE_URL: SHOP,
      },
    },
  ],
  use: { baseURL: SHOP },
  projects: [
    { name: 'desktop', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
    { name: 'phone-360', use: { browserName: 'chromium', viewport: { width: 360, height: 740 } } },
  ],
});
