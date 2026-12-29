import { expect, test } from '@jest/globals'
import { getSearchEditorTitle } from '../src/parts/GetSearchEditorTitle/GetSearchEditorTitle.ts'

test('search editor title follows a non-empty query', () => {
  expect(getSearchEditorTitle({ isSearchEditor: true, value: 'clipboard' })).toBe('Search: clipboard')
})

test('search editor title is plain Search for an empty query', () => {
  expect(getSearchEditorTitle({ isSearchEditor: true, value: '' })).toBe('Search')
})

test('search editor title is plain Search for a whitespace-only query', () => {
  expect(getSearchEditorTitle({ isSearchEditor: true, value: ' '.repeat(3) })).toBe('Search')
})

test('side bar search view has no title of its own', () => {
  expect(getSearchEditorTitle({ isSearchEditor: false, value: 'clipboard' })).toBeUndefined()
})
