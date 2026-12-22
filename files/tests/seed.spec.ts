import { expect, test } from '../fixtures';

// Environment setup used by the Playwright planner, generator and healer agents.
test('seed', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
});
