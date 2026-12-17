import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as SelectIndexFile from '../SelectIndexFile/SelectIndexFile.ts'
import * as SelectIndexPreview from '../SelectIndexPreview/SelectIndexPreview.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'

export const selectCurrent = async (state: SearchState): Promise<SearchState> => {
  const { focusedIndex, listFocusedIndex, listItems } = state
  const actualIndex = focusedIndex === -1 ? listFocusedIndex : focusedIndex
  if (actualIndex === -1) {
    return state
  }
  // The index can be stale or come from the renderer, so the lookup can miss.
  const item = listItems[actualIndex] as SearchResult | undefined
  if (!item) {
    return state
  }
  if (item.type === TextSearchResultType.File) {
    return SelectIndexFile.selectIndexFile(state, item, actualIndex)
  }
  return SelectIndexPreview.selectIndexPreview(state, item, actualIndex, false)
}
