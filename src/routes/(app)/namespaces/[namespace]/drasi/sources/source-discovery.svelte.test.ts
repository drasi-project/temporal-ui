import { readable } from 'svelte/store';

import type { PluginInstallation } from '@drasi-project/temporal-watch-contracts/v1';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { page } from '$app/state';

import { createDrasiClient } from '$lib/services/drasi-service';

import SourcesPage from './+page.svelte';

vi.mock('$lib/stores/core-user', () => ({
  coreUserStore: () => readable({ namespaceWriteDisabled: () => false }),
}));
vi.mock('$lib/services/drasi-service', async (original) => {
  const actual = await original<typeof import('$lib/services/drasi-service')>();
  return { ...actual, createDrasiClient: vi.fn() };
});

let component: ReturnType<typeof mount> | undefined;
const render = (
  allowedMethods: string[],
  disableWriteActions = false,
  installations: PluginInstallation[] = [],
) => {
  Object.assign(page.data, {
    settings: { ...page.data.settings, disableWriteActions },
    drasiCapabilities: {
      enabled: true,
      apiVersion: 'v1',
      temporalSource: true,
      externalSources: false,
      allowedMethods: [
        '/drasi.watch.v1.WatchService/ListSources',
        '/drasi.watch.v1.WatchService/CreateSource',
      ],
    },
    drasiPlugins: {
      kind: 'ready',
      value: {
        enabled: true,
        apiVersion: 'v1',
        allowedMethods: allowedMethods.map(
          (method) => `/drasi.watch.v1.PluginService/${method}`,
        ),
      },
    },
  });
  const api = {
    listSources: vi.fn().mockResolvedValue({ sources: [] }),
    installations: vi.fn().mockResolvedValue({ installations }),
    catalogs: vi.fn().mockResolvedValue({ catalogs: [{ id: 'trusted' }] }),
    plugins: vi.fn().mockResolvedValue({
      plugins: [
        {
          id: 'database-from-catalog',
          version: '2',
          digest: 'sha256:reported',
          catalogId: 'trusted',
          compatible: false,
          platform: 'native',
          message: 'Incompatible host SDK',
        },
      ],
    }),
  };
  vi.mocked(createDrasiClient, { partial: true }).mockReturnValue(api);
  const target = document.createElement('div');
  document.body.appendChild(target);
  component = mount(SourcesPage, { target });
  flushSync();
  return { target, api };
};
afterEach(async () => {
  if (component) await unmount(component);
  document.body.innerHTML = '';
  vi.clearAllMocks();
});

describe('authorized source discovery route', () => {
  it('reads catalog evidence even when external source readiness is false and writes are disabled', async () => {
    const { target, api } = render(
      ['ListInstallations', 'ListCatalogs', 'ListPlugins'],
      true,
    );
    await vi.waitFor(() =>
      expect(target.textContent).toContain('database-from-catalog'),
    );
    expect(api.catalogs).toHaveBeenCalledOnce();
    expect(api.plugins).toHaveBeenCalledOnce();
    expect(api.installations).toHaveBeenCalledOnce();
    expect(target.textContent).toContain('Write actions are disabled');
    expect(
      [...target.querySelectorAll('button')]
        .filter((button) =>
          /Create|Use Temporal/.test(button.textContent ?? ''),
        )
        .every((button) => button.disabled),
    ).toBe(true);
  });
  it('never sends plugin metadata requests without their individual caller capability', async () => {
    const { target, api } = render([]);
    await vi.waitFor(() =>
      expect(target.textContent).toContain('permissions do not allow'),
    );
    expect(api.plugins).not.toHaveBeenCalled();
    expect(api.catalogs).not.toHaveBeenCalled();
    expect(api.installations).not.toHaveBeenCalled();
    expect(target.textContent).not.toContain('database-from-catalog');
    expect(target.textContent).toContain('Graph-data schema');
  });
  it.each(['ListInstallations', 'ListCatalogs', 'ListPlugins'])(
    'honors the independent %s grant without assuming other plugin permissions',
    async (method) => {
      const { target, api } = render([method]);
      await vi.waitFor(() => {
        const refresh = [...target.querySelectorAll('button')].find(
          (button) => button.textContent?.trim() === 'Refresh discovery',
        );
        expect(refresh?.disabled).toBe(false);
      });
      expect(api.installations).toHaveBeenCalledTimes(
        method === 'ListInstallations' ? 1 : 0,
      );
      expect(api.catalogs).toHaveBeenCalledTimes(
        method === 'ListCatalogs' ? 1 : 0,
      );
      expect(api.plugins).toHaveBeenCalledTimes(
        method === 'ListPlugins' ? 1 : 0,
      );
    },
  );
  it('retains independently readable installations on discovery failure and exposes a real retry', async () => {
    const { target, api } = render(
      ['ListInstallations', 'ListCatalogs', 'ListPlugins'],
      false,
      [
        {
          plugin: {
            catalogId: 'trusted',
            id: 'known-installation',
            version: '1',
            digest: 'sha256:installed',
            platform: 'native',
            compatible: false,
          },
        },
      ],
    );
    api.plugins.mockRejectedValueOnce(new Error('Registry unavailable'));
    await vi.waitFor(() =>
      expect(target.textContent).toContain('Registry unavailable'),
    );
    expect(target.textContent).toContain('known-installation');
    expect(target.textContent).not.toContain('No catalog connectors found');
    const refresh = [...target.querySelectorAll('button')].find(
      (button) => button.textContent?.trim() === 'Refresh discovery',
    );
    if (!refresh) throw new Error('Missing discovery retry');
    refresh.click();
    flushSync();
    await vi.waitFor(() =>
      expect(target.textContent).toContain('database-from-catalog'),
    );
    expect(api.plugins).toHaveBeenCalledTimes(2);
    expect(target.textContent).not.toContain('Registry unavailable');
    expect(target.textContent).toContain('known-installation');
  });
});
