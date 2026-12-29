import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as ApplyCollapsedPaths from '../ApplyCollapsedPaths/ApplyCollapsedPaths.ts'
import * as GetItemDepth from '../GetItemDepth/GetItemDepth.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'

const getPaths = (items: readonly SearchResult[]): readonly string[] => {
  const paths: string[] = []
  for (const item of items) {
    if (item.type === TextSearchResultType.File) {
      paths.push(item.text)
    }
  }
  return paths
}

// Only top level rows stay visible, so focus moves to the one that contained the focused row.
const getCollapsedIndex = (listItems: readonly SearchResult[], index: number): number => {
  const topLevelItems = listItems.slice(0, index + 1).filter((item) => GetItemDepth.getItemDepth(item) === 0)
  return topLevelItems.length - 1
}

export const collapseAll = async (state: SearchState): Promise<SearchState> => {
  const { items, listFocusedIndex, listItems } = state
  if (items.length === 0) {
    return state
  }
  const paths = getPaths(listItems)
  return ApplyCollapsedPaths.applyCollapsedPaths(state, paths, getCollapsedIndex(listItems, listFocusedIndex))
}
