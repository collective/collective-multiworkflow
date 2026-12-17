import { describe, expect, it, vi } from 'vitest';
import install from '../index';
import { CMSUI_HISTORY_ROUTE } from './routes';

vi.mock('../components/MultiworkflowToolbar/MultiworkflowToolbar', () => ({
  MultiworkflowToolbar: () => null,
}));

function fakeConfig() {
  return {
    registerRoute: vi.fn(),
    overrideRoute: vi.fn(),
    registerSlotComponent: vi.fn(),
  };
}

describe('install', () => {
  it('registers the resource route of the toolbar menu', () => {
    const config = fakeConfig();
    install(config as never);
    expect(config.registerRoute).toHaveBeenCalledWith({
      type: 'prefix',
      path: '@multiworkflow',
      children: [
        {
          type: 'route',
          path: '*',
          file: '@plone-collective/aurora-multiworkflow/routes/multiworkflow.ts',
        },
      ],
    });
  });

  it("replaces the file of the CMS UI's history route, keeping its path", () => {
    const config = fakeConfig();
    install(config as never);
    expect(config.overrideRoute).toHaveBeenCalledWith(CMSUI_HISTORY_ROUTE, {
      file: '@plone-collective/aurora-multiworkflow/routes/history.tsx',
    });
  });

  it('plugs the toolbar menu from the header slot', () => {
    const config = fakeConfig();
    install(config as never);
    expect(config.registerSlotComponent).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'MultiworkflowToolbar',
        slot: 'header',
      }),
    );
  });
});
