import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SearchState } from '../SearchState/SearchState.ts'

export interface Renderer {
  (oldState: SearchState, newState: SearchState): RenderCommand | readonly []
}
