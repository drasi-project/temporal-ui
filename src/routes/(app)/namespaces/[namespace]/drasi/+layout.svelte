<script lang="ts">
  import type { Snippet } from 'svelte';

  import { page } from '$app/state';

  import Alert from '$lib/holocene/alert.svelte';
  import Link from '$lib/holocene/link.svelte';
  import { translate as t } from '$lib/i18n/translate';
  import { methodAllowed } from '$lib/services/drasi-service';
  import {
    routeForDrasiPlugins,
    routeForDrasiQueries,
    routeForDrasiSources,
    routeForDrasiWatches,
    routeForWorkflows,
  } from '$lib/utilities/route-for';

  let { children }: { children: Snippet } = $props();
  const namespace = $derived(page.params.namespace);
  const links = $derived([
    {
      href: routeForDrasiSources({ namespace }),
      label: t('drasi.sources'),
      method: 'ListSources',
    },
    {
      href: routeForDrasiQueries({ namespace }),
      label: t('drasi.queries'),
      method: 'ListQueries',
    },
    {
      href: routeForDrasiWatches({ namespace }),
      label: t('drasi.watches'),
      method: 'ListWatches',
    },
  ]);
</script>

<div class="flex flex-col gap-4 border-b border-primary pb-4">
  <div class="flex flex-wrap items-center justify-between gap-3 text-sm">
    <Link href={routeForWorkflows({ namespace })}
      >{t('drasi.back-workflows')}</Link
    >
    <p class="min-w-0 break-all text-secondary">
      {t('drasi.namespace')}: {namespace}
    </p>
  </div>
  <p class="text-sm text-secondary">{t('drasi.workspace-description')}</p>
  <nav aria-label={t('drasi.title')} class="flex flex-wrap gap-2">
    {#each links as link (link.href)}
      {#if methodAllowed(page.data.drasiCapabilities, 'WatchService', link.method)}
        <Link
          href={link.href}
          aria-current={page.url.pathname === link.href ? 'page' : undefined}
          class="rounded px-4 py-2 no-underline"
          active={page.url.pathname === link.href}>{link.label}</Link
        >
      {/if}
    {/each}
    {#if page.data.drasiPlugins?.kind === 'ready' && methodAllowed(page.data.drasiPlugins.value, 'PluginService', 'ListPlugins')}
      <Link href={routeForDrasiPlugins()} class="ml-auto rounded px-4 py-2"
        >{t('drasi.manage-plugins')}</Link
      >
    {/if}
  </nav>
</div>
{#if page.data.drasiCapabilities.message}<Alert intent="info" class="mb-4"
    >{page.data.drasiCapabilities.message}</Alert
  >{/if}
{@render children()}
