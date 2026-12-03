import { MouseEventType } from '@lvce-editor/constants'
import type { SearchState } from '../SearchState/SearchState.ts'

export const handleListPointerDown = async (state: SearchState, button: number, name?: string): Promise<SearchState> => {
  if (name || button !== MouseEventType.LeftClick) {
    return state
  }
  return {
    ...state,
    listFocused: true,
  }
}
