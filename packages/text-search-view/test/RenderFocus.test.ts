import { expect, test } from '@jest/globals'
import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { renderFocus } from '../src/parts/RenderFocus/RenderFocus.ts'

const state = { ...CreateDefaultState.createDefaultState(), uid: 1 }

test('renderFocus - focuses inputs by name', () => {
  expect(renderFocus(state, { ...state, focus: WhenExpression.FocusSearchInput })).toStrictEqual(['Viewlet.focusElementByName', 1, 'SearchValue'])
})

test('renderFocus - focuses the results by selector', () => {
  expect(renderFocus(state, { ...state, focus: WhenExpression.FocusSearchResults })).toStrictEqual(['Viewlet.focusSelector', 1, '.Tree'])
})
