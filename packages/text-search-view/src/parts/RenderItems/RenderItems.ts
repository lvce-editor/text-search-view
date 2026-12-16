import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as CreateViewModel from '../CreateViewModel/CreateViewModel.ts'
import * as GetSearchVirtualDom from '../GetSearchVirtualDom/GetSearchVirtualDom.ts'

export const getDom = (newState: SearchState): readonly VirtualDomNode[] => {
  const viewModel = CreateViewModel.createViewModel(newState)
  const dom = GetSearchVirtualDom.getSearchVirtualDom(
    viewModel.displayResults,
    viewModel.flags,
    viewModel.message,
    viewModel.focusOutline,
    viewModel.searchInputErrorMessage,
    viewModel.scrollBarHeight,
    viewModel.scrollBarY,
    viewModel.scrollBarValue,
    viewModel.deltaY,
    viewModel.itemHeight,
    viewModel.matchCount,
    newState.limitHitWarning,
    viewModel.focus,
    newState.initial,
    newState.isSearchEditor,
    newState.contextLines,
    newState.contextLinesEnabled,
    newState.workspaceUri,
    newState.showOpenInEditorLink,
    newState.uid,
    newState.history.length > 0,
  )
  return dom
}
