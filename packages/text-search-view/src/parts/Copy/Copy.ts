import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import { writeText } from '../ClipBoard/ClipBoard.ts'
import { getItemsIndex } from '../GetItemsIndex/GetItemsIndex.ts'
import * as ViewMode from '../ViewMode/ViewMode.ts'

export const copy = async (state: SearchState): Promise<SearchState> => {
  const { collapsedPaths, focusedIndex, items, listItems, viewMode } = state
  if (focusedIndex === -1) {
    return state
  }
  // The index can be stale or come from the renderer, so the lookup can miss.
  const itemsIndex = getItemsIndex(items, listItems, viewMode, focusedIndex, collapsedPaths)
  const item = (viewMode === ViewMode.Tree ? listItems[focusedIndex] : items[itemsIndex]) as SearchResult | undefined
  if (!item) {
    return state
  }
  await writeText(item.text)
  return state
}
