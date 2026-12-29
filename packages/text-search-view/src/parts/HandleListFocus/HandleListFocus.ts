import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as InputSource from '../InputSource/InputSource.ts'

export const handleListFocus = async (state: SearchState): Promise<SearchState> => {
  const { focus, listFocused } = state
  if (listFocused && focus === WhenExpression.FocusSearchResults) {
    return state
  }
  return {
    ...state,
    focus: WhenExpression.FocusSearchResults,
    // The list already has DOM focus, rendering must not focus it again.
    focusSource: InputSource.User,
    listFocused: true,
  }
}
