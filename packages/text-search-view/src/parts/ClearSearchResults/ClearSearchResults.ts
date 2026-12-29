import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as InputSource from '../InputSource/InputSource.ts'
import * as SearchMessageHeight from '../SearchMessageHeight/SearchMessageHeight.ts'

export const clearSearchResults = (state: SearchState): SearchState => {
  const { headerHeight: oldHeaderHeight, messageHeight: oldMessageHeight } = state
  const headerHeight = oldHeaderHeight + SearchMessageHeight.Minimum - oldMessageHeight
  return {
    ...state,
    fileCount: 0,
    focus: WhenExpression.FocusSearchInput,
    focusedIndex: -1,
    focusSource: InputSource.Script,
    headerHeight,
    inputSource: InputSource.Script,
    items: [],
    limitHit: false,
    limitHitWarning: '',
    listFocusedIndex: -1,
    listItems: [],
    matchCount: 0,
    maxLineY: 0,
    message: '',
    messageHeight: SearchMessageHeight.Minimum,
    minLineY: 0,
    replacement: '',
    // Clearing invalidates any search still in flight: results and completions
    // are accepted only when their searchId matches the active one.
    searchId: '',
    searchInputErrorMessage: '',
    searchResults: [],
    value: '',
  }
}
