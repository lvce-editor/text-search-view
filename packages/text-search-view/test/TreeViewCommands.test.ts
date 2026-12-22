import { expect, test } from '@jest/globals'
import { ClipBoardWorker, DialogWorker, IconThemeWorker, RendererWorker, TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import { copy } from '../src/parts/Copy/Copy.ts'
import { copyPath } from '../src/parts/CopyPath/CopyPath.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getFilteredResults } from '../src/parts/GetFilteredResults/GetFilteredResults.ts'
import { getItemsIndex } from '../src/parts/GetItemsIndex/GetItemsIndex.ts'
import { getTreeListItems } from '../src/parts/GetTreeListItems/GetTreeListItems.ts'
import { removeIndex } from '../src/parts/RemoveIndex/RemoveIndex.ts'
import { replaceAll } from '../src/parts/ReplaceAll/ReplaceAll.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'
import * as ViewMode from '../src/parts/ViewMode/ViewMode.ts'

const items = [
  { end: 0, lineNumber: 0, start: 0, text: './src/a.ts', type: TextSearchResultType.File },
  { end: 1, lineNumber: 1, start: 0, text: 'a1', type: TextSearchResultType.Match },
  { end: 0, lineNumber: 0, start: 0, text: './root.txt', type: TextSearchResultType.File },
  { end: 1, lineNumber: 1, start: 0, text: 'r1', type: TextSearchResultType.Match },
  { end: 0, lineNumber: 0, start: 0, text: './src/b.ts', type: TextSearchResultType.File },
  { end: 1, lineNumber: 1, start: 0, text: 'b1', type: TextSearchResultType.Match },
]

// listItems: src, src/a.ts, a1, src/b.ts, b1, root.txt, r1
const createTreeState = (): SearchState => {
  return {
    ...CreateDefaultState.createDefaultState(),
    fileCount: 3,
    height: 500,
    itemHeight: 20,
    items,
    listItems: getTreeListItems(items),
    matchCount: 3,
    maxLineY: 7,
    minimumSliderSize: 20,
    replacement: 'x',
    viewMode: ViewMode.Tree,
    workspaceUri: 'file:///test',
  }
}

const registerLayoutMocks = (): Disposable => {
  const textMeasurement = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  const iconTheme = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': (requests: readonly unknown[]) => requests.map(() => 'icon'),
  })
  return {
    [Symbol.dispose](): void {
      textMeasurement[Symbol.dispose]()
      iconTheme[Symbol.dispose]()
    },
  }
}

test('getTreeListItems keeps results that appear before any file at the root', () => {
  const results = [
    { end: 1, lineNumber: 1, start: 0, text: 'orphan', type: TextSearchResultType.Match },
    { end: 0, lineNumber: 0, start: 0, text: 'file.ts', type: TextSearchResultType.File },
  ]
  expect(getTreeListItems(results).map((item) => [item.text, item.depth])).toStrictEqual([
    ['orphan', 0],
    ['file.ts', 0],
  ])
})

test('getItemsIndex returns -1 when no file row or file result can be found', () => {
  const orphanMatch = [{ end: 1, lineNumber: 1, start: 0, text: 'orphan', type: TextSearchResultType.Match }]
  expect(getItemsIndex(orphanMatch, orphanMatch, ViewMode.Tree, 0)).toBe(-1)
  const listItems = getTreeListItems(items)
  expect(getItemsIndex([], listItems, ViewMode.Tree, 1)).toBe(-1)
})

test('copy copies the focused tree row', async () => {
  using mockRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': () => undefined,
  })
  const state = { ...createTreeState(), focusedIndex: 3 }
  expect(await copy(state)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'src/b.ts']])
})

test('copy ignores a focused index outside the tree rows', async () => {
  using mockRpc = ClipBoardWorker.registerMockRpc({})
  const state = { ...createTreeState(), focusedIndex: 99 }
  expect(await copy(state)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('copyPath copies the focused tree folder path', async () => {
  using mockRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText': () => undefined,
  })
  const state = { ...createTreeState(), focusedIndex: -1, listFocusedIndex: 0 }
  expect(await copyPath(state)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'src']])
})

test('copyPath ignores a focused index outside the tree rows', async () => {
  using mockRpc = ClipBoardWorker.registerMockRpc({})
  const state = { ...createTreeState(), focusedIndex: 99 }
  expect(await copyPath(state)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('removeIndex removes a file row in tree view', async () => {
  using _mocks = registerLayoutMocks()
  const result = await removeIndex(createTreeState(), 3)
  expect(result.items.map((item) => item.text)).toStrictEqual(['./src/a.ts', 'a1', './root.txt', 'r1'])
  expect(result.listItems.map((item) => item.text)).toStrictEqual(['src', 'src/a.ts', 'a1', 'root.txt', 'r1'])
  expect(result.fileCount).toBe(2)
  expect(result.matchCount).toBe(2)
  expect(result.listFocusedIndex).toBe(3)
})

test('removeIndex removes a match row in tree view', async () => {
  using _mocks = registerLayoutMocks()
  const result = await removeIndex(createTreeState(), 6)
  expect(result.items.map((item) => item.text)).toStrictEqual(['./src/a.ts', 'a1', './src/b.ts', 'b1'])
  expect(result.listItems.map((item) => item.text)).toStrictEqual(['src', 'src/a.ts', 'a1', 'src/b.ts', 'b1'])
  expect(result.listFocusedIndex).toBe(4)
})

test('removeIndex removes a folder row and its files in tree view', async () => {
  using _mocks = registerLayoutMocks()
  const result = await removeIndex(createTreeState(), 0)
  expect(result.items.map((item) => item.text)).toStrictEqual(['./root.txt', 'r1'])
  expect(result.listItems.map((item) => item.text)).toStrictEqual(['root.txt', 'r1'])
  expect(result.fileCount).toBe(1)
  expect(result.matchCount).toBe(1)
  expect(result.message).toBe('1 result in 1 file')
  expect(result.listFocusedIndex).toBe(0)
})

test('removeIndex ignores tree rows that cannot be mapped to results', async () => {
  const state = { ...createTreeState(), items: [] }
  expect(await removeIndex(state, 1)).toBe(state)
})

test('removeIndex keeps collapsed folders collapsed in tree view', async () => {
  using _mocks = registerLayoutMocks()
  const collapsedPaths = ['src']
  const state = { ...createTreeState(), collapsedPaths, listItems: getFilteredResults(getTreeListItems(items), collapsedPaths) }
  expect(state.listItems.map((item) => item.text)).toStrictEqual(['src', 'root.txt', 'r1'])
  const result = await removeIndex(state, 1)
  expect(result.listItems.map((item) => item.text)).toStrictEqual(['src'])
})

test('replaceAll replaces the focused tree file only', async () => {
  using _mocks = registerLayoutMocks()
  using _mockRpc = RendererWorker.registerMockRpc({
    'BulkReplacement.applyBulkReplacement'() {},
    'Layout.handleWorkspaceRefresh'() {},
  })
  using mockDialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt': () => true,
  })
  const state = { ...createTreeState(), focusedIndex: 5, listFocusedIndex: 5 }
  const result = await replaceAll(state)
  expect(mockDialogRpc.invocations[0][1]).toBe("Replace 1 occurrence across 1 file with 'x'")
  expect(result.items.map((item) => item.text)).toStrictEqual(['./src/a.ts', 'a1', './src/b.ts', 'b1'])
  expect(result.listItems.map((item) => item.text)).toStrictEqual(['src', 'src/a.ts', 'a1', 'src/b.ts', 'b1'])
  expect(result.listFocusedIndex).toBe(4)
})
