import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { SearchState } from '../SearchState/SearchState.ts'

export const isEqual = (oldState: SearchState, newState: SearchState): boolean => {
  if (oldState.focusContextVersion !== newState.focusContextVersion) {
    return false
  }
  if (newState.focus === WhenExpression.FocusSearchResults) {
    // While the list is blurred, another view owns the focus context. The context
    // must be published again when the list regains focus, even though focus is unchanged.
    return !newState.listFocused || (oldState.listFocused && oldState.focus === newState.focus)
  }
  return oldState.focus === newState.focus && oldState.focused === newState.focused
}
