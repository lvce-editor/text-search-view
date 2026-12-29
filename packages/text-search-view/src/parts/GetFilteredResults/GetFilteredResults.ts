import type { SearchResult } from '../SearchResult/SearchResult.ts'
import * as GetItemDepth from '../GetItemDepth/GetItemDepth.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'

// Returns the indices in results of the rows that stay visible when the collapsed paths are applied.
export const getVisibleIndices = (results: readonly SearchResult[], collapsedPaths: readonly string[]): readonly number[] => {
  const visibleIndices: number[] = []
  let collapsedDepth = -1
  for (let i = 0; i < results.length; i++) {
    const result = results[i]
    const depth = GetItemDepth.getItemDepth(result)
    if (collapsedDepth !== -1) {
      if (depth > collapsedDepth) {
        continue
      }
      collapsedDepth = -1
    }
    visibleIndices.push(i)
    if (result.type === TextSearchResultType.File && collapsedPaths.includes(result.text)) {
      collapsedDepth = depth
    }
  }
  return visibleIndices
}

export const getFilteredResults = (results: readonly SearchResult[], collapsedPaths: readonly string[]): readonly SearchResult[] => {
  if (collapsedPaths.length === 0) {
    return results
  }
  return getVisibleIndices(results, collapsedPaths).map((index) => results[index])
}
