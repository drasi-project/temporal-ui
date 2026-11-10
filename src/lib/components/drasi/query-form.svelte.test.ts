import type { QuerySpec } from '@drasi-project/temporal-watch-contracts/v1';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

import QueryForm from './query-form.svelte';

let component: ReturnType<typeof mount> | undefined;
const render = (disabled = false, initial?: QuerySpec) => {
  const target = document.createElement('div');
  document.body.appendChild(target);
  const onsubmit = vi
    .fn<(id: string, spec: QuerySpec) => Promise<void>>()
    .mockResolvedValue(undefined);
  component = mount(QueryForm, {
    target,
    props: {
      initial,
      initialSource: { id: 'execution-state', revision: '7' },
      sources: [
        {
          id: 'execution-state',
          revision: '7',
          spec: { kind: { $case: 'temporal', value: {} } },
        },
      ],
      capabilities: { queryLanguages: ['cypher'], stateStores: ['persistent'] },
      disabled,
      canValidate: false,
      canPreview: false,
      onsubmit,
      onvalidate: vi.fn(),
      onpreview: vi.fn(),
    },
  });
  flushSync();
  return { target, onsubmit };
};
const input = (target: HTMLElement, selector: string, value: string) => {
  const field = target.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    selector,
  );
  if (!field) throw new Error(`Missing ${selector}`);
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
};
const click = (target: HTMLElement, text: string) => {
  const button = [...target.querySelectorAll('button')].find(
    (item) => item.textContent?.trim() === text,
  );
  if (!button) throw new Error(`Missing ${text}`);
  button.click();
  flushSync();
};
afterEach(() => {
  if (component) unmount(component);
  document.body.innerHTML = '';
});

describe('source-first query editor', () => {
  it('keeps the validated source revision and submits the explicit generic starter', async () => {
    const { target, onsubmit } = render();
    expect(
      target.querySelector<HTMLInputElement>('#query-source-execution-state')
        ?.checked,
    ).toBe(true);
    input(target, '#query-id', 'identities');
    click(target, 'Workflow identities');
    expect(target.textContent).toContain('Graph-data schema');
    expect(
      target.querySelector<HTMLDetailsElement>('[data-testid=graph-schema]')
        ?.open,
    ).toBe(false);
    expect(target.textContent).toContain('scope the query by workflow type');
    expect(target.textContent).toContain('Live preview is not available');
    target
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(onsubmit).toHaveBeenCalledOnce());
    expect(onsubmit.mock.calls[0][1].sources).toEqual([
      { id: 'execution-state', revision: '7' },
    ]);
    expect(onsubmit.mock.calls[0][1].text).toContain('w.workflow_id');
  });
  it('does not silently replace an edited expression when a starter is selected', () => {
    const { target } = render();
    input(target, '#query-text', 'MATCH (n) RETURN n');
    click(target, 'Completed workflows');
    expect(
      target.querySelector<HTMLTextAreaElement>('#query-text')?.value,
    ).toBe('MATCH (n) RETURN n');
    click(target, 'Keep my query');
    expect(
      target.querySelector<HTMLTextAreaElement>('#query-text')?.value,
    ).toBe('MATCH (n) RETURN n');
    click(target, 'Completed workflows');
    click(target, 'Replace query text');
    expect(
      target.querySelector<HTMLTextAreaElement>('#query-text')?.value,
    ).toContain("w.data.status = 'Completed'");
  });
  it('preserves older saved pins instead of silently selecting the latest source', () => {
    const { target } = render(false, {
      language: 'cypher',
      text: 'MATCH (n) RETURN n',
      stateStore: 'persistent',
      sources: [{ id: 'execution-state', revision: '3' }],
    });
    expect(
      target.querySelector<HTMLInputElement>('#query-source-revision-0')?.value,
    ).toBe('3');
    expect(target.textContent).toContain('No schema is inferred');
  });
  it('keeps schema help readable with every mutation disabled', () => {
    const { target, onsubmit } = render(true);
    expect(
      target.querySelector<HTMLButtonElement>('button[type=submit]')?.disabled,
    ).toBe(true);
    expect(target.textContent).toContain('Graph-data schema');
    target
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(onsubmit).not.toHaveBeenCalled();
  });
});
