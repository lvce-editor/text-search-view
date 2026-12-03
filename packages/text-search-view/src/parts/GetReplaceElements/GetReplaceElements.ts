import type { BulkReplacementEdit } from '../BulkReplacementEdit/BulkReplacementEdit.ts'
import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { TextEdit } from '../TextEdit/TextEdit.ts'
import * as JoinWorkspaceUri from '../JoinWorkspaceUri/JoinWorkspaceUri.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'

export const getReplaceElements = (
  items: readonly SearchResult[],
  workspaceUri: string,
  replacement: string,
  searchRootUri = workspaceUri,
): readonly BulkReplacementEdit[] => {
  const bulkChanges: BulkReplacementEdit[] = []
  let changes: TextEdit[] = []
  // TODO simplify code by first matching files with their elements, then creating bulk edits
  for (const match of items) {
    const { end, lineNumber, start, text, type } = match
    if (type === TextSearchResultType.File) {
      changes = []
      const uri = JoinWorkspaceUri.joinWorkspaceUri(searchRootUri, text)
      bulkChanges.push({
        changes,
        uri,
      })
    } else if (type === TextSearchResultType.Match) {
      changes.push({
        endColumnIndex: match.endColumnIndex ?? end,
        endRowIndex: lineNumber,
        startColumnIndex: match.startColumnIndex ?? start,
        startRowIndex: lineNumber - 1,
        text: replacement,
      })
    }
  }
  return bulkChanges
}
