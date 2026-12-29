import { expect, test } from '@jest/globals'
import { IconThemeWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as SelectIndex from '../src/parts/SelectIndex/SelectIndex.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'

test('selectIndex - no selection', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    collapsedPaths: [],
    items: [],
    listFocused: false,
    listFocusedIndex: -1,
  }
  const result = await SelectIndex.selectIndex({ ...state, listItems: state.items }, -1)
  expect(result.listFocused).toBe(true)
  expect(result.listFocusedIndex).toBe(-1)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('selectIndex - select file item', async () => {
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => ['file-icon'],
  })

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    collapsedPaths: [],
    headerHeight: 0,
    height: 44,
    itemHeight: 22,
    items: [{ end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File }],
    listFocused: false,
    listFocusedIndex: -1,
  }

  const result = await SelectIndex.selectIndex({ ...state, listItems: state.items }, 0)
  expect(result.listFocused).toBe(true)
  expect(result.listFocusedIndex).toBe(0)
  expect(result.collapsedPaths).toStrictEqual(['file1.txt'])
  expect(mockRpc.invocations).toStrictEqual([['IconTheme.getIcons', [{ name: 'file1.txt', type: 1 }]]])
})

test('selectIndex - select match item', async () => {
  RendererWorker.registerMockRpc({
    'Main.openUri': () => undefined,
  })
  using iconThemeMockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => ['file-icon'],
  })

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    collapsedPaths: [],
    headerHeight: 0,
    height: 44,
    itemHeight: 22,
    items: [{ end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File }],
    listFocused: false,
    listFocusedIndex: -1,
  }
  const result = await SelectIndex.selectIndex({ ...state, listItems: state.items }, 0)
  expect(result.listFocused).toBe(true)
  expect(result.listFocusedIndex).toBe(0)
  expect(result.collapsedPaths).toStrictEqual(['file1.txt'])
  expect(iconThemeMockRpc.invocations).toStrictEqual([['IconTheme.getIcons', [{ name: 'file1.txt', type: 1 }]]])
})

test('getFileIndex - finds closest file above match', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri': () => undefined,
  })

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.ts', type: TextSearchResultType.File },
      { end: 0, lineNumber: 5, start: 0, text: '', type: TextSearchResultType.Match },
      {
        end: 28,
        endColumnIndex: 313,
        lineNumber: 10,
        rowIndex: 9,
        start: 26,
        startColumnIndex: 311,
        text: '',
        type: TextSearchResultType.Match,
      },
      { end: 0, lineNumber: 0, start: 0, text: 'file2.ts', type: TextSearchResultType.File },
    ],
    workspaceUri: 'file:///test',
  }

  await SelectIndex.selectIndex({ ...state, listItems: state.items }, 2) // Select second match
  expect(mockRpc.invocations).toStrictEqual([
    ['Main.openUri', { focus: true, selections: new Uint32Array([9, 311, 9, 313]), uri: 'file:///test/file1.ts' }],
  ])
})

test('selectIndex - opens the clicked match when several matches share a line', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri': () => undefined,
  })

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'extension.json', type: TextSearchResultType.File },
      {
        end: 8,
        endColumnIndex: 8,
        lineNumber: 19,
        rowIndex: 19,
        start: 4,
        startColumnIndex: 4,
        text: '',
        type: TextSearchResultType.Match,
      },
      {
        end: 24,
        endColumnIndex: 24,
        lineNumber: 19,
        rowIndex: 19,
        start: 20,
        startColumnIndex: 20,
        text: '',
        type: TextSearchResultType.Match,
      },
    ],
    workspaceUri: 'file:///test',
  }

  await SelectIndex.selectIndex({ ...state, listItems: state.items }, 2) // Select the second match on the same line
  expect(mockRpc.invocations).toStrictEqual([
    ['Main.openUri', { focus: true, selections: new Uint32Array([19, 20, 19, 24]), uri: 'file:///test/extension.json' }],
  ])
})

test('getFileIndex - returns -1 when no file found', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    items: [
      { end: 0, lineNumber: 5, start: 0, text: '', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 10, start: 0, text: '', type: TextSearchResultType.Match },
    ],
  }
  await expect(SelectIndex.selectIndex({ ...state, listItems: state.items }, 1)).rejects.toThrow('Search result is missing file')
  expect(mockRpc.invocations).toStrictEqual([])
})

test('selectIndexPreview - uses extension search result coordinates as fallback', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri': () => undefined,
  })

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.ts', type: TextSearchResultType.File },
      { end: 0, lineNumber: 5, start: 0, text: '', type: TextSearchResultType.Match },
      { end: 8, lineNumber: 10, start: 4, text: '', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'file2.ts', type: TextSearchResultType.File },
    ],
    workspaceUri: 'file:///test',
  }

  const result = await SelectIndex.selectIndex({ ...state, listItems: state.items }, 2)

  expect(result).toStrictEqual({
    ...state,
    focus: 22,
    focusedIndex: 2,
    focusSource: 1,
    listFocused: false,
    listFocusedIndex: 2,
    listItems: state.items,
  })
  expect(mockRpc.invocations).toStrictEqual([
    ['Main.openUri', { focus: true, selections: new Uint32Array([10, 4, 10, 8]), uri: 'file:///test/file1.ts' }],
  ])
})

test('selectIndexPreview - opens the correct file after an earlier result is collapsed', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri': () => undefined,
  })

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.ts', type: TextSearchResultType.File },
      { end: 5, lineNumber: 1, start: 1, text: 'match 1', type: TextSearchResultType.Match },
      { end: 5, lineNumber: 2, start: 1, text: 'match 2', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'file2.ts', type: TextSearchResultType.File },
      { end: 7, lineNumber: 3, start: 3, text: 'match 3', type: TextSearchResultType.Match },
    ],
    listItems: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.ts', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'file2.ts', type: TextSearchResultType.File },
      { end: 7, lineNumber: 3, start: 3, text: 'match 3', type: TextSearchResultType.Match },
    ],
    workspaceUri: 'file:///test',
  }

  await SelectIndex.selectIndex(state, 2)

  expect(mockRpc.invocations).toStrictEqual([
    ['Main.openUri', { focus: true, selections: new Uint32Array([3, 3, 3, 7]), uri: 'file:///test/file2.ts' }],
  ])
})
