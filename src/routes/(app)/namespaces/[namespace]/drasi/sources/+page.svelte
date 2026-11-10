<script lang="ts">
  import {
    type Catalog,
    type Plugin,
    type PluginInstallation,
    type Source,
    SourceSpec,
  } from '@drasi-project/temporal-watch-contracts/v1';

  import { page } from '$app/state';

  import GraphSchemaPanel from '$lib/components/drasi/graph-schema-panel.svelte';
  import ResourceList from '$lib/components/drasi/resource-list.svelte';
  import ResourceStatus from '$lib/components/drasi/resource-status.svelte';
  import SourceCatalog from '$lib/components/drasi/source-catalog.svelte';
  import SourceForm from '$lib/components/drasi/source-form.svelte';
  import PageTitle from '$lib/components/page-title.svelte';
  import { type Evidence, samePlugin } from '$lib/drasi/connectors';
  import { resourceIdSchema } from '$lib/drasi/forms';
  import Alert from '$lib/holocene/alert.svelte';
  import Link from '$lib/holocene/link.svelte';
  import { translate as t } from '$lib/i18n/translate';
  import { Button } from '$lib/io/button';
  import {
    createDrasiClient,
    errorMessage,
    methodAllowed,
  } from '$lib/services/drasi-service';
  import { coreUserStore } from '$lib/stores/core-user';
  import { routeForDrasiQueries } from '$lib/utilities/route-for';

  const coreUser = coreUserStore();
  const namespace = $derived(page.params.namespace);
  const capabilities = $derived(page.data.drasiCapabilities);
  const client = $derived(
    createDrasiClient(namespace, fetch, capabilities.maxRequestBytes),
  );
  const writeDisabled = $derived(
    page.data.settings.disableWriteActions ||
      $coreUser.namespaceWriteDisabled(namespace),
  );
  const allowed = (method: string) =>
    !writeDisabled && methodAllowed(capabilities, 'WatchService', method);
  let items = $state<Source[]>([]);
  let selected = $state<Source>();
  let editing = $state(false);
  let busy = $state(false);
  let failure = $state('');
  let notice = $state('');
  let nextPage = $state('');
  let installations = $state<PluginInstallation[]>([]);
  let observations = $state<Evidence<PluginInstallation>>({ kind: 'loading' });
  let discovery = $state<Evidence<Plugin>>({ kind: 'loading' });
  let catalogs = $state<Evidence<Catalog>>({ kind: 'loading' });
  let discoveryRevision = $state(0);
  let component = $state<string>();
  const pluginCapabilities = $derived(page.data.drasiPlugins);
  const canManagePlugins = $derived(
    pluginCapabilities?.kind === 'ready' &&
      methodAllowed(pluginCapabilities.value, 'PluginService', 'ListPlugins'),
  );
  let confirmDelete = $state(false);

  $effect(() => {
    void discoveryRevision;
    const state = pluginCapabilities;
    let active = true;
    installations = [];
    observations = { kind: 'loading' };
    discovery = { kind: 'loading' };
    catalogs = { kind: 'loading' };
    if (state?.kind !== 'ready' || state.value.apiVersion !== 'v1') {
      const unavailable =
        state?.kind === 'error'
          ? { kind: 'error' as const, message: state.message }
          : { kind: 'unsupported' as const };
      observations = unavailable;
      discovery = unavailable;
      catalogs = unavailable;
      return;
    }
    const permissions = state.value;
    const api = createDrasiClient(
      undefined,
      fetch,
      permissions.maxRequestBytes,
    );
    const load = async () => {
      if (methodAllowed(permissions, 'PluginService', 'ListInstallations')) {
        const values: PluginInstallation[] = [];
        try {
          let token = '';
          do {
            const result = await api.installations(token);
            values.push(...(result.installations ?? []));
            token = result.nextPageToken ?? '';
          } while (active && token);
          if (active) {
            installations = values;
            observations = { kind: 'ready', items: values };
          }
        } catch (error) {
          if (active)
            observations = { kind: 'error', message: errorMessage(error) };
        }
      } else if (active) observations = { kind: 'denied' };
      if (!active) return;
      if (methodAllowed(permissions, 'PluginService', 'ListCatalogs')) {
        const values: Catalog[] = [];
        try {
          let token = '';
          do {
            const result = await api.catalogs(token);
            values.push(...(result.catalogs ?? []));
            token = result.nextPageToken ?? '';
          } while (active && token);
          if (active) catalogs = { kind: 'ready', items: values };
        } catch (error) {
          if (active)
            catalogs = { kind: 'error', message: errorMessage(error) };
        }
      } else if (active) catalogs = { kind: 'denied' };
      if (!active) return;
      if (methodAllowed(permissions, 'PluginService', 'ListPlugins')) {
        const values: Plugin[] = [];
        try {
          let token = '';
          do {
            const result = await api.plugins('', '', token);
            values.push(...(result.plugins ?? []));
            token = result.nextPageToken ?? '';
          } while (active && token);
          if (active) discovery = { kind: 'ready', items: values };
        } catch (error) {
          if (active)
            discovery = { kind: 'error', message: errorMessage(error) };
        }
      } else if (active) discovery = { kind: 'denied' };
      if (!active || !methodAllowed(permissions, 'PluginService', 'GetPlugin'))
        return;
      for (const installation of installations) {
        if (!active) return;
        if (!installation.plugin) continue;
        try {
          const plugin = await api.plugin(installation.plugin);
          if (!samePlugin(plugin, installation.plugin))
            throw new Error(t('drasi.plugin-identity-changed'));
          if (active) {
            installations = installations.map((item) =>
              item === installation ? { ...item, plugin } : item,
            );
            observations = { kind: 'ready', items: installations };
          }
        } catch (error) {
          if (active)
            failure = `${t('drasi.plugin-read-error')} ${errorMessage(error)}`;
        }
      }
    };
    void load();
    return () => {
      active = false;
    };
  });

  $effect(() => {
    const api = client;
    let active = true;
    busy = true;
    items = [];
    selected = undefined;
    editing = false;
    api
      .listSources()
      .then((result) => {
        if (active) {
          items = result.sources ?? [];
          nextPage = result.nextPageToken ?? '';
        }
      })
      .catch((error) => {
        if (active) failure = errorMessage(error);
      })
      .finally(() => {
        if (active) busy = false;
      });
    return () => {
      active = false;
    };
  });
  const run = async (action: () => Promise<void>) => {
    busy = true;
    failure = '';
    notice = '';
    try {
      await action();
    } catch (error) {
      failure = errorMessage(error);
    } finally {
      busy = false;
    }
  };
  const refresh = () =>
    run(async () => {
      const result = await client.listSources();
      items = result.sources ?? [];
      nextPage = result.nextPageToken ?? '';
      if (selected?.id) selected = await client.sources.get(selected.id);
    });
  const select = (id: string) =>
    run(async () => {
      selected = await client.sources.get(id);
      confirmDelete = false;
    });
  const edit = () => {
    editing = true;
  };
  const save = async (id: string, spec: SourceSpec) => {
    const method = selected ? 'UpdateSource' : 'CreateSource';
    if (!allowed(method)) throw new Error(t('drasi.not-allowed'));
    const result = await client.sources.save(
      resourceIdSchema.parse(selected?.id ?? id),
      spec,
      selected?.revision,
    );
    selected = result;
    editing = false;
    notice = t('drasi.accepted');
    try {
      const listing = await client.listSources();
      items = listing.sources ?? [];
      nextPage = listing.nextPageToken ?? '';
    } catch (error) {
      failure = errorMessage(error);
    }
  };
  const operation = (action: 'start' | 'stop' | 'delete') =>
    run(async () => {
      if (
        !selected?.id ||
        !selected.revision ||
        !allowed(`${action[0].toUpperCase()}${action.slice(1)}Source`)
      )
        throw new Error(t('drasi.not-allowed'));
      const value = await client.sources.operation(
        selected.id,
        selected.revision,
        action,
      );
      selected = action === 'delete' ? undefined : value;
      confirmDelete = false;
      notice = t('drasi.accepted');
      const result = await client.listSources();
      items = result.sources ?? [];
      nextPage = result.nextPageToken ?? '';
    });
