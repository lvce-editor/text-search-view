import { expect, test } from '@jest/globals'
import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as DiffItems from '../src/parts/DiffItems/DiffItems.ts'
import * as RenderItems from '../src/parts/RenderItems/RenderItems.ts'
import * as SearchFlags from '../src/parts/SearchFlags/SearchFlags.ts'

const getPlaceholder = (state: SearchState, name: string): unknown => {
  const dom = RenderItems.getDom(state)
  const node = dom.find((item) => item.name === name)
  return node?.placeholder
}

const createState = (focus: number, history: readonly string[]): SearchState => {
  return {
    ...CreateDefaultState.createDefaultState(),
    flags: SearchFlags.ReplaceExpanded,
    focus,
    history,
    initial: false,
  }
}

test('focused search input without history does not show the history hint', () => {
  const state = createState(WhenExpression.FocusSearchInput, [])
  expect(getPlaceholder(state, 'SearchValue')).toBe('Search')
})

test('focused search input with history shows the history hint', () => {
  const state = createState(WhenExpression.FocusSearchInput, ['abc'])
  expect(getPlaceholder(state, 'SearchValue')).toBe('Search (⇅ for history)')
})

test('focused replace input without history does not show the history hint', () => {
  const state = createState(WhenExpression.FocusSearchReplaceInput, [])
  expect(getPlaceholder(state, 'ReplaceValue')).toBe('Replace')
})

test('focused replace input with history shows the history hint', () => {
  const state = createState(WhenExpression.FocusSearchReplaceInput, ['abc'])
  expect(getPlaceholder(state, 'ReplaceValue')).toBe('Replace (⇅ for history)')
})

test('items are rerendered when history becomes available', () => {
  const oldState = createState(WhenExpression.FocusSearchInput, [])
  const newState = createState(WhenExpression.FocusSearchInput, ['abc'])
  expect(DiffItems.isEqual(oldState, newState)).toBe(false)
})

test('items are not rerendered when history grows', () => {
  const oldState = createState(WhenExpression.FocusSearchInput, ['abc'])
  const newState = { ...oldState, history: ['abc', 'def'] }
  expect(DiffItems.isEqual(oldState, newState)).toBe(true)
})
