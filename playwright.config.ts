import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  // Every test opens its own page, so the tests of one file can run at the same time. The
  // tests mostly wait for the apps, not for the CPU: in CI every core gets a worker.
  fullyParallel: true,
  workers: process.env.CI ? '100%' : undefined,
  // The HTML report shows the expected and the actual screenshot of a failed comparison,
  // the CI workflow uploads it as an artifact.
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4321',
  },
  // Screenshots are committed to `e2e/screenshots`. Text is rendered slightly different on
  // every operating system, so they are taken and compared on Linux (like in CI) only.
  snapshotPathTemplate: '{testDir}/screenshots/{projectName}/{arg}{ext}',
  ignoreSnapshots: process.platform !== 'linux',
  expect: { toHaveScreenshot: { stylePath: 'e2e/screenshots.css' } },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Render text independent of the font settings of the machine, otherwise the
        // screenshots of two Linux machines differ in the smoothing of every letter.
        launchOptions: { args: ['--font-render-hinting=none', '--disable-lcd-text'] },
      },
    },
  ],
  // The tests run against the production build, the CI workflow has built it in the step
  // before. `--ignore-lock` keeps the preview server in the foreground, even when the tests
  // are started by a coding agent.
  webServer: {
    command: process.env.CI
      ? 'npm run preview -- --ignore-lock'
      : 'npm run build && npm run preview -- --ignore-lock',
    url: 'http://localhost:4321',
    reuseExistingServer: true,
  },
});
