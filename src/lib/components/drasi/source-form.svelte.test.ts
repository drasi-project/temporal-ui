import { flushSync, mount, unmount } from 'svelte';
import { afterEach, expect, it, vi } from 'vitest';

import SourceForm from './source-form.svelte';

let component: ReturnType<typeof mount> | undefined;

afterEach(async () => {
  if (component) await unmount(component);
  document.body.innerHTML = '';
});

it('keeps canonical schema help collapsed so builtin source creation stays compact', async () => {
  const target = document.createElement('div');
  document.body.appendChild(target);
  const onsubmit = vi.fn().mockResolvedValue(undefined);
  component = mount(SourceForm, {
    target,
    props: {
      installations: [],
      temporalEnabled: true,
      externalEnabled: false,
      disabled: false,
      onsubmit,
    },
  });
  flushSync();
  expect(
    target.querySelector<HTMLDetailsElement>('[data-testid=graph-schema]')
      ?.open,
  ).toBe(false);
  expect(target.textContent).toContain('Graph-data schema');
  const id = target.querySelector<HTMLInputElement>('#source-id');
  if (!id) throw new Error('Missing source ID input');
  id.value = 'execution-state';
  id.dispatchEvent(new Event('input', { bubbles: true }));
  flushSync();
  const save = target.querySelector<HTMLButtonElement>('button[type=submit]');
  expect(save?.disabled).toBe(false);
  target
    .querySelector('form')
    ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await vi.waitFor(() =>
    expect(onsubmit).toHaveBeenCalledWith('execution-state', {
      kind: { $case: 'temporal', value: {} },
    }),
  );
});
