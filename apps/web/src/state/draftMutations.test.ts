import { describe, expect, it } from 'vitest';

import { FIXTURE_DRAFT } from '../lib/fixture.js';
import { deletePeriod, deleteMedic, toggleAvailability, upsertDay, upsertPeriod } from './draftMutations.js';

describe('draftMutations', () => {
  it('moves a day to a single period when upserting a day', () => {
    const nextDraft = upsertDay(FIXTURE_DRAFT, { id: 'd2', date: '2026-01-02' }, 'p2');

    expect(nextDraft.periods.find((period) => period.id === 'p1')?.dayIds).toEqual(['d1']);
    expect(nextDraft.periods.find((period) => period.id === 'p2')?.dayIds).toEqual(['d2', 'd3']);
  });

  it('removes duplicate day assignments when upserting a period', () => {
    const nextDraft = upsertPeriod(FIXTURE_DRAFT, { id: 'p2', dayIds: ['d1', 'd1', 'd3'] });

    expect(nextDraft.periods.find((period) => period.id === 'p1')?.dayIds).toEqual(['d2']);
    expect(nextDraft.periods.find((period) => period.id === 'p2')?.dayIds).toEqual(['d1', 'd3']);
  });

  it('toggles availability without touching other medics', () => {
    const removedDraft = toggleAvailability(FIXTURE_DRAFT, 'm1', 'd1');
    const restoredDraft = toggleAvailability(removedDraft, 'm1', 'd1');

    expect(removedDraft.availability).not.toContainEqual({ medicId: 'm1', dayId: 'd1' });
    expect(removedDraft.availability).toContainEqual({ medicId: 'm2', dayId: 'd2' });
    expect(restoredDraft.availability).toContainEqual({ medicId: 'm1', dayId: 'd1' });
  });

  it('renames a period and preserves the assigned days and availability', () => {
    const period = { ...FIXTURE_DRAFT.periods[0], id: 'Carnaval' };
    const result = upsertPeriod(FIXTURE_DRAFT, period, 'p1');
    expect(result.periods).toHaveLength(2);
    expect(result.periods).toContainEqual(period);
    expect(result.periods.some((item) => item.id === 'p1')).toBe(false);
    expect(result.availability).toEqual(FIXTURE_DRAFT.availability);
    expect(upsertPeriod(FIXTURE_DRAFT, { ...period, id: 'p2' }, 'p1')).toBe(FIXTURE_DRAFT);
  });

  it('deletes a period with its dates and their availability', () => {
    const result = deletePeriod(FIXTURE_DRAFT, 'p1');
    expect(result.periods.map((period) => period.id)).toEqual(['p2']);
    expect(result.days.map((day) => day.id)).toEqual(['d3']);
    expect(result.availability).toEqual([{ medicId: 'm1', dayId: 'd3' }]);
  });

  it('deletes medic availability when deleting a medic', () => {
    const nextDraft = deleteMedic(FIXTURE_DRAFT, 'm1');

    expect(nextDraft.medics.map((medic) => medic.id)).toEqual(['m2']);
    expect(nextDraft.availability).toEqual([{ medicId: 'm2', dayId: 'd2' }]);
  });
});
