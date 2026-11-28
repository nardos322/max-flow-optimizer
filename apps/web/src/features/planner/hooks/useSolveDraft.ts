import { solveDraft } from '../../../lib/api.js';
import { useAppDispatch, useAppState } from '../../../state/appState.js';
import type { ApiErrorDetails } from '../../../types.js';

export function useSolveDraft() {
  const state = useAppState();
  const dispatch = useAppDispatch();

  const runSolve = async () => {
    const solveId = Symbol();
    dispatch({ type: 'beginSolve', solveId });

    try {
      const result = await solveDraft(state.instanceDraft, state.optimizationObjective);
      dispatch({ type: 'solveSuccess', solveId, result });
    } catch (error) {
      dispatch({
        type: 'solveError',
        solveId,
        error: isApiErrorDetails(error)
          ? error
          : {
              requestId: 'client',
              timestamp: new Date().toISOString(),
              code: 'INTERNAL_ERROR',
              message: 'Unexpected client error.'
            }
      });
    }
  };

  return { runSolve };
}

function isApiErrorDetails(error: unknown): error is ApiErrorDetails {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error &&
    'requestId' in error &&
    'timestamp' in error
  );
}
