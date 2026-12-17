import type { SearchState } from '../SearchState/SearchState.ts'
import * as SearchViewStates from '../SearchViewStates/SearchViewStates.ts'

// The new state comes from the renderer, so it is validated at runtime.
const applyComponentState = (currentState: SearchState, state: unknown): SearchState => {
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    throw new TypeError('Text Search state must be an object')
  }
  const newState = state as SearchState
  const { uid } = newState
  const { uid: currentUid } = currentState
  if (uid !== currentUid) {
    throw new Error(`Text Search state uid must remain ${currentUid}`)
  }
  return newState
}

export const setComponentState = SearchViewStates.wrapCommand(applyComponentState)
