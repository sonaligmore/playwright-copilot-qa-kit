import { test as base, expect } from '@playwright/test';

/**
 * Register page objects here so specs receive them as fixtures:
 *   type PageFixtures = { loginPage: LoginPage };
 *   export const test = base.extend<PageFixtures>({
 *     loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
 *   });
 */
type PageFixtures = object;

export const test = base.extend<PageFixtures>({});

export { expect };
