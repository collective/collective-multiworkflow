import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

test.describe('Visit a page', () => {
  test.beforeEach(async ({ page, request }) => {
    // Given a logged in editor
    await createContent(request, {
      contentType: 'Document',
      contentId: 'document',
      contentTitle: 'Test document',
    });
    await login(page);
  });

  test('As editor I can edit and save a page', async ({ page }) => {
    await page.goto('/document');
    await page.goto('/document/edit');
    // The edit form is server-rendered: wait for the content in it, not for
    // a request from the browser.
    await expect(page.locator('.documentFirstHeading')).toHaveText(
      'Test document',
    );
    await page.locator('#toolbar-save').click();
    await expect(page).toHaveURL(/\/document$/);
  });
});
