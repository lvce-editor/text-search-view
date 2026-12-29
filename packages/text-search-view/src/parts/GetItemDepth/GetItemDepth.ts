import type { SearchResult } from '../SearchResult/SearchResult.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'

// List items have no explicit depth, their matches are nested directly below the file.
export const getItemDepth = (item: SearchResult): number => {
  const { depth, type } = item
  return depth ?? (type === TextSearchResultType.File ? 0 : 1)
}
