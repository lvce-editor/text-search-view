import { expect, test } from '@jest/globals'
import { AriaRoles } from '@lvce-editor/constants'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as RenderActions from '../src/parts/RenderActions/RenderActions.ts'

test.skip('renderActions shows the toolbar before a search', () => {
  const state = CreateDefaultState.createDefaultState()
  const result = RenderActions.renderActions(state)
  expect(result[0]).toMatchObject({ className: 'Actions', role: AriaRoles.ToolBar })
})

test.skip('renderActions shows the toolbar when results are available', () => {
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    items: [{ end: 0, lineNumber: 0, start: 0, text: 'item1', type: 1 }],
  }
  const result = RenderActions.renderActions(state)
  expect(result[0]).toMatchObject({ className: 'Actions', role: AriaRoles.ToolBar })
})
