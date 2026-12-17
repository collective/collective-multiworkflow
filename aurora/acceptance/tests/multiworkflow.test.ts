import type { APIRequestContext, Page } from '@playwright/test';

import { expectNoAccessibilityViolations } from './accessibility';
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

/** The state of each workflow of a content item, from its `@workflow`. */
async function statesOf(request: APIRequestContext, path: string) {
  const response = await request.get(`${getApiURL()}/${path}/@workflow`, {
    headers: {
      Accept: 'application/json',
      Authorization: `Basic ${Buffer.from('admin:secret').toString('base64')}`,
    },
  });
  expect(response.ok()).toBe(true);
  const payload = (await response.json()) as {
    chain: { workflow_id: string; state: { id: string } }[];
  };
  return Object.fromEntries(
    payload.chain.map((entry) => [entry.workflow_id, entry.state.id]),
  );
}

/** The toolbar's menu of the additional workflows, open. */
async function openWorkflowMenu(page: Page) {
  await page.getByRole('button', { name: 'Additional workflows' }).click();
  return page.getByRole('menu', { name: 'Additional workflows' });
}

/**
 * Wait for the menu to show a workflow in a state, reopening it as needed.
 *
 * After a transition the toolbar reloads the chain and renders again: a click
 * landing before that render opens a menu the render then closes, so a single
 * click is not enough on a slow machine.
 */
async function expectWorkflowState(page: Page, name: string) {
  const menu = page.getByRole('menu', { name: 'Additional workflows' });
  await expect(async () => {
    if (!(await menu.isVisible())) {
      await page.getByRole('button', { name: 'Additional workflows' }).click();
    }
    await expect(page.getByRole('menuitem', { name })).toBeVisible({
      timeout: 1_000,
    });
  }).toPass();
}

test.describe('Additional workflows', () => {
  test.beforeEach(async ({ page, request }) => {
    await createContent(request, {
      contentType: 'Profile',
      contentId: 'erica-ortegas',
      contentTitle: 'Erica Ortegas',
      path: '',
      // The Profile type requires an email.
      bodyModifier: (body) => ({ ...body, email: 'erica@example.org' }),
    });
    await createContent(request, {
      contentType: 'Document',
      contentId: 'document',
      contentTitle: 'Test document',
      path: '',
    });
    await login(page);
  });

  test('the toolbar shows the state of the membership workflow', async ({
    page,
  }) => {
    await page.goto('/erica-ortegas');
    const menu = await openWorkflowMenu(page);

    await expect(menu).toContainText('Membership');
    await expect(
      page.getByRole('menuitem', { name: 'Membership Pending' }),
    ).toBeVisible();
    await expectNoAccessibilityViolations(page, {
      include: ['#toolbar'],
      // The menu takes the styles of Plone Aurora's More menu, whose label
      // and value fail the contrast check in Aurora 1.0.0-alpha.38 too.
      disabledRules: ['color-contrast'],
    });
  });

  test('a transition changes the additional workflow alone', async ({
    page,
    request,
  }) => {
    await page.goto('/erica-ortegas');
    await openWorkflowMenu(page);
    await page.getByRole('menuitem', { name: 'Membership Pending' }).click();
    await page.getByRole('menuitem', { name: 'Activate' }).click();

    // The menu reloads the chain after the transition.
    await expectWorkflowState(page, 'Membership Active');
    expect(await statesOf(request, 'erica-ortegas')).toEqual({
      simple_publication_workflow: 'private',
      [MEMBERSHIP]: 'active',
    });
  });

  test('content without additional workflows has no such menu', async ({
    page,
  }) => {
    await page.goto('/document');
    await expect(page.getByRole('button', { name: 'More' })).toBeVisible();
    // The chain loads after the page: let it arrive before asserting that
    // it added nothing.
    await page.waitForLoadState('networkidle');
    await expect(
      page.getByRole('button', { name: 'Additional workflows' }),
    ).toHaveCount(0);
  });

  test('the history names the workflow of each entry', async ({ page }) => {
    await page.goto('/erica-ortegas');
    await openWorkflowMenu(page);
    await page.getByRole('menuitem', { name: 'Membership Pending' }).click();
    await page.getByRole('menuitem', { name: 'Activate' }).click();
    await expectWorkflowState(page, 'Membership Active');

    await page.goto('/@@history/erica-ortegas');
    await expect(
      page.getByRole('heading', { name: 'History of Erica Ortegas' }),
    ).toBeVisible();
    await expect(
      page.getByRole('columnheader', { name: 'Workflow' }),
    ).toBeVisible();
    const activate = page.getByRole('row').filter({ hasText: 'Activate' });
    await expect(activate).toContainText('(Pending → Active)');
    await expect(activate).toContainText('Membership');
    await expect(page.getByText(/undefined/)).toHaveCount(0);
  });
});
