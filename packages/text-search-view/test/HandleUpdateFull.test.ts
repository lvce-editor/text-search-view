import { expect, test } from '@jest/globals'
import { IconThemeWorker, RendererWorker, TextMeasurementWorker, TextSearchWorker } from '@lvce-editor/rpc-registry'
import type { SearchResult } from '../src/parts/SearchResult/SearchResult.ts'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import type { TextSearchOptions } from '../src/parts/TextSearchOptions/TextSearchOptions.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleUpdateFull } from '../src/parts/HandleUpdateFull/HandleUpdateFull.ts'
import * as SearchFlags from '../src/parts/SearchFlags/SearchFlags.ts'
import * as SearchViewStates from '../src/parts/SearchViewStates/SearchViewStates.ts'

test('handleUpdateFull - sets limitHit to true when search hits limit', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => ['file-icon', undefined],
  })
  const mockRendererWorker = RendererWorker.registerMockRpc({
    'MeasureTextHeight.measureTextBlockHeight': () => 18,
  })

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    assetDir: '',
    excludeValue: '',
    flags: 0,
    headerHeight: 40,
    height: 500,
    includeValue: '',
    itemHeight: 20,
    minimumSliderSize: 20,
    platform: 0,
    searchWarningFontFamily: 'custom-font',
    searchWarningFontSize: 14,
    searchWarningHorizontalPadding: 23,
    searchWarningLineHeight: 20,
    searchWarningVerticalPadding: 11,
    threads: 0,
    value: 'test',
    width: 120,
    workspaceUri: 'file:///test',
  }
  const update = { value: 'test' }
  const searchResults: readonly SearchResult[] = [
    { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: 1 },
    { end: 6, lineNumber: 1, start: 0, text: 'match1', type: 2 },
  ]

  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'(): Promise<{ results: readonly SearchResult[]; limitHit: boolean }> {
      return {
        limitHit: true,
        results: searchResults,
      }
    },
  })

  await handleUpdateFull(state, update)
  const result = SearchViewStates.get(state.uid).newState

  expect(result).toMatchObject({
    fileCount: 1,
    headerHeight: 90,
    icons: ['file-icon', ''],
    items: searchResults,
    limitHit: true,
    listItems: searchResults,
    loaded: true,
    matchCount: 1,
    maxLineY: 2,
    message: '1 result in 1 file',
    searchInputErrorMessage: '',
    value: 'test',
  })
  expect(result.listItems.map(Object.keys)).toStrictEqual([
    ['depth', 'end', 'endColumnIndex', 'isDirectory', 'lineNumber', 'rowIndex', 'start', 'startColumnIndex', 'text', 'type'],
    ['depth', 'end', 'endColumnIndex', 'isDirectory', 'lineNumber', 'rowIndex', 'start', 'startColumnIndex', 'text', 'type'],
  ])
  expect(result.listItems[0].endColumnIndex).toBeUndefined()
  expect(result.listItems[1].rowIndex).toBeUndefined()
  expect(mockRpc.invocations).toStrictEqual([['IconTheme.getIcons', [{ name: 'file1.txt', type: 1 }]]])
  expect(mockRendererWorker.invocations).toStrictEqual([
    ['MeasureTextHeight.measureTextBlockHeight', expect.any(String), 'custom-font', 14, '20px', 97],
  ])
})

test('handleUpdateFull - sets limitHit to false when search does not hit limit', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  using mockRpc = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': () => ['file-icon', undefined],
  })
  const mockRendererWorker = RendererWorker.registerMockRpc({
    'MeasureTextHeight.measureTextBlockHeight': () => 18,
  })

  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    assetDir: '',
    excludeValue: '',
    flags: 0,
    headerHeight: 40,
    height: 500,
    includeValue: '',
    itemHeight: 20,
    minimumSliderSize: 20,
    platform: 0,
    threads: 0,
    value: 'test',
    workspaceUri: 'file:///test',
  }
  const update = { value: 'test' }
  const searchResults: readonly SearchResult[] = [
    { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: 1 },
    { end: 6, lineNumber: 1, start: 0, text: 'match1', type: 2 },
  ]

  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'(): Promise<{ results: readonly SearchResult[]; limitHit: boolean }> {
      return {
        limitHit: false,
        results: searchResults,
      }
    },
  })

  await handleUpdateFull(state, update)
  const result = SearchViewStates.get(state.uid).newState

  expect(result).toMatchObject({
    fileCount: 1,
    headerHeight: 61,
    icons: ['file-icon', ''],
    items: searchResults,
    limitHit: false,
    listItems: searchResults,
    loaded: true,
    matchCount: 1,
    maxLineY: 2,
    message: '1 result in 1 file',
    searchInputErrorMessage: '',
    value: 'test',
  })
  expect(mockRpc.invocations).toStrictEqual([['IconTheme.getIcons', [{ name: 'file1.txt', type: 1 }]]])
  expect(mockRendererWorker.invocations).toStrictEqual([])
})

