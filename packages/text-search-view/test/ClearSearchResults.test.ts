import { beforeEach, expect, test } from '@jest/globals'
import { IconThemeWorker, RendererWorker, TextMeasurementWorker, TextSearchWorker } from '@lvce-editor/rpc-registry'
import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import type { SearchResult } from '../src/parts/SearchResult/SearchResult.ts'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as ClearSearchResults from '../src/parts/ClearSearchResults/ClearSearchResults.ts'
import { commandMap } from '../src/parts/CommandMap/CommandMap.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetSearchHeaderDetailsCollapsedVirtualDom from '../src/parts/GetSearchHeaderDetailsCollapsedVirtualDom/GetSearchHeaderDetailsCollapsedVirtualDom.ts'
import { handlePullResultsFound } from '../src/parts/HandlePullResultsFound/HandlePullResultsFound.ts'
import { handleUpdate } from '../src/parts/HandleUpdate/HandleUpdate.ts'
import * as InputName from '../src/parts/InputName/InputName.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'
import * as SearchViewStates from '../src/parts/SearchViewStates/SearchViewStates.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'

beforeEach(() => {
  SearchViewStates.clear()
})

test('clearSearchResults - clears state and focuses search input', () => {
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'match1', type: TextSearchResultType.Match },
    ],
    maxLineY: 20,
    message: 'test message',
    minLineY: 10,
    workspaceUri: 'file:///test',
  }

  const result = ClearSearchResults.clearSearchResults(state)

  expect(result).toStrictEqual({
    ...state,
    focus: WhenExpression.FocusSearchInput,
    focusSource: InputSource.Script,
    inputSource: InputSource.Script,
    items: [],
    maxLineY: 0,
    message: '',
    minLineY: 0,
    replacement: '',
    value: '',
  })
})

test('clearSearchResults - resets result counts so the open in editor link is hidden', () => {
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    fileCount: 1,
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'match1', type: TextSearchResultType.Match },
    ],
    listItems: [{ end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File }],
    matchCount: 1,
    message: '1 result in 1 file',
    showOpenInEditorLink: true,
    workspaceUri: 'file:///test',
  }

  const result = ClearSearchResults.clearSearchResults(state)

  expect(result.fileCount).toBe(0)
  expect(result.matchCount).toBe(0)
  expect(result.listItems).toStrictEqual([])
  expect(result.message).toBe('')
  const nodes = GetSearchHeaderDetailsCollapsedVirtualDom.getSearchHeaderDetailsCollapsedVirtualDom(
    result.message,
    result.matchCount,
    result.showOpenInEditorLink,
  )
  expect(nodes.filter((node) => node.name === InputName.OpenSearchEditor)).toHaveLength(0)
})

test('clear title action keeps results cleared when an in-flight search delivers results and completes', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  using _mockRendererWorker = RendererWorker.registerMockRpc({
    'MeasureTextHeight.measureTextBlockHeight': () => 18,
    'Viewlet.requestRender': () => undefined,
  })
  using _mockIconThemeWorker = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => [],
  })
  const { promise: searchStarted, resolve: resolveSearchStarted } = Promise.withResolvers<string>()
  const { promise: searchCompletion, resolve: resolveSearchCompletion } = Promise.withResolvers<{ limitHit: boolean; results: [] }>()
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    'TextSearch.search': (_root: string, _query: string, _options: unknown, _assetDir: string, _platform: number, searchId: string) => {
      resolveSearchStarted(searchId)
      return searchCompletion
    },
  })
  const uid = 720
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    uid,
    usePullBasedSearch: true,
    width: 120,
    workspaceUri: 'file:///test',
  }
  SearchViewStates.set(uid, state, state)
  const pulledResults: readonly SearchResult[] = [
    { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File },
    { end: 4, lineNumber: 1, start: 0, text: 'test', type: TextSearchResultType.Match },
  ]

  const searching = handleUpdate(state, { value: 'test' })
  const searchId = await searchStarted
  const stateBeforeClear = SearchViewStates.get(uid).newState
  await handlePullResultsFound(stateBeforeClear, searchId, pulledResults)
  expect(SearchViewStates.get(uid).newState.items).toHaveLength(2)

  await commandMap['TextSearch.handleActionClick'](uid, InputName.ClearAll)
  expect(SearchViewStates.get(uid).newState).toMatchObject({ items: [], value: '' })

  await handlePullResultsFound(stateBeforeClear, searchId, pulledResults)
  resolveSearchCompletion({ limitHit: false, results: [] })
  await searching

  expect(SearchViewStates.get(uid).newState).toMatchObject({
    fileCount: 0,
    items: [],
    listItems: [],
    matchCount: 0,
    message: '',
    value: '',
  })
})
