import { RendererWorker } from '@lvce-editor/rpc-registry'
import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as GetFileIndex from '../GetFileIndex/GetFileIndex.ts'
import * as GetSearchWorkspaceUri from '../GetSearchWorkspaceUri/GetSearchWorkspaceUri.ts'
import * as InputSource from '../InputSource/InputSource.ts'
import * as JoinWorkspaceUri from '../JoinWorkspaceUri/JoinWorkspaceUri.ts'

export const selectIndexPreview = async (
  state: SearchState,
  searchResult: SearchResult,
  index: number,
  focusEditor: boolean = true,
): Promise<SearchState> => {
  const { listItems } = state
  const fileIndex = GetFileIndex.getFileIndex(listItems, index)
  if (fileIndex === -1) {
    throw new Error('Search result is missing file')
  }
  const { end, endColumnIndex = end, lineNumber, rowIndex = lineNumber, start, startColumnIndex = start } = searchResult
  const fileResult = listItems[fileIndex]
  const uri = JoinWorkspaceUri.joinWorkspaceUri(GetSearchWorkspaceUri.getSearchWorkspaceUri(state), fileResult.text)
  await RendererWorker.openUri2({
    focus: focusEditor,
    selections: new Uint32Array([rowIndex, startColumnIndex, rowIndex, endColumnIndex]),
    uri,
  })
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- listFocusedIndex refers to this snapshot; wrapCommand drops results from older generations
    ...state,
    focus: WhenExpression.FocusSearchResults,
    focusSource: InputSource.Script,
    listFocused: !focusEditor,
    listFocusedIndex: index,
  }
}
