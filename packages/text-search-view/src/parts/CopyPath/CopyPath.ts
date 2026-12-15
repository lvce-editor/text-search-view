import type { SearchState } from '../SearchState/SearchState.ts'
import { writeText } from '../ClipBoard/ClipBoard.ts'
import * as ViewMode from '../ViewMode/ViewMode.ts'

export const copyPath = async (state: SearchState): Promise<SearchState> => {
  const { focusedIndex, items, listFocusedIndex, listItems, viewMode } = state
  const actualIndex = focusedIndex === -1 ? listFocusedIndex : focusedIndex
  if (actualIndex === -1) {
    return state
  }
  const item = viewMode === ViewMode.Tree ? listItems[actualIndex] : items[actualIndex]
  if (!item) {
    return state
  }
  await writeText(item.text)
  return state
}
