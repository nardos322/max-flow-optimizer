import { expect, it } from 'vitest';

import perPeriod from '../../../../../packages/test-data/input/tiny-infeasible-per-period.json';
import capacity from '../../../../../packages/test-data/input/tiny-infeasible-capacity.json';
import feasible from '../../../../../packages/test-data/input/tiny-feasible.json';
import { getCoverageLimits } from './coverageLimits.js';

it('distingue el máximo total del límite de una guardia por período', () => {
  const total = getCoverageLimits(capacity);
  expect(total.calendarLimit).toContain('como máximo 2');
  expect(total.periodLimits.size).toBe(0);

  const period = getCoverageLimits(perPeriod);
  expect(period.calendarLimit).toBeNull();
  expect(period.periodLimits.get('p1')).toContain('al menos 1 médico más');
  expect(period.periodAvailableCounts.get('p1')).toBe(1);
  expect(getCoverageLimits(feasible).calendarLimit).toBeNull();
  expect(getCoverageLimits(feasible).periodLimits.size).toBe(0);
});
