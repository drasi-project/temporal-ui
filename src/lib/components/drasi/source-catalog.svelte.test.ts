import type {
  Plugin,
  PluginInstallation,
} from '@drasi-project/temporal-watch-contracts/v1';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Evidence } from '$lib/drasi/connectors';

import SourceCatalog from './source-catalog.svelte';

let component: ReturnType<typeof mount> | undefined;
const plugin: Plugin = {
  catalogId: 'trusted',
  id: 'reported-database',
  version: '2',
  digest: 'sha256:reported',
  platform: 'native',
  compatible: false,
  message: 'Advertised SDK is incompatible.',
};
const render = (
  discovery: Evidence<Plugin> = { kind: 'ready', items: [plugin] },
  observations: Evidence<PluginInstallation> = { kind: 'ready', items: [] },
  canManagePlugins = true,
) => {
  const target = document.createElement('div');
  document.body.appendChild(target);
  const oncreate = vi.fn();
  component = mount(SourceCatalog, {
    target,
    props: {
      discovery,
      observations,
      catalogs: {
        kind: 'ready',
        items: [{ id: 'trusted', displayName: 'Trusted catalog' }],
      },
      temporalEnabled: true,
      externalEnabled: false,
      canCreate: false,
      canManagePlugins,
      oncreate,
    },
  });
  flushSync();
  return { target, oncreate };
};
afterEach(() => {
  if (component) unmount(component);
  document.body.innerHTML = '';
});

describe('read-only source discovery', () => {
  it('does not present legacy signer fields as source-readiness evidence', () => {
    const { target } = render({
      kind: 'ready',
      items: [{ ...plugin, signerIdentity: 'legacy-signer' }],
    });
    expect(target.textContent).not.toContain('legacy-signer');
    expect(target.textContent).not.toMatch(/signer|signature/i);
    expect(target.textContent).toContain(plugin.message);
  });

  it('shows actual unavailable connectors and schema inspection even with all creation disabled', () => {
    const { target, oncreate } = render();
    expect(target.textContent).toContain(plugin.id);
    expect(target.textContent).toContain(plugin.message);
    expect(target.textContent).toContain(
      'External source creation is not currently enabled',
    );
    expect(target.textContent).toContain('Graph-data schema');
    expect(target.querySelector('a')?.textContent).toContain('Manage plugins');
    for (const button of target.querySelectorAll<HTMLButtonElement>('button')) {
      if (
        button.textContent?.includes('Create source') ||
        button.textContent?.includes('Use Temporal')
      ) {
        expect(button.disabled).toBe(true);
        button.click();
      }
    }
    expect(oncreate).not.toHaveBeenCalled();
  });
  it('distinguishes denied reads without leaking connector names or unauthorized setup links', () => {
    const { target } = render({ kind: 'denied' }, { kind: 'denied' }, false);
    expect(target.textContent).toContain('permissions do not allow');
    expect(target.textContent).not.toContain(plugin.id);
    expect(target.querySelector('a')).toBeNull();
  });
  it('keeps read failures explicit instead of rendering a successful empty catalog', () => {
    const { target } = render({ kind: 'error', message: 'Registry deadline' });
    expect(target.textContent).toContain('Registry deadline');
    expect(target.textContent).not.toContain('No catalog connectors found');
  });
});
