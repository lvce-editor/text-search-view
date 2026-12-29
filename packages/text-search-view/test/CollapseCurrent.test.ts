import { expect, test } from '@jest/globals'
import { IconThemeWorker } from '@lvce-editor/rpc-registry'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import { collapseCurrent } from '../src/parts/CollapseCurrent/CollapseCurrent.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'

const mockIcon = 'file-icon'

test('collapseCurrent collapses the focused file result', async () => {
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => [mockIcon, mockIcon],
  })

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    focusedIndex: 0,
    headerHeight: 40,
    height: 500,
    itemHeight: 22,
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 1, start: 0, text: 'match1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 2, start: 0, text: 'file2.txt', type: TextSearchResultType.File },
    ],
    listItems: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 1, start: 0, text: 'match1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 2, start: 0, text: 'file2.txt', type: TextSearchResultType.File },
    ],
  }

  const result = await collapseCurrent(state)

  expect(result).toMatchObject({
    ...state,
    collapsedPaths: ['file1.txt'],
    focus: 22,
    focusSource: 2,
    icons: ['file-icon', 'file-icon'],
    listFocused: true,
    listFocusedIndex: 0,
    listItems: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 2, start: 0, text: 'file2.txt', type: TextSearchResultType.File },
    ],
    maxLineY: 2,
  })
  expect(mockRpc.invocations).toStrictEqual([
    [
      'IconTheme.getIcons',
      [
        { name: 'file1.txt', type: 1 },
        { name: 'file2.txt', type: 1 },
      ],
    ],
  ])
})

const treeItems = [
  { depth: 0, end: 0, isDirectory: true, lineNumber: 0, start: 0, text: 'src', type: TextSearchResultType.File },
  { depth: 1, end: 0, lineNumber: 0, start: 0, text: 'src/a.ts', type: TextSearchResultType.File },
  { depth: 2, end: 0, lineNumber: 1, start: 0, text: 'match1', type: TextSearchResultType.Match },
  { depth: 2, end: 0, lineNumber: 2, start: 0, text: 'match2', type: TextSearchResultType.Match },
  { depth: 1, end: 0, lineNumber: 0, start: 0, text: 'src/b.ts', type: TextSearchResultType.File },
]

const createTreeState = (focusedIndex: number, collapsedPaths: readonly string[] = []): SearchState => ({
  ...CreateDefaultState.createDefaultState(),
  collapsedPaths,
  focusedIndex,
  headerHeight: 0,
  height: 500,
  itemHeight: 22,
  items: treeItems,
  listFocusedIndex: focusedIndex,
  listItems: treeItems,
  maxLineY: 5,
})

interface ParentTestCase {
  readonly collapsedPaths: readonly string[]
  readonly expected: number
  readonly index: number
  readonly name: string
}

const parentTestCases: readonly ParentTestCase[] = [
  { collapsedPaths: [], expected: 1, index: 3, name: 'a match' },
  { collapsedPaths: ['src/b.ts'], expected: 0, index: 4, name: 'a collapsed nested file' },
]

test.each(parentTestCases)('collapseCurrent focuses the parent of $name', async ({ collapsedPaths, expected, index }: ParentTestCase) => {
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => [mockIcon],
  })
  const state = createTreeState(index, collapsedPaths)

  const result = await collapseCurrent(state)

  expect(result.focusedIndex).toBe(expected)
  expect(result.listFocusedIndex).toBe(expected)
  expect(result.collapsedPaths).toBe(collapsedPaths)
  expect(result.listItems).toBe(treeItems)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('collapseCurrent focuses the file of a match without explicit depth', async () => {
  const listItems = [
    { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File },
    { end: 0, lineNumber: 1, start: 0, text: 'match1', type: TextSearchResultType.Match },
    { end: 0, lineNumber: 2, start: 0, text: 'match2', type: TextSearchResultType.Match },
  ]
  const state: SearchState = { ...createTreeState(2), items: listItems, listItems, maxLineY: 3 }

  const result = await collapseCurrent(state)

  expect(result.focusedIndex).toBe(0)
  expect(result.listFocusedIndex).toBe(0)
  expect(result.collapsedPaths).toStrictEqual([])
})

test('collapseCurrent does nothing for a match without a file', async () => {
  const item = { end: 0, lineNumber: 1, start: 0, text: 'match1', type: TextSearchResultType.Match }
  const state: SearchState = { ...createTreeState(0), items: [item], listItems: [item] }
  expect(await collapseCurrent(state)).toBe(state)
})

test('collapseCurrent does nothing without a focused item', async () => {
  const state = CreateDefaultState.createDefaultState()
  expect(await collapseCurrent(state)).toBe(state)
})

test('collapseCurrent does nothing when the focused item is missing', async () => {
  const state = {
    ...CreateDefaultState.createDefaultState(),
    focusedIndex: 0,
  }
  expect(await collapseCurrent(state)).toBe(state)
})

test('collapseCurrent does nothing when the focused file is already collapsed', async () => {
  const item = { end: 0, lineNumber: 0, start: 0, text: 'file.txt', type: TextSearchResultType.File }
  const state = {
    ...CreateDefaultState.createDefaultState(),
    collapsedPaths: ['file.txt'],
    focusedIndex: 0,
    listItems: [item],
  }
  expect(await collapseCurrent(state)).toBe(state)
})
