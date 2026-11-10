<script lang="ts">
  import type {
    Capabilities,
    PreviewQueryResponse,
    QuerySpec,
    ResourceRef,
    Source,
    ValidateQueryResponse,
  } from '@drasi-project/temporal-watch-contracts/v1';
  import { untrack } from 'svelte';
  import { z } from 'zod';

  import GraphSchemaPanel from '$lib/components/drasi/graph-schema-panel.svelte';
  import { temporalQueryStarters } from '$lib/drasi/authoring';
  import { resourceIdSchema, revisionSchema } from '$lib/drasi/forms';
  import Alert from '$lib/holocene/alert.svelte';
  import Checkbox from '$lib/holocene/checkbox.svelte';
  import Input from '$lib/holocene/input/input.svelte';
  import Textarea from '$lib/holocene/textarea.svelte';
  import { translate as t } from '$lib/i18n/translate';
  import { Button } from '$lib/io/button';
  import { errorMessage } from '$lib/services/drasi-service';

  let {
    initial,
    initialSource,
    sources,
    capabilities,
    disabled,
    canValidate,
    canPreview,
    onsubmit,
    onvalidate,
    onpreview,
  }: {
    initial?: QuerySpec;
    initialSource?: ResourceRef;
    sources: Source[];
    capabilities: Capabilities;
    disabled: boolean;
    canValidate: boolean;
    canPreview: boolean;
    onsubmit: (id: string, spec: QuerySpec) => Promise<void>;
    onvalidate: (spec: QuerySpec) => Promise<ValidateQueryResponse>;
    onpreview: (
      spec: QuerySpec,
      limit: number,
    ) => Promise<PreviewQueryResponse>;
  } = $props();
  let id = $state('');
  let language = $state(
    untrack(() => initial?.language ?? capabilities.queryLanguages?.[0] ?? ''),
  );
  let text = $state(untrack(() => initial?.text ?? ''));
  let stateStore = $state(
    untrack(() => initial?.stateStore ?? capabilities.stateStores?.[0] ?? ''),
  );
  let refs = $state<ResourceRef[]>(
    untrack(
      () =>
        initial?.sources?.map((ref) => ({ ...ref })) ??
        (initialSource ? [{ ...initialSource }] : []),
    ),
  );
  let pendingStarter = $state<(typeof temporalQueryStarters)[number]>();
  let schemaSourceId = $state('');
  const selectedSources = $derived(
    sources.filter((source) =>
      refs.some(
        (ref) => ref.id === source.id && ref.revision === source.revision,
      ),
    ),
  );
  const schemaSource = $derived(
    selectedSources.find((source) => source.id === schemaSourceId) ??
      selectedSources[0],
  );
  const canUseStarters = $derived(
    language.toLowerCase() === 'cypher' &&
      selectedSources.some((source) => source.spec?.kind?.$case === 'temporal'),
  );
  let limit = $state(
    untrack(() => String(Math.min(20, capabilities.maxPreviewRows ?? 0))),
  );
  let busy = $state(false);
  let failure = $state('');
  let validation = $state<ValidateQueryResponse>();
  let preview = $state<PreviewQueryResponse>();
  const spec = (): QuerySpec => ({
    language: z.enum(capabilities.queryLanguages ?? []).parse(language),
    text: z.string().min(1).parse(text),
    stateStore: z.enum(capabilities.stateStores ?? []).parse(stateStore),
    sources: z
      .array(z.object({ id: resourceIdSchema, revision: revisionSchema }))
      .min(1)
      .parse(refs),
  });
  const run = async (action: () => Promise<void>) => {
    busy = true;
    failure = '';
    try {
      await action();
    } catch (error) {
      failure = errorMessage(error);
    } finally {
      busy = false;
    }
  };
  const clearResults = () => {
    validation = undefined;
    preview = undefined;
  };
  const applyStarter = (starter: (typeof temporalQueryStarters)[number]) => {
    text = starter.expression;
    pendingStarter = undefined;
    clearResults();
  };
</script>

<form
  class="flex flex-col gap-5"
  onsubmit={(event) => {
    event.preventDefault();
    if (!disabled && !busy) void run(() => onsubmit(id, spec()));
  }}
