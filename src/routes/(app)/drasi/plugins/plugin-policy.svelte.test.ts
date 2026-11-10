import {
  type Plugin,
  PluginCategory,
  PluginHostState,
} from '@drasi-project/temporal-watch-contracts/v1';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { page } from '$app/state';

import { createDrasiClient } from '$lib/services/drasi-service';

import PluginsPage from './+page.svelte';

vi.mock('$lib/services/drasi-service', async (original) => {
  const actual = await original<typeof import('$lib/services/drasi-service')>();
  return { ...actual, createDrasiClient: vi.fn() };
});

let component: ReturnType<typeof mount> | undefined;
const render = (
  overrides: Partial<Plugin> = {},
  disableWriteActions = false,
  allowInstall = true,
) => {
  const plugin: Plugin = {
    catalogId: 'configured',
    id: 'database',
    version: '1',
    digest: `sha256:${'a'.repeat(64)}`,
    platform: 'native',
    compatible: true,
    ...overrides,
  };
  Object.assign(page.data, {
    settings: { ...page.data.settings, disableWriteActions },
    pluginCapabilities: {
      enabled: true,
      allowedMethods: [
        'ListCatalogs',
        'ListPlugins',
        'ListInstallations',
        ...(allowInstall ? ['InstallPlugin'] : []),
      ].map((method) => `/drasi.watch.v1.PluginService/${method}`),
    },
  });
  const installation = {
    plugin,
    hosts: [
      {
        hostId: 'host',
        state: PluginHostState.PLUGIN_HOST_STATE_LOADED,
        verifiedSignerIdentity: 'legacy-wire-signer',
      },
    ],
  };
  const api = {
    catalogs: vi.fn().mockResolvedValue({ catalogs: [{ id: 'configured' }] }),
    plugins: vi.fn().mockResolvedValue({ plugins: [plugin] }),
    installations: vi.fn().mockResolvedValue({ installations: [installation] }),
    install: vi.fn().mockResolvedValue(installation),
  };
  vi.mocked(createDrasiClient, { partial: true }).mockReturnValue(api);
  const target = document.createElement('div');
  document.body.appendChild(target);
  component = mount(PluginsPage, { target });
  flushSync();
  const install = () =>
    [...target.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'Install',
    );
  return { target, api, plugin, install };
};

afterEach(async () => {
  if (component) await unmount(component);
  document.body.innerHTML = '';
  vi.clearAllMocks();
});

describe('unsigned plugin policy', () => {
  it('renders source and bootstrap descriptors with the same component name', async () => {
    const { target } = render({
      descriptors: [
        {
          component: 'postgres',
          category: PluginCategory.PLUGIN_CATEGORY_SOURCE,
          supported: true,
        },
        {
          component: 'postgres',
          category: PluginCategory.PLUGIN_CATEGORY_BOOTSTRAP,
          supported: true,
        },
      ],
    });
    await vi.waitFor(() =>
      expect(
        [...target.querySelectorAll('summary')].map((item) => item.textContent),
      ).toEqual([
        'postgres / PLUGIN_CATEGORY_SOURCE',
        'postgres / PLUGIN_CATEGORY_BOOTSTRAP',
      ]),
    );
  });

  it('allows unsigned compatible installation without claiming signer verification', async () => {
    const { target, api, plugin, install } = render();
    await vi.waitFor(() => expect(install()?.disabled).toBe(false));
    expect(target.textContent).toContain('Plugin signatures are not required.');
    expect(target.textContent).not.toContain('Verified signer');
    expect(target.textContent).not.toContain('legacy-wire-signer');
    expect(target.textContent).toContain(plugin.digest);
    install()?.click();
    await vi.waitFor(() => expect(api.install).toHaveBeenCalledWith(plugin));
  });

  it('does not display advertised signer metadata from the wire', async () => {
    const { target, install } = render({ signerIdentity: 'legacy-advertiser' });
    await vi.waitFor(() => expect(install()).toBeDefined());
    expect(target.textContent).not.toContain('legacy-advertiser');
    expect(target.textContent).not.toContain('Advertised signer');
  });

  it.each([
    [{ compatible: false }, false, true],
    [{}, true, true],
    [{}, false, false],
  ] as const)(
    'preserves compatibility, read-only and authorization gates (%j, %s, %s)',
    async (overrides, disableWriteActions, allowInstall) => {
      const { api, install } = render(
        overrides,
        disableWriteActions,
        allowInstall,
      );
      await vi.waitFor(() => expect(install()).toBeDefined());
      expect(install()?.disabled).toBe(true);
      install()?.click();
      expect(api.install).not.toHaveBeenCalled();
    },
  );
});
