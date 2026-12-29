import { expect, test } from '@jest/globals'
import { KeyCode, WhenExpression } from '@lvce-editor/virtual-dom-worker'
import { getSearchResultKeyBindings } from '../src/parts/GetSearchResultsKeyBindings/GetSearchResultsKeyBindings.ts'

test('getSearchResultKeyBindings includes collapse and expand bindings', () => {
  expect(getSearchResultKeyBindings()).toContainEqual({
    command: 'Search.collapseCurrent',
    key: KeyCode.LeftArrow,
    when: WhenExpression.FocusSearchResults,
  })
  expect(getSearchResultKeyBindings()).toContainEqual({
    command: 'Search.expandCurrent',
    key: KeyCode.RightArrow,
    when: WhenExpression.FocusSearchResults,
  })
})

test('getSearchResultKeyBindings opens the focused result on enter and space', () => {
  expect(getSearchResultKeyBindings()).toContainEqual({
    command: 'Search.selectCurrent',
    key: KeyCode.Enter,
    when: WhenExpression.FocusSearchResults,
  })
  expect(getSearchResultKeyBindings()).toContainEqual({
    command: 'Search.selectCurrent',
    key: KeyCode.Space,
    when: WhenExpression.FocusSearchResults,
  })
})
