import { expect, test } from '@jest/globals'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import { create } from '../src/parts/Create/Create.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as SearchFlags from '../src/parts/SearchFlags/SearchFlags.ts'

test('create', () => {
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
  }
  expect(state).toBeDefined()
  expect(state.defaultExcludes).toStrictEqual(['.git', 'node_modules'])
  expect(state.excludeValue).toBe('')
  expect(state.flags).toBe(SearchFlags.UseIgnoreFiles)
  expect(state.contextLines).toBe(1)
  expect(state.contextLinesEnabled).toBe(false)
  expect(state.isSearchEditor).toBe(false)
  expect(state.searchMessageCollapsedHorizontalSpace).toBe(52)
  expect(state.searchMessageExpandedHorizontalSpace).toBe(30)
  expect(state.searchMessageFontFamily).toBe('system-ui')
  expect(state.searchMessageFontSize).toBe(13)
  expect(state.searchMessageLineHeight).toBe(13)
  expect(state.searchWarningFontFamily).toBe('system-ui')
  expect(state.searchWarningFontSize).toBe(12)
  expect(state.searchWarningHorizontalPadding).toBe(10)
  expect(state.searchWarningLineHeight).toBe(18)
  expect(state.searchWarningVerticalPadding).toBe(8)
})

test('create sets the search message and warning layout defaults', () => {
  const state = create(1, 0, 0, 800, 600, '/test', '')

  expect(state.searchMessageCollapsedHorizontalSpace).toBe(52)
  expect(state.searchMessageExpandedHorizontalSpace).toBe(30)
  expect(state.searchMessageFontFamily).toBe('system-ui')
  expect(state.searchMessageFontSize).toBe(13)
  expect(state.searchMessageLineHeight).toBe(13)
  expect(state.searchWarningFontFamily).toBe('system-ui')
  expect(state.searchWarningFontSize).toBe(12)
  expect(state.searchWarningHorizontalPadding).toBe(10)
  expect(state.searchWarningLineHeight).toBe(18)
  expect(state.searchWarningVerticalPadding).toBe(8)
})

test('create - uses default optional values', () => {
  const state = create(1, 2, 3, 400, 500, 'file:///workspace', '/assets')

  expect(state).toMatchObject({
    assetDir: '/assets',
    height: 500,
    isSearchEditor: false,
    itemHeight: 22,
    platform: undefined,
    replacement: '',
    uid: 1,
    value: '',
    width: 400,
    workspaceUri: 'file:///workspace',
    x: 2,
    y: 3,
  })
})

test('create - preserves explicit optional values', () => {
  const state = create(2, 3, 4, 500, 600, 'file:///workspace', '/assets', 18, 'query', 'replacement', 7, true)

  expect(state).toMatchObject({
    isSearchEditor: true,
    itemHeight: 18,
    platform: 7,
    replacement: 'replacement',
    showOpenInEditorLink: false,
    value: 'query',
  })
})

test('create - normalizes a legacy workspace path before storing state', () => {
  const state = create(3, 0, 0, 400, 500, '/project files/100%', '/assets')
  expect(state.workspaceUri).toBe('file:///project%20files/100%25')
  expect(state).not.toHaveProperty('workspacePath')
})
