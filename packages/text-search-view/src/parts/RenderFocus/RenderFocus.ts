import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as GetFocusSelector from '../GetFocusSelector/GetFocusSelector.ts'

export const renderFocus = (oldState: SearchState, newState: SearchState): RenderCommand => {
  const selector = GetFocusSelector.getFocusSelector(newState.focus)
  return [ViewletCommand.FocusElementByName, newState.uid, selector]
}
