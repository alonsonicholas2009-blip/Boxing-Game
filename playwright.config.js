// Playwright setup. Run: npm test  (see tests/README.md)
const { defineConfig } = require('@playwright/test');

const PORT = 4173;

module.exports = defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: 'chromium',
    // Keeps Chromium's own log lines (thousands of canvas notices) out of failure reports.
    launchOptions: { args: ['--disable-logging', '--log-level=3'] },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    // The player's real screen: a phone held sideways.
    { name: 'phone', use: { viewport: { width: 525, height: 295 }, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 720 } } },
  ],
  webServer: {
    command: `node tests/serve.js ${PORT}`,
    url: `http://localhost:${PORT}/index.html`,
    reuseExistingServer: true,
  },
});
