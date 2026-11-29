import type { InstanceDraft } from '../types.js';
import { SolveRequestSchema } from '@maxflow/contracts/v1/schemas';

import feasibleExample from '../../../../packages/test-data/input/tiny-feasible.json';
import infeasibleExample from '../../../../packages/test-data/input/tiny-infeasible-availability.json';

export const FIXTURE_DRAFT: InstanceDraft = feasibleExample;
export const INFEASIBLE_FIXTURE_DRAFT: InstanceDraft = infeasibleExample;

export function createEmptyDraft(): InstanceDraft {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const suffix = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return {
    instanceId: `draft-${suffix}`,
    maxDaysPerMedic: 1,
    periods: [],
    days: [],
    medics: [],
    availability: []
  };
}

export async function parseDraftFile(file: File): Promise<InstanceDraft> {
  const rawText = await file.text();
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('The selected file is not valid JSON.');
  }

  const result = SolveRequestSchema.safeParse(parsed);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const path = firstIssue?.path.length ? ` (${firstIssue.path.join('.')})` : '';
    throw new Error(`${firstIssue?.message ?? 'The selected file is not a valid solve request.'}${path}`);
  }

  return result.data;
}
