import { ViewletCommand } from '@lvce-editor/constants'
import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as GetFocusSelector from '../GetFocusSelector/GetFocusSelector.ts'

export const renderFocus = (oldState: SearchState, newState: SearchState): RenderCommand => {
  const selector = GetFocusSelector.getFocusSelector(newState.focus)
  if (newState.focus === WhenExpression.FocusSearchResults) {
    return [ViewletCommand.FocusSelector, newState.uid, selector]
  }
  return [ViewletCommand.FocusElementByName, newState.uid, selector]
}
