import {
  type Plugin,
  PluginCategory,
  PluginHostState,
  type PluginInstallation,
} from '@drasi-project/temporal-watch-contracts/v1';

export type Evidence<T> =
  | { kind: 'loading' }
  | { kind: 'denied' }
  | { kind: 'unsupported' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; items: T[] };

export const pluginIdentity = (plugin: Plugin): string =>
  JSON.stringify([
    plugin.catalogId,
    plugin.id,
    plugin.version,
    plugin.digest,
    plugin.platform,
  ]);

export const samePlugin = (left: Plugin, right: Plugin): boolean =>
  !!left.catalogId &&
  !!left.id &&
  !!left.version &&
  !!left.digest &&
  !!left.platform &&
  pluginIdentity(left) === pluginIdentity(right);

export const loadedComponents = (installations: PluginInstallation[]) =>
  installations.flatMap((installation) => {
    const plugin = installation.plugin;
    if (
      plugin?.compatible !== true ||
      !plugin.digest ||
      !installation.hosts?.length ||
      !installation.hosts.every(
        (host) => host.state === PluginHostState.PLUGIN_HOST_STATE_LOADED,
      )
    )
      return [];
    return (plugin.descriptors ?? [])
      .filter((descriptor) => descriptor.supported && descriptor.component)
      .map((descriptor) => ({
        plugin,
        descriptor,
        key: `${plugin.digest}/${descriptor.component}`,
      }));
  });

export const connectorChoices = (
  discovery: Evidence<Plugin>,
  observations: Evidence<PluginInstallation>,
) => {
  const installations = observations.kind === 'ready' ? observations.items : [];
  const advertised = discovery.kind === 'ready' ? discovery.items : [];
  const plugins = [...advertised];
  for (const installation of installations) {
    const installed = installation.plugin;
    if (installed && !plugins.some((plugin) => samePlugin(plugin, installed)))
      plugins.push(installed);
  }
  return plugins.map((plugin, index) => {
    const installation = installations.find(
      (item) => item.plugin && samePlugin(plugin, item.plugin),
    );
    const source =
      plugin.compatible === true && installation
        ? loadedComponents([installation]).find(
            (item) =>
              item.descriptor.category ===
              PluginCategory.PLUGIN_CATEGORY_SOURCE,
          )
        : undefined;
    const state:
      | 'incompatible'
      | 'compatibility-unknown'
      | 'setup-required'
      | 'no-hosts'
      | 'not-loaded'
      | 'not-source'
      | 'source-ready' =
      plugin.compatible === false
        ? 'incompatible'
        : plugin.compatible !== true
          ? 'compatibility-unknown'
          : !installation
            ? 'setup-required'
            : !installation.hosts?.length
              ? 'no-hosts'
              : !installation.hosts.every(
                    (host) =>
                      host.state === PluginHostState.PLUGIN_HOST_STATE_LOADED,
                  )
                ? 'not-loaded'
                : !source
                  ? 'not-source'
                  : 'source-ready';
    return {
      plugin,
      installation,
      source,
      state,
      key: `${pluginIdentity(plugin)}/${index}`,
    };
  });
};
