import { describe, expect, it } from 'vitest';

import type { RunDetailV1, RunsListResponseV1 } from '@maxflow/contracts/v1';

import { FIXTURE_DRAFT } from '../lib/fixture.js';
import { appStateReducer, initialAppState } from './appState.js';

const runDetail: RunDetailV1 = {
  runId: 'run-001',
  instanceId: FIXTURE_DRAFT.instanceId,
  createdAt: '2026-07-10T12:00:00.000Z',
  status: 'feasible',
  input: FIXTURE_DRAFT,
  response: {
    runId: 'run-001',
    createdAt: '2026-07-10T12:00:00.000Z',
    instanceId: FIXTURE_DRAFT.instanceId,
    feasible: true,
    requiredFlow: 3,
    maxFlow: 3,
    assignments: [
      { dayId: 'd1', medicId: 'm1', periodId: 'p1' },
      { dayId: 'd2', medicId: 'm2', periodId: 'p1' },
      { dayId: 'd3', medicId: 'm1', periodId: 'p2' }
    ],
    stats: {
      nodes: 13,
      edges: 18,
      runtimeMs: 1
    }
  }
};

describe('appStateReducer', () => {
  it('reviews the affected period without clearing the result until availability changes', () => {
    const solveId = Symbol();
    const draft = appStateReducer(initialAppState, { type: 'loadFixture' });
    const solved = appStateReducer(
      appStateReducer(draft, { type: 'beginSolve', solveId }),
      { type: 'solveSuccess', solveId, result: runDetail.response }
    );
    const review = appStateReducer(solved, { type: 'reviewAvailability', periodId: 'p2' });

    expect(review.activeSection).toBe('medics');
    expect(review.availabilityReviewPeriodId).toBe('p2');
    expect(review.instanceDraft).toBe(solved.instanceDraft);
    expect(review.lastSolveResult).toBe(solved.lastSolveResult);

    const edited = appStateReducer(review, { type: 'toggleAvailability', medicId: 'm2', dayId: 'd3' });

    expect(edited.availabilityReviewPeriodId).toBe('p2');
    expect(edited.lastSolveResult).toBeNull();
    expect(edited.instanceDraft.availability).toContainEqual({ medicId: 'm2', dayId: 'd3' });
    expect(appStateReducer(edited, { type: 'setActiveSection', section: 'planner' }).availabilityReviewPeriodId).toBeNull();
    expect(appStateReducer(edited, { type: 'loadFixture' }).availabilityReviewPeriodId).toBeNull();
  });

  it('ignores old successes and errors after a new draft starts solving', () => {
    const oldSolveId = Symbol();
    const newSolveId = Symbol();
    const pending = appStateReducer(initialAppState, { type: 'beginSolve', solveId: oldSolveId });
    const imported = appStateReducer(pending, { type: 'replaceDraft', draft: FIXTURE_DRAFT });
    const lateSuccess = { type: 'solveSuccess', solveId: oldSolveId, result: runDetail.response } as const;

    expect(appStateReducer(imported, lateSuccess)).toBe(imported);

    const current = appStateReducer(imported, { type: 'beginSolve', solveId: newSolveId });
    expect(appStateReducer(current, lateSuccess)).toBe(current);
    expect(appStateReducer(current, {
      type: 'solveError',
      solveId: oldSolveId,
      error: { requestId: 'old', timestamp: runDetail.createdAt, code: 'INTERNAL_ERROR', message: 'Failed' }
    })).toBe(current);
    expect(appStateReducer(current, { ...lateSuccess, solveId: newSolveId })).toMatchObject({
      activeSolveId: null,
      lastSolveResult: runDetail.response
    });
  });

  it('loads the canonical fixture and clears previous solve state', () => {
    const nextState = appStateReducer(
      {
        ...initialAppState,
        lastSolveError: {
          requestId: 'test',
          timestamp: '2026-04-23T00:00:00.000Z',
          code: 'INVALID_INPUT',
          message: 'broken'
        },
        activeSolveId: Symbol()
      },
      { type: 'loadFixture' }
    );

    expect(nextState.instanceDraft).toEqual(FIXTURE_DRAFT);
    expect(nextState.lastSolveResult).toBeNull();
    expect(nextState.lastSolveError).toBeNull();
    expect(nextState.activeSolveId).toBeNull();
  });

  it('removes related period assignments and availability when deleting a day', () => {
    const seededState = appStateReducer(initialAppState, { type: 'loadFixture' });

    const nextState = appStateReducer(seededState, {
      type: 'deleteDay',
      dayId: 'd1'
    });

    expect(nextState.instanceDraft.days.map((day) => day.id)).toEqual(['d2', 'd3']);
    expect(nextState.instanceDraft.periods.find((period) => period.id === 'p1')?.dayIds).toEqual(['d2']);
    expect(nextState.instanceDraft.availability).toEqual([
      { medicId: 'm1', dayId: 'd3' },
      { medicId: 'm2', dayId: 'd2' }
    ]);
  });

  it('loads the infeasible fixture when requested', () => {
    const nextState = appStateReducer(initialAppState, {
      type: 'loadFixture',
      variant: 'infeasible'
    });

    expect(nextState.instanceDraft.instanceId).toBe('tiny-infeasible-availability');
    expect(nextState.instanceDraft.availability).toEqual([
      { medicId: 'm1', dayId: 'd1' },
      { medicId: 'm2', dayId: 'd2' }
    ]);
  });

  it('reassigns days to a single target period when saving a period', () => {
    const seededState = appStateReducer(initialAppState, { type: 'loadFixture' });

    const nextState = appStateReducer(seededState, {
      type: 'upsertPeriod',
      period: {
        id: 'p2',
        dayIds: ['d2', 'd3']
      }
    });

    expect(nextState.instanceDraft.periods.find((period) => period.id === 'p1')?.dayIds).toEqual(['d1']);
    expect(nextState.instanceDraft.periods.find((period) => period.id === 'p2')?.dayIds).toEqual(['d2', 'd3']);
  });

  it('stores run history list and selection state', () => {
    const runsList: RunsListResponseV1 = {
      items: [
        {
          runId: runDetail.runId,
          instanceId: runDetail.instanceId,
          createdAt: runDetail.createdAt,
          status: runDetail.status,
          feasible: true,
          requiredFlow: 3,
          maxFlow: 3,
          runtimeMs: 1,
          nodes: 13,
          edges: 18,
          inputHash: 'sha256:abc',
          source: 'web-fixture'
        }
      ],
      pagination: {
        limit: 20,
        offset: 0,
        total: 1
      }
    };

    const loadingState = appStateReducer(initialAppState, { type: 'beginLoadRuns' });
    const loadedState = appStateReducer(loadingState, { type: 'loadRunsSuccess', result: runsList });
    const selectedState = appStateReducer(loadedState, { type: 'selectRun', run: runDetail });

    expect(loadingState.isLoadingRuns).toBe(true);
    expect(loadedState.isLoadingRuns).toBe(false);
    expect(loadedState.runsList).toEqual(runsList);
    expect(selectedState.selectedRun).toEqual(runDetail);
  });

  it('resets pagination when changing run status filter', () => {
    const nextState = appStateReducer(
      {
        ...initialAppState,
        runsOffset: 40
      },
      { type: 'setRunsFilterStatus', status: 'infeasible' }
    );

    expect(nextState.runsFilterStatus).toBe('infeasible');
    expect(nextState.runsOffset).toBe(0);
  });

  it('changes optimization objective and clears stale solve state', () => {
    const nextState = appStateReducer(
      {
        ...initialAppState,
        lastSolveResult: runDetail.response,
        activeSolveId: Symbol()
      },
      { type: 'setOptimizationObjective', objective: 'fairness' }
    );

    expect(nextState.optimizationObjective).toBe('fairness');
    expect(nextState.lastSolveResult).toBeNull();
    expect(nextState.lastSolveError).toBeNull();
    expect(nextState.activeSolveId).toBeNull();
  });

  it('restores a selected run as the active draft and clears solve state', () => {
    const nextState = appStateReducer(
      {
        ...initialAppState,
        lastSolveResult: runDetail.response,
        lastSolveError: {
          requestId: 'test',
          timestamp: '2026-07-10T12:00:00.000Z',
          code: 'INVALID_INPUT',
          message: 'broken'
        }
      },
      { type: 'restoreRunDraft', run: runDetail }
    );

    expect(nextState.instanceDraft).toEqual(FIXTURE_DRAFT);
    expect(nextState.lastSolveResult).toBeNull();
    expect(nextState.lastSolveError).toBeNull();
    expect(nextState.activeSection).toBe('planner');
    expect(nextState.selectedRun).toEqual(runDetail);
  });

  it('restores optimization objective from a selected run input', () => {
    const optimizedRun: RunDetailV1 = {
      ...runDetail,
      input: {
        ...FIXTURE_DRAFT,
        optimization: {
          objective: 'fairness'
        }
      }
    };

    const nextState = appStateReducer(initialAppState, { type: 'restoreRunDraft', run: optimizedRun });

    expect(nextState.optimizationObjective).toBe('fairness');
  });
});
