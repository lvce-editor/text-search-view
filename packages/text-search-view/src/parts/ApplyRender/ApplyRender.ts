import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as GetRenderer from '../GetRenderer/GetRenderer.ts'

export const applyRender = (
  oldState: SearchState,
  newState: SearchState,
  diffResult: readonly number[],
): readonly (RenderCommand | readonly [])[] => {
  const commands = []
  for (const item of diffResult) {
    const fn = GetRenderer.getRenderer(item)
    commands.push(fn(oldState, newState))
  }
  return commands
}
