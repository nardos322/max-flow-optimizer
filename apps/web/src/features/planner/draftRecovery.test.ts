import { describe, expect, it } from 'vitest';

import { FIXTURE_DRAFT } from '../../lib/fixture.js';
import { getDraftIssue } from '../draft/index.js';
import { getDraftRecovery } from './draftRecovery.js';

describe('planner validation recovery', () => {
  it('opens the date editor for the period that needs a date', () => {
    const draft = {
      ...FIXTURE_DRAFT,
      periods: [...FIXTURE_DRAFT.periods, { id: 'invierno', dayIds: [] }]
    };
    const issue = getDraftIssue(draft);
    expect(issue && getDraftRecovery(issue, draft)?.target).toEqual({
      kind: 'day', id: null, fixedPeriodId: 'invierno'
    });
  });

  it('preserves the original period ID when correcting an invalid name', () => {
    const [first, ...others] = FIXTURE_DRAFT.periods;
    const draft = { ...FIXTURE_DRAFT, periods: [{ ...first, id: '' }, ...others] };
    const issue = getDraftIssue(draft);
    expect(issue && getDraftRecovery(issue, draft)?.target).toEqual({ kind: 'period', id: '' });
  });

  it('opens the unassigned day identified by domain validation', () => {
    const draft = {
      ...FIXTURE_DRAFT,
      days: [...FIXTURE_DRAFT.days, { id: 'extra', date: '2027-02-08' }]
    };
    const issue = getDraftIssue(draft);
    expect(issue && getDraftRecovery(issue, draft)?.target).toEqual({ kind: 'day', id: 'extra' });
  });
});
