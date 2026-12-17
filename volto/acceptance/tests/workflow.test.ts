import type { Page } from '@playwright/test';

import { createContent } from './content';
import { login } from './login';
import { expect, test } from './test';

// The example behavior of the add-on, installed by the acceptance layer, gives
// the Profile type the membership workflow beside the publication workflow.
const MEMBERSHIP = 'foundation_member_workflow';

function getApiURL() {
  const hostname = process.env.BACKEND_HOST || '127.0.0.1';
  const siteId = process.env.SITE_ID || 'plone';
  return process.env.API_PATH || `http://${hostname}:55001/${siteId}`;
}

/** Open the toolbar's "more" menu, which holds the workflow control. */
async function openMoreMenu(page: Page) {
  await page.locator('#toolbar-more').click();
  await expect(page.locator('.state-select')).toBeVisible();
}

test.describe('Workflow control', () => {
  test.beforeEach(async ({ page, request }) => {
    await createContent(request, {
      contentType: 'Profile',
      contentId: 'erica-ortegas',
      contentTitle: 'Erica Ortegas',
      // The Profile type requires an email.
      bodyModifier: (body) => ({ ...body, email: 'erica@example.org' }),
    });
    await createContent(request, {
      contentType: 'Document',
      contentId: 'document',
      contentTitle: 'Test document',
    });
    await login(page);
  });

  test('shows one selector per workflow of the chain', async ({ page }) => {
    await page.goto('/erica-ortegas');
    await openMoreMenu(page);

    const publication = page.locator('.field-wrapper-state-select');
    await expect(publication).toContainText('Private');

    const membership = page.locator(
      `.field-wrapper-state-select-${MEMBERSHIP}`,
    );
    await expect(membership).toContainText('Membership');
    await expect(membership).toContainText('Pending');
  });

  test('changes the state of an additional workflow', async ({
    page,
    request,
  }) => {
    await page.goto('/erica-ortegas');
    await openMoreMenu(page);

    const membership = page.locator(
      `.field-wrapper-state-select-${MEMBERSHIP}`,
    );
    await membership.locator('.react-select__control').click();
    await membership
      .locator('.react-select__option')
      .filter({ hasText: /^Activate$/ })
      .click();

    await expect(membership).toContainText('Active');
    // The publication workflow is left alone.
    await expect(page.locator('.field-wrapper-state-select')).toContainText(
      'Private',
    );

    // The backend recorded the transition on the membership workflow.
    const response = await request.get(
      `${getApiURL()}/erica-ortegas/@workflow`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: `Basic ${Buffer.from('admin:secret').toString('base64')}`,
        },
      },
    );
    expect(response.ok()).toBe(true);
    const payload = (await response.json()) as {
      chain: { workflow_id: string; state: { id: string } }[];
    };
    const entry = payload.chain.find((item) => item.workflow_id === MEMBERSHIP);
    expect(entry?.state.id).toBe('active');
  });

  test('leaves content without additional workflows as Volto shows it', async ({
    page,
  }) => {
    await page.goto('/document');
    await openMoreMenu(page);

    await expect(page.locator('.field-wrapper-state-select')).toContainText(
      'Private',
    );
    // The chain is fetched after core's workflow payload: let it arrive
    // before asserting that it added nothing.
    await page.waitForLoadState('networkidle');
    await expect(
      page.locator('.state-select [class*="field-wrapper-state-select-"]'),
    ).toHaveCount(0);
  });
});
