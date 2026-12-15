import type { SearchState } from '../SearchState/SearchState.ts'
import { writeText } from '../ClipBoard/ClipBoard.ts'
import * as ViewMode from '../ViewMode/ViewMode.ts'

export const copy = async (state: SearchState): Promise<SearchState> => {
  const { focusedIndex, items, listItems, viewMode } = state
  if (focusedIndex === -1) {
    return state
  }
  const item = viewMode === ViewMode.Tree ? listItems[focusedIndex] : items[focusedIndex]
  if (!item) {
    return state
  }
  await writeText(item.text)
  return state
}
