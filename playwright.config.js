// @ts-check
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    testMatch: '**/*.spec.js',
    fullyParallel: true,
    timeout: 60 * 1000, // software rendering is slow in CI
    expect: { timeout: 15 * 1000 },
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: 'list',
    use: {
        baseURL: 'http://localhost:3002',
        trace: 'on-first-retry',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'Mobile Chrome',
            use: { ...devices['Pixel 5'], deviceScaleFactor: 1 }, // 2.75 draws 7.5 times the pixels
            testIgnore: '**/pages.spec.js', // desktop is enough for a load check
        },
    ],
    webServer: {
        command: 'npm start',
        url: 'http://localhost:3002',
        reuseExistingServer: true,
        timeout: 120 * 1000,
    },
});
