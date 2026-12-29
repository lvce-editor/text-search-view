import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as ApplyCollapsedPaths from '../ApplyCollapsedPaths/ApplyCollapsedPaths.ts'
import * as GetParentIndex from '../GetParentIndex/GetParentIndex.ts'
import * as ListFocusIndex from '../ListFocusIndex/ListFocusIndex.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'

export const expandCurrent = async (state: SearchState): Promise<SearchState> => {
  const { collapsedPaths, focusedIndex, listFocusedIndex, listItems } = state
  const actualIndex = focusedIndex === -1 ? listFocusedIndex : focusedIndex
  if (actualIndex === -1) {
    return state
  }
  // The index can be stale or come from the renderer, so the lookup can miss.
  const item = listItems[actualIndex] as SearchResult | undefined
  if (!item || item.type !== TextSearchResultType.File) {
    return state
  }
  const collapsedIndex = collapsedPaths.indexOf(item.text)
  if (collapsedIndex === -1) {
    const childIndex = actualIndex + 1
    if (childIndex >= listItems.length || GetParentIndex.getParentIndex(listItems, childIndex) !== actualIndex) {
      return state
    }
    return ListFocusIndex.focusIndex(state, childIndex)
  }
  return ApplyCollapsedPaths.applyCollapsedPaths(state, collapsedPaths.toSpliced(collapsedIndex, 1), actualIndex)
}
