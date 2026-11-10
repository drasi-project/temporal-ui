import rawSchema from '@drasi-project/temporal-watch-contracts/temporal-execution-state';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';

import { temporalGraphSchema } from '$lib/drasi/graph-schema';

import GraphSchemaPanel from './graph-schema-panel.svelte';

let component: ReturnType<typeof mount> | undefined;
const render = (temporal = true) => {
  const target = document.createElement('div');
  document.body.appendChild(target);
  component = mount(GraphSchemaPanel, { target, props: { temporal } });
  flushSync();
  return target;
};
afterEach(() => {
  if (component) unmount(component);
  document.body.innerHTML = '';
});

describe('shared graph-data reference', () => {
  it('uses the complete packaged reference without maintaining another field inventory', () => {
    expect(temporalGraphSchema).toEqual(rawSchema);
    const target = render();
    for (const node of temporalGraphSchema.nodes) {
      const button = [...target.querySelectorAll('button')].find(
        (item) => item.textContent?.trim() === node.label,
      );
      button?.click();
      flushSync();
      const rows = [...target.querySelectorAll('tbody tr')];
      expect(rows).toHaveLength(
        temporalGraphSchema.identityFields.length + node.fields.length,
      );
      for (const field of [
        ...temporalGraphSchema.identityFields,
        ...node.fields,
      ]) {
        expect(
          rows.some(
            (row) =>
              row.querySelector('code')?.textContent === field.path &&
              row.textContent?.includes(field.type),
          ),
        ).toBe(true);
      }
    }
    expect(target.textContent).toContain(
      'Standalone activities have no workflow-owner edge',
    );
    expect(target.textContent).toContain('SearchAttribute');
    expect(target.textContent).toContain('KeywordList');
  });
  it('does not infer an external graph schema from connection settings', () => {
    const target = render(false);
    expect(target.querySelector('table')).toBeNull();
    expect(target.textContent).toContain(
      'does not supply graph-data documentation',
    );
  });
});
