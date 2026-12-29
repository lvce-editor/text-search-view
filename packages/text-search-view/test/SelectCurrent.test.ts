import { beforeEach, expect, test } from '@jest/globals'
import { IconThemeWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'
import * as SearchViewStates from '../src/parts/SearchViewStates/SearchViewStates.ts'
import { selectCurrent } from '../src/parts/SelectCurrent/SelectCurrent.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'

beforeEach(() => {
  SearchViewStates.clear()
})

const items = [
  { end: 0, lineNumber: 0, start: 0, text: 'file1.ts', type: TextSearchResultType.File },
  { end: 5, lineNumber: 1, start: 1, text: 'match 1', type: TextSearchResultType.Match },
  { end: 7, lineNumber: 3, start: 3, text: 'match 2', type: TextSearchResultType.Match },
]

test('selectCurrent - opens focused match without moving focus away from the search results', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri': () => undefined,
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    focus: WhenExpression.FocusSearchResults,
    focusSource: InputSource.User,
    items,
    listFocused: true,
    listFocusedIndex: 2,
    listItems: items,
    workspaceUri: 'file:///test',
  }

  const result = await selectCurrent(state)

  expect(mockRpc.invocations).toStrictEqual([
    ['Main.openUri', { focus: false, selections: new Uint32Array([3, 3, 3, 7]), uri: 'file:///test/file1.ts' }],
  ])
  expect(result.focus).toBe(WhenExpression.FocusSearchResults)
  expect(result.listFocused).toBe(true)
  expect(result.listFocusedIndex).toBe(2)
})

test('selectCurrent - prefers focusedIndex over listFocusedIndex', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri': () => undefined,
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    focusedIndex: 1,
    items,
    listFocused: true,
    listFocusedIndex: 2,
    listItems: items,
    workspaceUri: 'file:///test',
  }

  const result = await selectCurrent(state)

  expect(mockRpc.invocations).toStrictEqual([
    ['Main.openUri', { focus: false, selections: new Uint32Array([1, 1, 1, 5]), uri: 'file:///test/file1.ts' }],
  ])
  expect(result.listFocusedIndex).toBe(1)
})

test('selectCurrent - toggles a focused file', async () => {
  using rendererMockRpc = RendererWorker.registerMockRpc({})
  using iconThemeMockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => ['file-icon'],
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    collapsedPaths: [],
    headerHeight: 0,
    height: 66,
    itemHeight: 22,
    items,
    listFocused: true,
    listFocusedIndex: 0,
    listItems: items,
  }

  const result = await selectCurrent(state)

  expect(result.collapsedPaths).toStrictEqual(['file1.ts'])
  expect(result.listFocused).toBe(true)
  expect(result.listFocusedIndex).toBe(0)
  expect(rendererMockRpc.invocations).toStrictEqual([])
  expect(iconThemeMockRpc.invocations).toStrictEqual([['IconTheme.getIcons', [{ name: 'file1.ts', type: 1 }]]])
})

test('selectCurrent - does nothing without a focused item', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    focusedIndex: -1,
    items,
    listFocusedIndex: -1,
    listItems: items,
  }

  expect(await selectCurrent(state)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('selectCurrent - does nothing when the focused index is out of range', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    focusedIndex: 5,
    items,
    listItems: items,
  }

  expect(await selectCurrent(state)).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

const createOpenState = (uid: number): SearchState => ({
  ...CreateDefaultState.createDefaultState(),
  focus: WhenExpression.FocusSearchResults,
  focusedIndex: 1,
  items,
  listFocused: true,
  listFocusedIndex: 1,
  listItems: items,
  uid,
  workspaceUri: 'file:///test',
})

test('selectCurrent - publishes the focus context again after the editor opened', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri': () => undefined,
  })
  const state = createOpenState(9101)

  const result = await selectCurrent(state)

  expect(result.focusContextVersion).toBe(state.focusContextVersion + 1)
  expect(mockRpc.invocations).toHaveLength(1)
})

test('selectCurrent - keeps navigation that happened while the editor was opening', async () => {
  const state = createOpenState(9102)
  SearchViewStates.set(state.uid, state, state)
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri': () => {
      SearchViewStates.set(state.uid, state, { ...state, focusedIndex: 2, listFocusedIndex: 2 })
    },
  })

  const result = await selectCurrent(state)

  expect(result.focusedIndex).toBe(2)
  expect(result.listFocusedIndex).toBe(2)
  expect(mockRpc.invocations).toHaveLength(1)
})

test('selectCurrent - does not take the focus context when the list lost focus while the editor was opening', async () => {
  const state = createOpenState(9103)
  SearchViewStates.set(state.uid, state, state)
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri': () => {
      SearchViewStates.set(state.uid, state, { ...state, listFocused: false })
    },
  })

  const result = await selectCurrent(state)

  expect(result.listFocused).toBe(false)
  expect(result.focusContextVersion).toBe(state.focusContextVersion)
  expect(mockRpc.invocations).toHaveLength(1)
})
