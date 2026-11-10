<script lang="ts">
  import { temporalGraphSchema as schema } from '$lib/drasi/graph-schema';
  import { translate as t } from '$lib/i18n/translate';
  import { Button } from '$lib/io/button';

  let {
    temporal = true,
    expanded = true,
  }: { temporal?: boolean; expanded?: boolean } = $props();
  let label = $state(schema.nodes[0].label);
  const node = $derived(
    schema.nodes.find((item) => item.label === label) ?? schema.nodes[0],
  );
</script>

<details
  open={expanded}
  class="min-w-0 rounded-lg border border-primary bg-surface-primary"
  data-testid="graph-schema"
>
  <summary class="cursor-pointer p-4 font-semibold"
    >{t('drasi.graph-schema')}</summary
  >
  <div class="flex min-w-0 flex-col gap-4 border-t border-primary p-4">
    {#if temporal}
      <p class="text-sm text-secondary">{t('drasi.graph-description')}</p>
      <div
        class="flex flex-wrap gap-2"
        role="group"
        aria-label={t('drasi.graph-labels')}
      >
        {#each schema.nodes as item (item.label)}
          <Button
            size="sm"
            colorScheme={label === item.label ? 'secondary' : 'tertiary'}
            aria-pressed={label === item.label}
            onclick={() => {
              label = item.label;
            }}>{item.label}</Button
          >
        {/each}
      </div>
      <p class="text-sm">{node.description}</p>
      <div class="max-h-96 overflow-auto">
        <table
          class="w-full text-left text-xs"
          aria-label={`${node.label} ${t('drasi.graph-fields')}`}
        >
          <thead class="sticky top-0 bg-surface-primary">
            <tr class="border-b border-primary">
              <th class="p-2 font-medium">{t('drasi.field-path')}</th>
              <th class="p-2 font-medium">{t('drasi.value-type')}</th>
            </tr>
          </thead>
          <tbody>
            {#each [...schema.identityFields, ...node.fields] as field (field.path)}
              <tr class="border-b border-primary align-top">
                <td class="p-2">
                  <code class="break-all font-medium">{field.path}</code>
                  <p class="mt-1 text-secondary">{field.description}</p>
                  {#if field.enum}<p class="mt-2 break-words font-mono">
                      {field.enum.join(' · ')}
                    </p>{/if}
                  {#if field.definition}<p class="mt-1">
                      {t('drasi.map-of')}: {field.definition}
                    </p>{/if}
                </td>
                <td class="p-2">
                  <span>{field.type}</span>
                  <p class="mt-1 text-secondary">
                    {field.optional ? t('drasi.optional') : t('drasi.required')}
                  </p>
                  {#if field.format}<p class="mt-1 text-secondary">
                      RFC3339
                    </p>{/if}
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <details>
        <summary class="cursor-pointer text-sm font-medium"
          >{t('drasi.relationships')}</summary
        >
        <ul class="mt-3 flex flex-col gap-3 text-xs">
          {#each schema.relationships as relationship (relationship.label)}
            <li>
              <code
                >{relationship.from} -[{relationship.label}]-&gt; {relationship.to}</code
              >
              <p class="mt-1 text-secondary">{relationship.description}</p>
            </li>
          {/each}
        </ul>
      </details>
      {#each Object.entries(schema.definitions) as [name, definition] (name)}
        <details>
          <summary class="cursor-pointer text-sm font-medium">{name}</summary>
          <p class="my-3 text-xs">{definition.description}</p>
          {#each definition.fields as field (field.path)}
            <p class="mt-2 break-words text-xs">
              <code>{field.path}</code> · {field.type} · {field.description}
            </p>
            {#if field.enum}<p class="mt-1 break-words font-mono text-xs">
                {field.enum.join(' · ')}
              </p>{/if}
          {/each}
        </details>
      {/each}
      <details>
        <summary class="cursor-pointer text-sm font-medium"
          >{t('drasi.schema-notes')}</summary
        >
        <ul
          class="mt-3 flex list-disc flex-col gap-2 pl-4 text-xs text-secondary"
        >
          {#each schema.notes as note (note)}<li>{note}</li>{/each}
        </ul>
      </details>
      <p class="text-xs text-secondary">
        {t('drasi.schema-version', { version: schema.schemaVersion })}
      </p>
    {:else}
      <p class="text-sm text-secondary">
        {t('drasi.external-graph-unavailable')}
      </p>
    {/if}
  </div>
</details>
