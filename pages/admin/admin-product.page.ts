import { Page, Locator } from '@playwright/test';

export class AdminProductPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly statusBadge: Locator;
  readonly handleValue: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.statusBadge = page.getByRole('heading', { level: 1 }).locator('..').locator('span');
    this.handleValue = page
      .getByRole('paragraph')
      .filter({ hasText: /^\/[a-z0-9-]+$/ });
  }

  async goto(productName: string) {
    await this.page.goto('/app/products');
    await this.page.getByRole('link', { name: productName, exact: true }).click();
  }

  async waitForLoaded() {
    await this.heading.waitFor();
  }
}
