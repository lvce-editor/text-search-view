import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as ApplyCollapsedPaths from '../ApplyCollapsedPaths/ApplyCollapsedPaths.ts'
import * as GetParentIndex from '../GetParentIndex/GetParentIndex.ts'
import * as ListFocusIndex from '../ListFocusIndex/ListFocusIndex.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'

export const collapseCurrent = async (state: SearchState): Promise<SearchState> => {
  const { collapsedPaths, focusedIndex, listFocusedIndex, listItems } = state
  const actualIndex = focusedIndex === -1 ? listFocusedIndex : focusedIndex
  if (actualIndex === -1) {
    return state
  }
  // The index can be stale or come from the renderer, so the lookup can miss.
  const item = listItems[actualIndex] as SearchResult | undefined
  if (!item) {
    return state
  }
  if (item.type !== TextSearchResultType.File || collapsedPaths.includes(item.text)) {
    const parentIndex = GetParentIndex.getParentIndex(listItems, actualIndex)
    if (parentIndex === -1) {
      return state
    }
    return ListFocusIndex.focusIndex(state, parentIndex)
  }
  return ApplyCollapsedPaths.applyCollapsedPaths(state, [...collapsedPaths, item.text], actualIndex)
}
