import type { SearchResult } from '../SearchResult/SearchResult.ts'
import * as GetTextSearchResultCounts from '../GetTextSearchResultCounts/GetTextSearchResultCounts.ts'
import * as Path from '../Path/Path.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'

export const removeDirectoryFromItems = (
  items: readonly SearchResult[],
  directoryPath: string,
): Readonly<{
  newFileCount: number
  newItems: readonly SearchResult[]
  newMatchCount: number
}> => {
  const prefix = `${Path.normalizeRelativePath(directoryPath)}/`
  const newItems: SearchResult[] = []
  let removing = false
  for (const item of items) {
    if (item.type === TextSearchResultType.File) {
      removing = Path.normalizeRelativePath(item.text).startsWith(prefix)
    }
    if (!removing) {
      newItems.push(item)
    }
  }
  const { fileCount, resultCount } = GetTextSearchResultCounts.getTextSearchResultCounts(newItems)
  return {
    newFileCount: fileCount,
    newItems,
    newMatchCount: resultCount,
  }
}
