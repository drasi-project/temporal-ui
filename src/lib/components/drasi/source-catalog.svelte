<script lang="ts">
  import type {
    Catalog,
    Plugin,
    PluginInstallation,
  } from '@drasi-project/temporal-watch-contracts/v1';

  import { connectorChoices, type Evidence } from '$lib/drasi/connectors';
  import { temporalGraphSchema } from '$lib/drasi/graph-schema';
  import Alert from '$lib/holocene/alert.svelte';
  import Link from '$lib/holocene/link.svelte';
  import { translate as t } from '$lib/i18n/translate';
  import { Button } from '$lib/io/button';
  import { routeForDrasiPlugins } from '$lib/utilities/route-for';

  import GraphSchemaPanel from './graph-schema-panel.svelte';

  let {
    discovery,
    observations,
    catalogs,
    temporalEnabled,
    externalEnabled,
    canCreate,
    canManagePlugins,
    oncreate,
    onrefresh,
  }: {
    discovery: Evidence<Plugin>;
    observations: Evidence<PluginInstallation>;
    catalogs: Evidence<Catalog>;
    temporalEnabled: boolean;
    externalEnabled: boolean;
    canCreate: boolean;
    canManagePlugins: boolean;
    oncreate: (component?: string) => void;
    onrefresh?: () => void;
  } = $props();
  const choices = $derived(connectorChoices(discovery, observations));
</script>

<section
  class="flex min-w-0 flex-col gap-5"
  aria-label={t('drasi.discover-sources')}