</script>

<PageTitle title={t('drasi.sources')} />
<header class="mb-5 flex items-center justify-between">
  <h1>{t('drasi.sources')}</h1>
  <Button colorScheme="secondary" onclick={refresh} disabled={busy || editing}
    >{t('drasi.refresh')}</Button
  >
</header>
<p class="mb-5 max-w-3xl text-secondary">{t('drasi.sources-description')}</p>
{#if writeDisabled}<Alert intent="info" class="mb-4"
    >{t('drasi.read-only')}</Alert
  >{/if}
{#if failure}<Alert intent="error" class="mb-4">{failure}</Alert>{/if}
{#if notice}<Alert intent="info" class="mb-4">{notice}</Alert>{/if}
<div class="grid gap-6 lg:grid-cols-[18rem_1fr]" aria-busy={busy}>
  <ResourceList
    {items}
    title={t('drasi.configured-sources')}
    emptyTitle={t('drasi.sources-empty')}
    emptyDescription={t('drasi.sources-empty-description')}
    selected={selected?.id}
    onselect={select}
    onnew={() => {
      selected = undefined;
      component = undefined;
      edit();
    }}
    canCreate={allowed('CreateSource')}
    {nextPage}
    onmore={() =>
      run(async () => {
        const result = await client.listSources(nextPage);
        items = [...items, ...(result.sources ?? [])];
        nextPage = result.nextPageToken ?? '';
      })}
    busy={busy || editing}
  />
  <section class="flex min-w-0 flex-col gap-4" aria-label={t('drasi.details')}>
    {#if editing}
      <Button
        colorScheme="tertiary"
        onclick={() => {
          editing = false;
        }}>{t('drasi.cancel-edit')}</Button
      >
      {#key selected?.id}<SourceForm
          initial={selected?.spec}
          {installations}
          initialComponent={component}
          temporalEnabled={capabilities.temporalSource === true}
          externalEnabled={capabilities.externalSources === true}
          disabled={busy ||
            !allowed(selected ? 'UpdateSource' : 'CreateSource')}
          onsubmit={save}
        />{/key}
    {:else if selected}
      <h2>{selected.id}</h2>
      <p class="text-sm text-secondary">
        {selected.spec?.kind?.$case === 'temporal'
          ? t('drasi.builtin-temporal')
          : t('drasi.external')}
      </p>
      <ResourceStatus
        status={selected.status}
        desired={selected.desiredState}
        revision={selected.revision}
      />
      <div class="flex flex-wrap gap-3">
        <Button onclick={edit} disabled={busy || !allowed('UpdateSource')}
          >{t('drasi.edit')}</Button
        >
        <Button
          onclick={() => operation('start')}
          disabled={busy || !allowed('StartSource')}
          >{t('drasi.start-resource')}</Button
        >
        <Button
          onclick={() => operation('stop')}
          disabled={busy || !allowed('StopSource')}>{t('drasi.stop')}</Button
        >
        <Button
          colorScheme="danger"
          onclick={() => {
            confirmDelete = true;
          }}
          disabled={busy || !allowed('DeleteSource')}
          >{t('drasi.delete')}</Button
        >
        {#if confirmDelete}<Button
            colorScheme="danger"
            onclick={() => operation('delete')}
            disabled={busy}>{t('drasi.confirm-delete')}</Button
          >{/if}
      </div>
      <div class="rounded-lg border border-primary bg-surface-primary p-4">
        <h3 class="font-semibold">{t('drasi.next-query')}</h3>
        <p class="my-2 text-sm text-secondary">
          {t('drasi.start-source-description')}
        </p>
        {#if methodAllowed(capabilities, 'WatchService', 'ListQueries') && methodAllowed(capabilities, 'WatchService', 'CreateQuery') && selected.id && selected.revision}
          <Link
            href={`${routeForDrasiQueries({ namespace })}?${new URLSearchParams({ sourceId: selected.id, sourceRevision: selected.revision })}`}
            disabled={writeDisabled}>{t('drasi.create-query')}</Link
          >
        {/if}
      </div>
      <details>
        <summary>{t('drasi.retained-spec')}</summary>
        <pre class="overflow-auto text-xs">{JSON.stringify(
            SourceSpec.toJSON(selected.spec ?? {}),
            null,
            2,
          )}</pre>
      </details>
      <GraphSchemaPanel temporal={selected.spec?.kind?.$case === 'temporal'} />
    {:else}
      <SourceCatalog
        {discovery}
        {observations}
        {catalogs}
        temporalEnabled={capabilities.temporalSource === true}
        externalEnabled={capabilities.externalSources === true}
        canCreate={allowed('CreateSource') && !busy}
        {canManagePlugins}
        onrefresh={() => {
          discoveryRevision += 1;
        }}
        oncreate={(key) => {
          component = key;
          selected = undefined;
          editing = true;
        }}
      />
    {/if}
  </section>
</div>
{#if selected || editing}
  <details class="mt-7 rounded-lg border border-primary p-4">
    <summary class="cursor-pointer font-semibold"
      >{t('drasi.discover-sources')}</summary
    >
    <div class="mt-5">
      <SourceCatalog
        {discovery}
        {observations}
        {catalogs}
        temporalEnabled={capabilities.temporalSource === true}
        externalEnabled={capabilities.externalSources === true}
        canCreate={allowed('CreateSource') && !busy && !editing}
        {canManagePlugins}
        onrefresh={() => {
          discoveryRevision += 1;
        }}
        oncreate={(key) => {
          component = key;
          selected = undefined;
          editing = true;
        }}
      />
    </div>
  </details>
{/if}
