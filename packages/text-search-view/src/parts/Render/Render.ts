import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as ApplyRender from '../ApplyRender/ApplyRender.ts'
import * as Diff from '../Diff/Diff.ts'
import * as SearchViewStates from '../SearchViewStates/SearchViewStates.ts'

export const doRender = (uid: number): readonly (RenderCommand | readonly [])[] => {
  const { newState, oldState } = SearchViewStates.get(uid)
  const diffResult = Diff.diff(oldState, newState)
  const commands = ApplyRender.applyRender(oldState, newState, diffResult)
  return commands
}
