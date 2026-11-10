import { describe, expect, it } from 'vitest';

import { resolveResourceHandoff, temporalQueryStarters } from './authoring';
import { temporalGraphSchema } from './graph-schema';

const keys = { id: 'sourceId', revision: 'sourceRevision' };
const sources = [{ id: 'state', revision: '9007199254740993' }];

describe('revision-aware authoring', () => {
  it('selects only the exact authorized returned ID and uint64 revision', () => {
    const result = resolveResourceHandoff(
      new URLSearchParams({
        sourceId: 'state',
        sourceRevision: '9007199254740993',
      }),
      sources,
      keys,
    );
    expect(result).toEqual({ kind: 'ready', ref: sources[0] });
  });
  it('does not substitute the current revision for stale, missing or malformed links', () => {
    expect(
      resolveResourceHandoff(new URLSearchParams(), sources, keys),
    ).toEqual({ kind: 'none' });
    for (const [sourceId, sourceRevision, kind] of [
      ['state', '1', 'stale'],
      ['other', '1', 'missing'],
      ['state', '0', 'invalid'],
      ['../state', '1', 'invalid'],
    ]) {
      expect(
        resolveResourceHandoff(
          new URLSearchParams({ sourceId, sourceRevision }),
          sources,
          keys,
        ),
      ).toEqual({ kind });
    }
    expect(
      resolveResourceHandoff(
        new URLSearchParams({ sourceId: 'state' }),
        sources,
        keys,
      ),
    ).toEqual({ kind: 'invalid' });
  });
  it('uses the canonical case-sensitive status and field paths in generic starters', () => {
    const workflow = temporalGraphSchema.nodes.find(
      (node) => node.label === 'Workflow',
    );
    expect(
      workflow?.fields.find((field) => field.path === 'data.status')?.enum,
    ).toContain('Completed');
    expect(temporalQueryStarters[1].expression).toContain(
      "w.data.status = 'Completed'",
    );
    const activity = temporalGraphSchema.nodes.find(
      (node) => node.label === 'Activity',
    );
    expect(activity?.fields.map((field) => field.path)).toContain('data.id');
    expect(temporalQueryStarters[2].expression).toContain('a.data.id');
    expect(
      temporalGraphSchema.relationships.map(
        (relationship) => relationship.label,
      ),
    ).toContain('HAS_ACTIVITY');
    for (const starter of temporalQueryStarters)
      expect(starter.expression).not.toMatch(
        /ui-producer|ui-result|workflow_id\s*=/,
      );
  });
});
