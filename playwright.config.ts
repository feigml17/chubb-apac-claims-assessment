import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    channel: 'chrome',
    headless: true,
    baseURL: 'http://127.0.0.1:4200'
  },
  webServer: [
    {
      command: 'java -jar target/chubb-claims-demo-0.1.0.jar',
      url: 'http://127.0.0.1:8080/api/claims',
      reuseExistingServer: !process.env.CI,
      timeout: 90000
    },
    {
      command: 'npm start -- --host 127.0.0.1',
      url: 'http://127.0.0.1:4200',
      reuseExistingServer: !process.env.CI,
      timeout: 90000
    }
  ]
});
