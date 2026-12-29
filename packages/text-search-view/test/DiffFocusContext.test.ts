import { expect, test } from '@jest/globals'
import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { isEqual } from '../src/parts/DiffFocusContext/DiffFocusContext.ts'

const inputState: SearchState = {
  ...CreateDefaultState.createDefaultState(),
  focus: WhenExpression.FocusSearchInput,
  focused: true,
}
const blurredList: SearchState = { ...inputState, focus: WhenExpression.FocusSearchResults, listFocused: false }
const focusedList: SearchState = { ...blurredList, listFocused: true }

test('isEqual - unchanged input focus', () => {
  expect(isEqual(inputState, { ...inputState })).toBe(true)
})

test('isEqual - changed input focus', () => {
  expect(isEqual(inputState, { ...inputState, focus: WhenExpression.FocusSearchReplaceInput })).toBe(false)
  expect(isEqual(inputState, { ...inputState, focused: false })).toBe(false)
})

test('isEqual - list stays focused', () => {
  expect(isEqual(focusedList, { ...focusedList })).toBe(true)
})

test('isEqual - list receives focus', () => {
  expect(isEqual(inputState, focusedList)).toBe(false)
})

test('isEqual - list receives focus again after another view was focused', () => {
  expect(isEqual(blurredList, focusedList)).toBe(false)
})

test('isEqual - blurred list does not take the context of the focused view', () => {
  expect(isEqual(focusedList, blurredList)).toBe(true)
  expect(isEqual(inputState, blurredList)).toBe(true)
})

test('isEqual - requested context update', () => {
  expect(isEqual(focusedList, { ...focusedList, focusContextVersion: 1 })).toBe(false)
})