>
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div>
      <h2>{t('drasi.discover-sources')}</h2>
      <p class="mt-1 text-sm text-secondary">
        {t('drasi.discovery-description')}
      </p>
    </div>
    <div class="flex flex-wrap items-center gap-3">
      {#if onrefresh}
        <Button
          size="sm"
          colorScheme="secondary"
          onclick={onrefresh}
          disabled={[discovery, observations, catalogs].some(
            (evidence) => evidence.kind === 'loading',
          )}>{t('drasi.refresh-discovery')}</Button
        >
      {/if}
      {#if canManagePlugins}<Link href={routeForDrasiPlugins()}
          >{t('drasi.manage-plugins')}</Link
        >{/if}
    </div>
  </div>
  <article
    class="flex min-w-0 flex-col gap-4 rounded-lg border border-brand bg-surface-primary p-5"
    aria-label={t('drasi.builtin-temporal')}
  >
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h3 class="text-lg font-semibold">{t('drasi.builtin-temporal')}</h3>
      <span
        class="rounded bg-interactive-secondary px-2 py-1 text-xs font-medium text-brand"
        >{t('drasi.built-in')}</span
      >
    </div>
    <p class="text-sm text-secondary">{t('drasi.builtin-description')}</p>
    <p class="font-mono text-sm">
      {temporalGraphSchema.nodes.map((node) => node.label).join(' · ')}
    </p>
    <GraphSchemaPanel expanded={false} />
    <Button
      class="self-start"
      disabled={!canCreate || !temporalEnabled}
      onclick={() => oncreate()}>{t('drasi.use-temporal')}</Button
    >
    {#if !temporalEnabled}<Alert intent="warning"
        >{t('drasi.temporal-unavailable')}</Alert
      >{/if}
  </article>
  <div>
    <h3 class="font-semibold">{t('drasi.catalog-connectors')}</h3>
    <p class="mt-1 text-sm text-secondary">
      {t('drasi.discovery-not-readiness')}
    </p>
  </div>
  {#each [{ label: t('drasi.trusted-catalogs'), evidence: catalogs }, { label: t('drasi.discovery'), evidence: discovery }, { label: t('drasi.installations'), evidence: observations }] as section (section.label)}
    {#if section.evidence.kind === 'error'}
      <Alert intent="error">{section.label}: {section.evidence.message}</Alert>
    {:else if section.evidence.kind === 'denied'}
      <Alert intent="info">{section.label}: {t('drasi.discovery-denied')}</Alert
      >
    {:else if section.evidence.kind === 'unsupported'}
      <Alert intent="info"
        >{section.label}: {t('drasi.discovery-unavailable')}</Alert
      >
    {:else if section.evidence.kind === 'loading'}
      <p role="status" class="text-sm text-secondary">
        {section.label}: {t('drasi.loading')}
      </p>
    {/if}
  {/each}
  {#if discovery.kind === 'ready' && !choices.length}
    <div class="rounded-lg border border-dashed border-primary p-5 text-sm">
      <p class="font-medium">{t('drasi.no-connectors')}</p>
      <p class="mt-1 text-secondary">{t('drasi.no-connectors-description')}</p>
    </div>
  {/if}
  <div class="grid min-w-0 gap-4 xl:grid-cols-2">
    {#each choices as choice (choice.key)}
      <article
        class="flex min-w-0 flex-col gap-3 rounded-lg border border-primary bg-surface-primary p-5"
        aria-label={`${choice.plugin.id} ${choice.plugin.version}`}
      >
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <h3 class="break-words font-semibold">{choice.plugin.id}</h3>
            <p class="text-sm text-secondary">
              {choice.plugin.version} · {choice.plugin.platform}
            </p>
          </div>
          <span
            class="rounded bg-surface-overlay-primary px-2 py-1 text-xs font-medium"
            >{t(`drasi.connector-${choice.state}`)}</span
          >
        </div>
        <p class="text-sm text-secondary">
          {t('drasi.trusted-catalogs')}: {catalogs.kind === 'ready'
            ? catalogs.items.find(
                (catalog) => catalog.id === choice.plugin.catalogId,
              )?.displayName || choice.plugin.catalogId
            : choice.plugin.catalogId}
        </p>
        {#if choice.plugin.message}<Alert intent="warning"
            >{choice.plugin.message}</Alert
          >{/if}
        {#if !externalEnabled}<p class="text-sm">
            {t('drasi.external-not-ready')}
          </p>{/if}
        <details class="text-sm">
          <summary class="cursor-pointer font-medium"
            >{t('drasi.compatibility-loading')}</summary
          >
          <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2">
            <dt>{t('drasi.sdk')}</dt>
            <dd>{choice.plugin.sdkVersion || t('drasi.unknown')}</dd>
            <dt>{t('drasi.abi')}</dt>
            <dd>{choice.plugin.abiVersion || t('drasi.unknown')}</dd>
            <dt>{t('drasi.digest')}</dt>
            <dd class="break-all font-mono text-xs">{choice.plugin.digest}</dd>
            <dt>{t('drasi.installation-intent')}</dt>
            <dd>
              {choice.installation
                ? t('drasi.recorded')
                : t('drasi.not-recorded')}
            </dd>
            <dt>{t('drasi.load-requested')}</dt>
            <dd>
              {choice.installation?.loadRequested
                ? t('drasi.recorded')
                : t('drasi.not-recorded')}
            </dd>
          </dl>
          {#each choice.installation?.hosts ?? [] as host, index (host.hostId ?? index)}
            <p class="mt-3 break-words">
              {host.hostId}: {host.state ?? t('drasi.unknown')}
              {host.message ?? ''}
            </p>
          {/each}
          {#if !choice.installation?.hosts?.length}<p class="mt-3">
              {t('drasi.no-hosts')}
            </p>{/if}
          {#if !choice.plugin.descriptors?.length}<p class="mt-3">
              {t('drasi.schemas-unavailable')}
            </p>{/if}
        </details>
        <div class="mt-auto flex flex-wrap items-center gap-3 pt-2">
          <Button
            colorScheme="secondary"
            disabled={!canCreate || !externalEnabled || !choice.source}
            onclick={() => oncreate(choice.source?.key)}
            >{t('drasi.create-source')}</Button
          >
          {#if canManagePlugins}<Link href={routeForDrasiPlugins()}
              >{t('drasi.plugin-setup')}</Link
            >{:else}<span class="text-sm text-secondary"
              >{t('drasi.ask-admin')}</span
            >{/if}
        </div>
      </article>
    {/each}
  </div>
</section>
