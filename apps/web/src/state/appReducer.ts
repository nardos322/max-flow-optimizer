import { createEmptyDraft, FIXTURE_DRAFT, INFEASIBLE_FIXTURE_DRAFT } from '../lib/fixture.js';
import { sortDraft } from '../features/draft/index.js';
import type { AppState, InstanceDraft } from '../types.js';
import type { AppAction } from './appActions.js';
import {
  deleteDay,
  deleteMedic,
  deletePeriod,
  replaceDraft,
  setInstanceMeta,
  toggleAvailability,
  upsertDay,
  upsertMedic,
  upsertPeriod
} from './draftMutations.js';

export const initialAppState: AppState = {
  activeSection: 'periods',
  requestedEditor: null,
  availabilityReviewPeriodId: null,
  availabilityReviewDayId: null,
  instanceDraft: createEmptyDraft(),
  lastSolveResult: null,
  lastSolveError: null,
  activeSolveId: null,
  optimizationObjective: 'none',
  runsList: null,
  selectedRun: null,
  isLoadingRuns: false,
  runsError: null,
  runsFilterStatus: 'all',
  runsOffset: 0
};

export function appStateReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'setActiveSection':
      return {
        ...state,
        activeSection: action.section,
        requestedEditor: null,
        availabilityReviewPeriodId: null,
        availabilityReviewDayId: null
      };
    case 'openDraftEditor':
      return {
        ...state,
        activeSection: action.editor.kind === 'medic' ? 'medics' : 'periods',
        availabilityReviewPeriodId: null,
        availabilityReviewDayId: null,
        requestedEditor: action.editor
      };
    case 'draftEditorOpened':
      return { ...state, requestedEditor: null };
    case 'reviewAvailability':
      return { ...state, activeSection: 'medics', availabilityReviewPeriodId: action.periodId, availabilityReviewDayId: action.dayId ?? null };
    case 'loadFixture':
      return resetSolveState(
        { ...state, availabilityReviewPeriodId: null, availabilityReviewDayId: null },
        action.variant === 'infeasible' ? INFEASIBLE_FIXTURE_DRAFT : FIXTURE_DRAFT
      );
    case 'setAvailability':
      return resetSolveState(state, replaceDraft({ ...state.instanceDraft, availability: action.availability }));
    case 'replaceDraft':
      return resetSolveState({ ...state, availabilityReviewPeriodId: null, availabilityReviewDayId: null }, replaceDraft(action.draft));
    case 'setInstanceMeta':
      return resetSolveState(state, setInstanceMeta(state.instanceDraft, action.patch));
    case 'upsertPeriod':
      return resetSolveState(state, upsertPeriod(state.instanceDraft, action.period, action.previousId));
    case 'deletePeriod':
      return resetSolveState(state, deletePeriod(state.instanceDraft, action.periodId));
    case 'upsertDay':
      return resetSolveState(state, upsertDay(state.instanceDraft, action.day, action.periodId));
    case 'deleteDay':
      return resetSolveState(state, deleteDay(state.instanceDraft, action.dayId));
    case 'upsertMedic':
      return resetSolveState(state, upsertMedic(state.instanceDraft, action.medic));
    case 'deleteMedic':
      return resetSolveState(state, deleteMedic(state.instanceDraft, action.medicId));
    case 'toggleAvailability':
      return resetSolveState(state, toggleAvailability(state.instanceDraft, action.medicId, action.dayId));
    case 'setOptimizationObjective':
      return {
        ...state,
        optimizationObjective: action.objective,
        activeSolveId: null,
        lastSolveResult: null,
        lastSolveError: null
      };
    case 'beginSolve':
      return {
        ...state,
        activeSolveId: action.solveId,
        lastSolveError: null
      };
    case 'solveSuccess':
      if (state.activeSolveId !== action.solveId) return state;
      return {
        ...state,
        activeSolveId: null,
        lastSolveResult: action.result,
        lastSolveError: null,
        instanceDraft: sortDraft(state.instanceDraft)
      };
    case 'solveError':
      if (state.activeSolveId !== action.solveId) return state;
      return {
        ...state,
        activeSolveId: null,
        lastSolveError: action.error
      };
    case 'beginLoadRuns':
      return {
        ...state,
        isLoadingRuns: true,
        runsError: null
      };
    case 'loadRunsSuccess':
      return {
        ...state,
        isLoadingRuns: false,
        runsList: action.result,
        runsError: null
      };
    case 'loadRunsError':
      return {
        ...state,
        isLoadingRuns: false,
        runsError: action.error
      };
    case 'selectRun':
      return {
        ...state,
        selectedRun: action.run,
        runsError: null
      };
    case 'clearSelectedRun':
      return {
        ...state,
        selectedRun: null
      };
    case 'setRunsFilterStatus':
      return {
        ...state,
        runsFilterStatus: action.status,
        runsOffset: 0
      };
    case 'setRunsOffset':
      return {
        ...state,
        runsOffset: Math.max(0, action.offset)
      };
    case 'restoreRunDraft':
      return {
        ...resetSolveState(state, replaceDraft(action.run.input)),
        activeSection: 'planner',
        availabilityReviewPeriodId: null,
        availabilityReviewDayId: null,
        optimizationObjective: action.run.input.optimization?.objective ?? 'none',
        selectedRun: action.run
      };
    default:
      return state;
  }
}

function resetSolveState(state: AppState, instanceDraft: InstanceDraft): AppState {
  return {
    ...state,
    instanceDraft,
    activeSolveId: null,
    lastSolveResult: null,
    lastSolveError: null
  };
}
