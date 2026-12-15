import type { SearchResult } from '../SearchResult/SearchResult.ts'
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

// Maps an index in the rendered list to the matching index in the flat search results.
// In tree view the rendered list contains folder rows, so indices differ.
// Returns -1 for folder rows and unknown rows.
export const getItemsIndex = (items: readonly SearchResult[], listItems: readonly SearchResult[], viewMode: number, listIndex: number): number => {
  if (viewMode !== ViewMode.Tree) {
    return listIndex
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
