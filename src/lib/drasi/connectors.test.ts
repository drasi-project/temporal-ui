import {
  type Plugin,
  PluginCategory,
  PluginHostState,
  type PluginInstallation,
} from '@drasi-project/temporal-watch-contracts/v1';
import { describe, expect, it } from 'vitest';

import { connectorChoices, loadedComponents, samePlugin } from './connectors';

const plugin: Plugin = {
  catalogId: 'approved',
  id: 'database',
  version: '1.0',
  digest: `sha256:${'a'.repeat(64)}`,
  platform: 'aarch64-apple-darwin',
  compatible: true,
  descriptors: [
    {
      component: 'rows',
      category: PluginCategory.PLUGIN_CATEGORY_SOURCE,
      supported: true,
    },
  ],
};
const installed: PluginInstallation = {
  plugin,
  loadRequested: true,
  hosts: [
    { hostId: 'watch-1', state: PluginHostState.PLUGIN_HOST_STATE_LOADED },
  ],
};

describe('connector evidence', () => {
  it('admits unsigned compatible loaded components without any signer metadata', () => {
    expect(plugin.signerIdentity).toBeUndefined();
    expect(installed.hosts?.[0].verifiedSignerIdentity).toBeUndefined();
    expect(loadedComponents([installed])).toHaveLength(1);
    const [choice] = connectorChoices(
      { kind: 'ready', items: [plugin] },
      { kind: 'ready', items: [installed] },
    );
    expect(choice.state).toBe('source-ready');
  });

  it('joins only a complete immutable catalog identity', () => {
    expect(samePlugin(plugin, { ...plugin })).toBe(true);
    for (const key of [
      'catalogId',
      'id',
      'version',
      'digest',
      'platform',
    ] as const) {
      expect(samePlugin(plugin, { ...plugin, [key]: 'different' })).toBe(false);
      expect(
        samePlugin(
          { ...plugin, [key]: undefined },
          { ...plugin, [key]: undefined },
        ),
      ).toBe(false);
    }
  });
  it('shows discovered incompatible connectors without creating runtime evidence', () => {
    const [choice] = connectorChoices(
      {
        kind: 'ready',
        items: [{ ...plugin, compatible: false, descriptors: [] }],
      },
      { kind: 'ready', items: [] },
    );
    expect(choice.state).toBe('incompatible');
    expect(choice.installation).toBeUndefined();
    expect(choice.source).toBeUndefined();
  });
  it('does not turn absent compatibility metadata into a positive or negative advertisement', () => {
    const [choice] = connectorChoices(
      { kind: 'ready', items: [{ ...plugin, compatible: undefined }] },
      { kind: 'ready', items: [] },
    );
    expect(choice.state).toBe('compatibility-unknown');
    expect(choice.source).toBeUndefined();
  });
  it('keeps independently known installations if discovery fails', () => {
    const [choice] = connectorChoices(
      { kind: 'error', message: 'Registry unavailable' },
      { kind: 'ready', items: [installed] },
    );
    expect(choice.installation).toBe(installed);
    expect(choice.source?.descriptor.component).toBe('rows');
  });
  it('does not conflate an install or load request with observed loading', () => {
    for (const hosts of [
      undefined,
      [],
      [{ state: PluginHostState.PLUGIN_HOST_STATE_INSTALLED }],
      [
        ...installed.hosts!,
        { state: PluginHostState.PLUGIN_HOST_STATE_FAILED },
      ],
    ]) {
      expect(loadedComponents([{ ...installed, hosts }])).toEqual([]);
    }
    expect(loadedComponents([installed])).toHaveLength(1);
  });
  it('rejects unsupported descriptors, digestless metadata and incompatible artifacts', () => {
    expect(
      loadedComponents([
        { ...installed, plugin: { ...plugin, digest: undefined } },
      ]),
    ).toEqual([]);
    expect(
      loadedComponents([
        { ...installed, plugin: { ...plugin, compatible: false } },
      ]),
    ).toEqual([]);
    expect(
      loadedComponents([
        {
          ...installed,
          plugin: {
            ...plugin,
            descriptors: [{ ...plugin.descriptors?.[0], supported: false }],
          },
        },
      ]),
    ).toEqual([]);
    const [choice] = connectorChoices(
      { kind: 'ready', items: [{ ...plugin, compatible: false }] },
      { kind: 'ready', items: [installed] },
    );
    expect(choice.source).toBeUndefined();
  });
  it('never exposes names from denied evidence', () => {
    expect(connectorChoices({ kind: 'denied' }, { kind: 'denied' })).toEqual(
      [],
    );
  });
});
