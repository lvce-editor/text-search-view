import type { SearchState } from '../SearchState/SearchState.ts'

export const isEqual = (oldState: SearchState, newState: SearchState): boolean => {
  return (
    oldState.collapsedPaths === newState.collapsedPaths &&
    oldState.contextLinesEnabled === newState.contextLinesEnabled &&
    oldState.deltaY === newState.deltaY &&
    oldState.flags === newState.flags &&
    oldState.focus === newState.focus &&
    oldState.history.length > 0 === newState.history.length > 0 &&
    oldState.icons === newState.icons &&
    oldState.items === newState.items &&
    oldState.isSearchEditor === newState.isSearchEditor &&
    oldState.listFocused === newState.listFocused &&
    oldState.listFocusedIndex === newState.listFocusedIndex &&
    oldState.loaded === newState.loaded &&
    oldState.maxLineY === newState.maxLineY &&
    oldState.message === newState.message &&
    oldState.minLineY === newState.minLineY &&
    oldState.renderFolderPaths === newState.renderFolderPaths &&
    oldState.replacement === newState.replacement &&
    oldState.searchInputErrorMessage === newState.searchInputErrorMessage &&
    oldState.showOpenInEditorLink === newState.showOpenInEditorLink &&
    oldState.workspaceUri === newState.workspaceUri
  )
}