>
  <div>
    <h2>{initial ? t('drasi.edit') : t('drasi.create-query')}</h2>
    <p class="mt-1 text-sm text-secondary">{t('drasi.queries-description')}</p>
  </div>
  {#if !initial}<Input
      id="query-id"
      label={t('drasi.name')}
      bind:value={id}
      disabled={disabled || busy}
      required
    />{/if}
  <fieldset
    class="flex flex-col gap-3 rounded-lg border border-primary bg-surface-primary p-4"
    disabled={busy || disabled}
  >
    <legend class="px-1 font-semibold">{t('drasi.select-source-first')}</legend>
    <p class="text-sm text-secondary">
      {t('drasi.source-selection-description')}
    </p>
    {#if !sources.length}<Alert intent="info"
        >{t('drasi.no-query-sources')}</Alert
      >{/if}
    {#each sources as source (source.id)}
      <Checkbox
        id={`query-source-${source.id}`}
        label={`${source.id} (${t('drasi.revision')} ${source.revision})`}
        checked={refs.some((ref) => ref.id === source.id)}
        onChange={({ checked }) => {
          refs = checked
            ? [...refs, { id: source.id, revision: source.revision }]
            : refs.filter((ref) => ref.id !== source.id);
          clearResults();
        }}
      />
    {/each}
  </fieldset>
  <section
    class="grid min-w-0 gap-4 xl:grid-cols-2"
    aria-label={t('drasi.query-authoring')}
  >
    <h3 class="font-semibold xl:col-span-2">{t('drasi.query-authoring')}</h3>
    {#if canUseStarters}
      <div
        class="rounded-lg border border-primary bg-surface-primary p-4 xl:col-span-2"
      >
        <p class="mb-3 text-sm font-medium">{t('drasi.query-starters')}</p>
        <div class="flex flex-wrap gap-2">
          {#each temporalQueryStarters as starter (starter.id)}
            <Button
              size="sm"
              colorScheme="secondary"
              disabled={busy || disabled}
              onclick={() => {
                if (text.trim() && text !== starter.expression)
                  pendingStarter = starter;
                else applyStarter(starter);
              }}>{t(`drasi.starter-${starter.id}`)}</Button
            >
          {/each}
        </div>
        <p class="mt-3 text-sm text-secondary">
          {t('drasi.starter-feedback-warning')}
        </p>
        {#if pendingStarter}
          <div
            class="mt-4 flex flex-col gap-3"
            role="group"
            aria-label={t('drasi.replace-query')}
          >
            <p class="text-sm">{t('drasi.replace-query-description')}</p>
            <pre
              class="overflow-auto rounded bg-background-primary p-3 text-xs">{pendingStarter.expression}</pre>
            <div class="flex flex-wrap gap-2">
              <Button
                colorScheme="secondary"
                disabled={busy || disabled}
                onclick={() => pendingStarter && applyStarter(pendingStarter)}
                >{t('drasi.confirm-replace-query')}</Button
              >
              <Button
                colorScheme="tertiary"
                onclick={() => {
                  pendingStarter = undefined;
                }}>{t('drasi.keep-query')}</Button
              >
            </div>
          </div>
        {/if}
      </div>
    {/if}
    <Textarea
      id="query-text"
      label={t('drasi.expression')}
      bind:value={text}
      disabled={busy || disabled}
      rows={8}
      required
      spellcheck={false}
      oninput={clearResults}
    />
    <div class="min-w-0">
      {#if selectedSources.length > 1}
        <label
          class="mb-3 flex flex-col gap-2 text-sm"
          for="query-schema-source"
        >
          {t('drasi.schema-source')}
          <select
            id="query-schema-source"
            class="rounded border border-primary bg-background-primary p-2"
            value={schemaSource?.id}
            onchange={(event) => {
              schemaSourceId = event.currentTarget.value;
            }}
          >
            {#each selectedSources as source (source.id)}<option
                value={source.id}>{source.id} · {source.revision}</option
              >{/each}
          </select>
        </label>
      {/if}
      {#if schemaSource}
        <GraphSchemaPanel
          temporal={schemaSource.spec?.kind?.$case === 'temporal'}
          expanded={false}
        />
      {:else}
        <div
          class="rounded-lg border border-dashed border-primary p-4 text-sm text-secondary"
        >
          {t('drasi.schema-select-source')}
        </div>
      {/if}
    </div>
  </section>
  <details class="rounded-lg border border-primary p-4">
    <summary class="cursor-pointer text-sm font-medium"
      >{t('drasi.query-options')}</summary
    >
    <div class="mt-4 flex flex-col gap-4">
      <p class="text-sm text-secondary">
        {t('drasi.query-options-description')}
      </p>
      {#each refs as ref, index (ref.id)}
        <Input
          id={`query-source-revision-${index}`}
          label={`${ref.id}: ${t('drasi.pinned-revision')}`}
          value={ref.revision ?? ''}
          disabled={busy || disabled}
          oninput={(event) => {
            refs = refs.map((item, i) =>
              i === index
                ? { ...item, revision: event.currentTarget.value }
                : item,
            );
            clearResults();
          }}
          required
        />
      {/each}
      <label class="flex flex-col gap-2" for="query-language">
        {t('drasi.language')}
        <select
          id="query-language"
          class="rounded border border-primary bg-background-primary p-2"
          bind:value={language}
          disabled={busy || disabled}
          onchange={clearResults}
        >
          {#each capabilities.queryLanguages ?? [] as item (item)}<option
              value={item}>{item}</option
            >{/each}
        </select>
      </label>
      <label class="flex flex-col gap-2" for="query-state-store">
        {t('drasi.state-store')}
        <select
          id="query-state-store"
          class="rounded border border-primary bg-background-primary p-2"
          bind:value={stateStore}
          disabled={busy || disabled}
          onchange={clearResults}
        >
          {#each capabilities.stateStores ?? [] as item (item)}<option
              value={item}>{item}</option
            >{/each}
        </select>
      </label>
    </div>
  </details>
  {#if canPreview && capabilities.maxPreviewRows}
    <Input
      id="query-preview-limit"
      label={t('drasi.preview-limit')}
      type="number"
      min="1"
      max={Math.min(200, capabilities.maxPreviewRows ?? 0)}
      bind:value={limit}
      disabled={busy || !canPreview}
    />
  {:else}
    <p class="text-sm text-secondary">{t('drasi.preview-unavailable')}</p>
  {/if}
  <div class="flex flex-wrap gap-3">
    <Button type="submit" disabled={busy || disabled}>{t('drasi.save')}</Button>
    <Button
      colorScheme="secondary"
      disabled={busy || !canValidate}
      onclick={() =>
        run(async () => {
          validation = await onvalidate(spec());
        })}>{t('drasi.validate')}</Button
    >
    <Button
      colorScheme="secondary"
      disabled={busy || !canPreview || !capabilities.maxPreviewRows}
      onclick={() =>
        run(async () => {
          const rows = z.coerce
            .number()
            .int()
            .min(1)
            .max(Math.min(200, capabilities.maxPreviewRows ?? 0))
            .parse(limit);
          preview = await onpreview(spec(), rows);
        })}>{t('drasi.preview')}</Button
    >
  </div>
  {#if failure}<Alert intent="error">{failure}</Alert>{/if}
  {#if validation}
    <Alert intent={validation.valid ? 'success' : 'error'}
      >{validation.valid ? t('drasi.query-valid') : t('drasi.query-invalid')}
      {#each validation.diagnostics ?? [] as diagnostic, i (i)}<p>
          {diagnostic.field}: {diagnostic.message}
        </p>{/each}
    </Alert>
  {/if}
  {#if preview}
    <section aria-label={t('drasi.results')} class="flex flex-col gap-3">
      <p class="text-sm">{t('drasi.preview-description')}</p>
      <p>{t('drasi.updated-at')}: {preview.observedAt ?? t('drasi.unknown')}</p>
      <pre
        class="overflow-auto rounded bg-surface-primary p-4 text-xs">{JSON.stringify(
          preview.rows,
          null,
          2,
        )}</pre>
      {#if preview.truncated}<p>{t('drasi.truncated')}</p>{/if}
    </section>
  {/if}
</form>
