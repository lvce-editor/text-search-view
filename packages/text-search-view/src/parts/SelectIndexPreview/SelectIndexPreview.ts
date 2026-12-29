import { RendererWorker } from '@lvce-editor/rpc-registry'
import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as GetFileIndex from '../GetFileIndex/GetFileIndex.ts'
import * as GetSearchWorkspaceUri from '../GetSearchWorkspaceUri/GetSearchWorkspaceUri.ts'
import * as InputSource from '../InputSource/InputSource.ts'
import * as JoinWorkspaceUri from '../JoinWorkspaceUri/JoinWorkspaceUri.ts'
import * as SearchViewStates from '../SearchViewStates/SearchViewStates.ts'

const hasFocus = (state: SearchState): boolean => {
  const { focus, listFocused } = state
  return focus === WhenExpression.FocusSearchResults ? listFocused : focus !== WhenExpression.Empty
}

const keepFocus = (state: SearchState, index: number): SearchState => {
  // The user can keep navigating while the editor is opening, so the latest state wins.
  const { focusedIndex: oldFocusedIndex, listFocusedIndex: oldListFocusedIndex, uid } = state
  const latest = SearchViewStates.getIfExists(uid)?.newState ?? state
  const { focusContextVersion, focusedIndex, listFocusedIndex } = latest
  const isUnmoved = focusedIndex === oldFocusedIndex && listFocusedIndex === oldListFocusedIndex
  return {
    ...latest,
    // A newly opened editor publishes its own focus context, even when it is opened without focus.
    focusContextVersion: hasFocus(latest) ? focusContextVersion + 1 : focusContextVersion,
    focusedIndex: isUnmoved ? index : focusedIndex,
    listFocusedIndex: isUnmoved ? index : listFocusedIndex,
  }
}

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
  if (!focusEditor) {
    return keepFocus(state, index)
  }
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- listFocusedIndex refers to this snapshot; wrapCommand drops results from older generations
    ...state,
    focus: WhenExpression.FocusSearchResults,
    focusedIndex: index,
    // The editor has DOM focus now, so rendering must not move it back to the list.
    focusSource: InputSource.User,
    listFocused: false,
    listFocusedIndex: index,
  }
}
