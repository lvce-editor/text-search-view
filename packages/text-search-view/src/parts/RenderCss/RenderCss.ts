import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import { createViewModel } from '../CreateViewModel/CreateViewModel.ts'
import { getCss } from '../GetCss/GetCss.ts'
import { getUniqueIndents } from '../GetUniqueIndents/GetUniqueIndents.ts'
import * as TreeItemPadding from '../TreeItemPadding/TreeItemPadding.ts'

export const renderCss = (oldState: SearchState, newState: SearchState): RenderCommand => {
  const { headerHeight, messageHeight, uid } = newState
  const viewModel = createViewModel(newState)
  const indents = viewModel.displayResults.map((item) => item.indent)
  const uniqueIndents = getUniqueIndents(indents)
  const uniqueIndentRights = [TreeItemPadding.PaddingRight]
  const treeItemsTop = viewModel.itemHeight === 0 ? 0 : Math.round(-(viewModel.deltaY % viewModel.itemHeight))
  const css = getCss(uniqueIndents, uniqueIndentRights, viewModel.scrollBarY, treeItemsTop, headerHeight, messageHeight, uid)
  return [ViewletCommand.SetCss, uid, css]
}