test('handleUpdateFull - passes enabled search options to the provider', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  let receivedOptions: TextSearchOptions | undefined
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'(
      _root: string,
      _query: string,
      options: TextSearchOptions,
    ): Promise<{ results: readonly SearchResult[]; limitHit: boolean }> {
      receivedOptions = options
      return {
        limitHit: false,
        results: [],
      }
    },
  })
  const flags = SearchFlags.MatchCase | SearchFlags.MatchWholeWord | SearchFlags.UseIgnoreFiles | SearchFlags.UseRegularExpression
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    contextLines: 2,
    contextLinesEnabled: true,
    flags,
    usePullBasedSearch: true,
    value: 'test',
    workspaceUri: 'file:///test',
  }

  await handleUpdateFull(state, {})
  const result = SearchViewStates.get(state.uid).newState

  expect(receivedOptions).toMatchObject({
    contextLines: 2,
    defaultExcludes: state.defaultExcludes,
    isCaseSensitive: true,
    matchWholeWord: true,
    useIgnoreFiles: true,
    usePullBasedSearch: true,
    useRegularExpression: true,
  })
  expect(result.searchId).not.toBe('')
})

test('handleUpdateFull - disables context in provider options when the toggle is off', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  let receivedOptions: TextSearchOptions | undefined
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'(_root: string, _query: string, options: TextSearchOptions) {
      receivedOptions = options
      return { limitHit: false, results: [] }
    },
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    contextLines: 2,
    contextLinesEnabled: false,
    value: 'test',
    workspaceUri: 'file:///test',
  }

  await handleUpdateFull(state, {})

  expect(receivedOptions?.contextLines).toBe(0)
})

test('handleUpdateFull - enables pull-based search for an explicit file protocol', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  let receivedOptions: TextSearchOptions | undefined
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'(_root: string, _query: string, options: TextSearchOptions) {
      receivedOptions = options
      return { limitHit: false, results: [] }
    },
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    usePullBasedSearch: true,
    value: 'test',
    workspaceUri: 'file:///test',
  }

  await handleUpdateFull(state, {})
  const result = SearchViewStates.get(state.uid).newState

  expect(receivedOptions?.scheme).toBe('file')
  expect(receivedOptions?.usePullBasedSearch).toBe(true)
  expect(result.searchId).not.toBe('')
})

test('handleUpdateFull - rejects a provider result that is not an array', async () => {
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'(): Promise<unknown> {
      return {
        limitHit: false,
        results: {},
      }
    },
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    value: 'test',
    workspaceUri: 'file:///test',
  }

  await expect(handleUpdateFull(state, {})).rejects.toThrow('results must be of type array')
})

test('handleUpdateFull - does not overwrite state after the active search changes', async () => {
  const state = {
    ...CreateDefaultState.createDefaultState(),
    uid: 106,
    workspaceUri: 'file:///test',
  }
  SearchViewStates.set(state.uid, state, state)
  let latestState: typeof state | undefined
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'() {
      const latest = SearchViewStates.get(state.uid)
      latestState = {
        ...latest.newState,
        message: "Replaced 1 occurrence across 1 file with 'new-text'",
        searchId: '',
      }
      SearchViewStates.set(state.uid, latest.oldState, latestState)
      return {
        limitHit: false,
        results: [],
      }
    },
  })

  const result = await handleUpdateFull(state, { value: 'test' })

  expect(result).toBe(state)
  expect(SearchViewStates.get(state.uid).newState).toBe(latestState)
})

test('handleUpdateFull - passes a search session id when refining results while typing is enabled', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  let receivedOptions: TextSearchOptions | undefined
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'(_root: string, _query: string, options: TextSearchOptions) {
      receivedOptions = options
      return { limitHit: false, results: [] }
    },
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    refineResultsWhileTyping: true,
    uid: 7,
    value: 'test',
    workspaceUri: 'file:///test',
  }

  await handleUpdateFull(state, {})

  expect(receivedOptions?.searchSessionId).toBe('text-search-view-7')
})

test('handleUpdateFull - does not pass a search session id when refining results while typing is disabled', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  let receivedOptions: TextSearchOptions | undefined
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'(_root: string, _query: string, options: TextSearchOptions) {
      receivedOptions = options
      return { limitHit: false, results: [] }
    },
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    refineResultsWhileTyping: false,
    value: 'test',
    workspaceUri: 'file:///test',
  }

  await handleUpdateFull(state, {})

  expect(receivedOptions).toBeDefined()
  expect(receivedOptions).not.toHaveProperty('searchSessionId')
})

test('handleUpdateFull - shows new results as a tree when tree view is enabled', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  using _mockIconThemeWorker = IconThemeWorker.registerMockRpc({
    'IconTheme.getIcons': (requests: readonly unknown[]) => requests.map(() => 'icon'),
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    headerHeight: 40,
    height: 500,
    itemHeight: 20,
    minimumSliderSize: 20,
    uid: 7301,
    value: 'test',
    viewMode: 2,
    width: 120,
    workspaceUri: 'file:///test',
  }
  const searchResults: readonly SearchResult[] = [
    { end: 0, lineNumber: 0, start: 0, text: './src/a.ts', type: 1 },
    { end: 6, lineNumber: 1, start: 0, text: 'match1', type: 2 },
    { end: 0, lineNumber: 0, start: 0, text: './root.txt', type: 1 },
    { end: 6, lineNumber: 1, start: 0, text: 'match2', type: 2 },
  ]
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    'TextSearch.search': () => ({ limitHit: false, results: searchResults }),
  })

  await handleUpdateFull(state, { value: 'test' })
  const result = SearchViewStates.get(state.uid).newState

  expect(result.items).toBe(searchResults)
  expect(result.listItems.map((item) => [item.text, item.depth])).toStrictEqual([
    ['src', 0],
    ['src/a.ts', 1],
    ['match1', 2],
    ['root.txt', 0],
    ['match2', 1],
  ])
  expect(result.maxLineY).toBe(5)
  expect(result.icons).toHaveLength(5)
})
