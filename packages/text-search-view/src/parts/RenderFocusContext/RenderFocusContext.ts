import { ViewletCommand, WhenExpression } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SearchState } from '../SearchState/SearchState.ts'

export const renderFocusContext = (oldState: SearchState, newState: SearchState): RenderCommand => {
  return [ViewletCommand.SetFocusContext, newState.uid, WhenExpression.FocusSearch, newState.focus]
}
