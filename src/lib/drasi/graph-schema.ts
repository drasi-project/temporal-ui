import schema from '@drasi-project/temporal-watch-contracts/temporal-execution-state';
import { z } from 'zod';

const field = z.object({
  path: z.string().min(1),
  type: z.enum(['string', 'integer', 'boolean', 'object', 'json']),
  optional: z.boolean(),
  description: z.string(),
  format: z.literal('date-time').optional(),
  enum: z.array(z.string()).optional(),
  definition: z.string().optional(),
});

export const temporalGraphSchema = z
  .object({
    apiVersion: z.literal('v1'),
    schemaVersion: z.literal(1),
    title: z.string(),
    description: z.string(),
    identityFields: z.array(field),
    nodes: z
      .array(
        z.object({
          label: z.string().min(1),
          description: z.string(),
          fields: z.array(field),
        }),
      )
      .min(1),
    relationships: z.array(
      z.object({
        label: z.string(),
        from: z.string(),
        to: z.string(),
        description: z.string(),
      }),
    ),
    definitions: z.record(
      z.string(),
      z.object({
        description: z.string(),
        fields: z.array(field),
      }),
    ),
    notes: z.array(z.string()),
  })
  .parse(schema);
