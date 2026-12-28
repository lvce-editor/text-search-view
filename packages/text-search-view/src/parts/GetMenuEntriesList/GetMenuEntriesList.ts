import { TextSearchResultType } from '@lvce-editor/constants'
import type { ContextMenuPropsList } from '../ContextMenuProps/ContextMenuProps.ts'
import type { MenuEntry } from '../MenuEntry/MenuEntry.ts'
import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import { getItemsIndex } from '../GetItemsIndex/GetItemsIndex.ts'
import { getMenuEntriesFile } from '../GetMenuEntriesFile/GetMenuEntriesFile.ts'
import { getMenuEntriesMatch } from '../GetMenuEntriesMatch/GetMenuEntriesMatch.ts'
import * as ViewMode from '../ViewMode/ViewMode.ts'

export const getMenuEntriesList = (state: SearchState, props: ContextMenuPropsList): readonly MenuEntry[] => {
  const { collapsedPaths, items, listItems, viewMode } = state
  const { index } = props
  // The index can be stale or come from the renderer, so the lookup can miss.
  // In list view the index is a rendered row, so it must go through the collapsed groups.
  const itemsIndex = viewMode === ViewMode.Tree ? index : getItemsIndex(items, listItems, viewMode, index, collapsedPaths)
  const item = items[itemsIndex] as SearchResult | undefined
  if (!item) {
    return []
  }
  if (item.type === TextSearchResultType.Match) {
    return getMenuEntriesMatch(state, props)
  }
  if (item.type === TextSearchResultType.File) {
    return getMenuEntriesFile(state, props)
  }
  return []
}
