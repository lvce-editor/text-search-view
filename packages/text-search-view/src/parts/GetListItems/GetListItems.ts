import type { SearchResult } from '../SearchResult/SearchResult.ts'
import * as CreateListItems from '../CreateListItems/CreateListItems.ts'
import * as GetTreeListItems from '../GetTreeListItems/GetTreeListItems.ts'
import * as ViewMode from '../ViewMode/ViewMode.ts'

export const getListItems = (items: readonly SearchResult[], viewMode: number): readonly SearchResult[] => {
  if (viewMode === ViewMode.Tree) {
    return GetTreeListItems.getTreeListItems(items)
  }
  return CreateListItems.createListItems(items)
}
