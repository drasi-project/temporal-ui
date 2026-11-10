import type {
  ResourceRef,
  Source,
} from '@drasi-project/temporal-watch-contracts/v1';

import { resourceIdSchema, revisionSchema } from './forms';

export type SourceHandoff =
  | { kind: 'none' }
  | { kind: 'invalid' | 'missing' | 'stale' }
  | { kind: 'ready'; ref: ResourceRef };

export const resolveResourceHandoff = (
  params: URLSearchParams,
  resources: Pick<Source, 'id' | 'revision'>[],
  keys: { id: string; revision: string },
): SourceHandoff => {
  const id = params.get(keys.id);
  const revision = params.get(keys.revision);
  if (id === null && revision === null) return { kind: 'none' };
  if (
    !resourceIdSchema.safeParse(id).success ||
    !revisionSchema.safeParse(revision).success
  )
    return { kind: 'invalid' };
  const source = resources.find((item) => item.id === id);
  if (!source) return { kind: 'missing' };
  if (source.revision !== revision) return { kind: 'stale' };
  return { kind: 'ready', ref: { id: source.id, revision: source.revision } };
};

export const temporalQueryStarters = [
  {
    id: 'workflow-identities',
    expression:
      'MATCH (w:Workflow)\nRETURN w.workflow_id AS workflow_id, w.run_id AS run_id',
  },
  {
    id: 'completed-workflows',
    expression:
      "MATCH (w:Workflow)\nWHERE w.data.status = 'Completed'\nRETURN w.workflow_id AS workflow_id, w.run_id AS run_id, w.data.type AS workflow_type",
  },
  {
    id: 'workflow-activities',
    expression:
      'MATCH (w:Workflow)-[:HAS_ACTIVITY]->(a:Activity)\nRETURN w.workflow_id AS workflow_id, a.data.id AS activity_id',
  },
] as const;
