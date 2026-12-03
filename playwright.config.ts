import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './tests/e2e', use: { baseURL: 'http://127.0.0.1:4321', viewport: { width: 1440, height: 900 } }, webServer: { command: 'npm run preview', port: 4321, reuseExistingServer: true } });
