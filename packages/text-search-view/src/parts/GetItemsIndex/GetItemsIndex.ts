import type { SearchResult } from '../SearchResult/SearchResult.ts'
import * as GetFilteredResults from '../GetFilteredResults/GetFilteredResults.ts'
import * as Path from '../Path/Path.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'
import * as ViewMode from '../ViewMode/ViewMode.ts'

const isFileRow = (item: SearchResult): boolean => {
  return item.type === TextSearchResultType.File && !item.isDirectory
}

const getFileItemIndex = (items: readonly SearchResult[], path: string): number => {
  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    if (item.type === TextSearchResultType.File && Path.normalizeRelativePath(item.text) === path) {
      return i
    }
  }
  return -1
}

// In list view, rows under collapsed groups are not rendered, so a rendered index maps through the visible rows.
const getListItemsIndex = (items: readonly SearchResult[], listIndex: number, collapsedPaths: readonly string[]): number => {
  if (collapsedPaths.length === 0) {
    return listIndex
  }
  const visibleIndices = GetFilteredResults.getVisibleIndices(items, collapsedPaths)
  if (listIndex < 0 || listIndex >= visibleIndices.length) {
    return -1
  }
  return visibleIndices[listIndex]
}

// Maps an index in the rendered list to the matching index in the flat search results.
// In tree view the rendered list contains folder rows, so indices differ.
// In list view collapsed groups hide rows, so collapsedPaths is needed to map the index.
// Returns -1 for folder rows and unknown rows.
export const getItemsIndex = (
  items: readonly SearchResult[],
  listItems: readonly SearchResult[],
  viewMode: number,
  listIndex: number,
  collapsedPaths: readonly string[] = [],
): number => {
  if (viewMode !== ViewMode.Tree) {
    return getListItemsIndex(items, listIndex, collapsedPaths)
  }
  if (listIndex < 0 || listIndex >= listItems.length || listItems[listIndex].isDirectory) {
    return -1
  }
  let fileListIndex = listIndex
  while (fileListIndex >= 0 && !isFileRow(listItems[fileListIndex])) {
    fileListIndex--
  }
  if (fileListIndex === -1) {
    return -1
  }
  const fileIndex = getFileItemIndex(items, Path.normalizeRelativePath(listItems[fileListIndex].text))
  if (fileIndex === -1) {
    return -1
  }
  return fileIndex + listIndex - fileListIndex
}

// Maps a flat search result index back to a rendered list index, for example after a removal.
// Returns the nearest visible row at or before the index, or -1 when there is none.
export const getListIndexFromItemsIndex = (items: readonly SearchResult[], itemsIndex: number, collapsedPaths: readonly string[]): number => {
  if (collapsedPaths.length === 0) {
    return itemsIndex
  }
  const visibleIndices = GetFilteredResults.getVisibleIndices(items, collapsedPaths)
  let listIndex = -1
  for (let i = 0; i < visibleIndices.length && visibleIndices[i] <= itemsIndex; i++) {
    listIndex = i
  }
  return listIndex
}
