import { expect, test } from '@jest/globals'
import { TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import type { SearchResult } from '../src/parts/SearchResult/SearchResult.ts'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleResize } from '../src/parts/HandleResize/HandleResize.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'

const createMatchItem = (text: string): SearchResult => {
  return {
    end: 0,
    lineNumber: 0,
    start: 0,
    text,
    type: TextSearchResultType.Match,
  }
}

test('handleResize - clamps delta and computes visible items when content overflows', async () => {
  const listItems = [
    createMatchItem('match-0'),
    createMatchItem('match-1'),
    createMatchItem('match-2'),
    createMatchItem('match-3'),
    createMatchItem('match-4'),
    createMatchItem('match-5'),
    createMatchItem('match-6'),
    createMatchItem('match-7'),
    createMatchItem('match-8'),
    createMatchItem('match-9'),
  ]
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    deltaY: 999,
    fileIconCache: {},
    headerHeight: 40,
    itemHeight: 20,
    listItems,
    minimumSliderSize: 20,
  }

  const result = await handleResize(state, 10, 20, 300, 140)

  expect(result.deltaY).toBe(100)
  expect(result.finalDeltaY).toBe(100)
  expect(result.minLineY).toBe(5)
  expect(result.maxLineY).toBe(10)
  expect(result.scrollBarHeight).toBe(50)
  expect(result.scrollBarY).toBe(50)
  expect(result.icons).toStrictEqual(['', '', '', '', ''])
  expect(result.fileIconCache).toBe(state.fileIconCache)
  expect(result.x).toBe(10)
  expect(result.y).toBe(20)
  expect(result.width).toBe(300)
  expect(result.height).toBe(140)
})

test('handleResize - sets scrollBarY to 0 when content fits in viewport', async () => {
  const listItems = [createMatchItem('match-0'), createMatchItem('match-1'), createMatchItem('match-2')]
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    deltaY: 50,
    fileIconCache: {},
    headerHeight: 40,
    itemHeight: 20,
    listItems,
    minimumSliderSize: 20,
  }

  const result = await handleResize(state, 0, 0, 200, 140)

  expect(result.deltaY).toBe(0)
  expect(result.finalDeltaY).toBe(0)
  expect(result.minLineY).toBe(0)
  expect(result.maxLineY).toBe(3)
  expect(result.scrollBarHeight).toBe(0)
  expect(result.scrollBarY).toBe(0)
  expect(result.icons).toStrictEqual(['', '', ''])
})

test('handleResize - remeasures the message and updates the header height', async () => {
  using mockRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 78,
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    headerHeight: 70,
    message: "Replaced 4 occurrences across 2 files with 'replacement-value-with-long-text'",
    messageHeight: 39,
    width: 400,
  }

  const result = await handleResize(state, 0, 0, 170, 500)

  expect(result.messageHeight).toBe(91)
  expect(result.headerHeight).toBe(122)
  expect(mockRpc.invocations).toStrictEqual([
    [
      'TextMeasurement.measureTextBlockHeight',
      "Replaced 4 occurrences across 2 files with 'replacement-value-with-long-text'",
      'system-ui',
      13,
      13,
      118,
    ],
  ])
})

test('handleResize - includes the open in editor link in the measured message', async () => {
  using mockRpc = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': (message: string) => {
      expect(message).toBe('645 results in 56 files - Open in editor')
      return 26
    },
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    headerHeight: 70,
    matchCount: 645,
    message: '645 results in 56 files',
    messageHeight: 30,
    showOpenInEditorLink: true,
    width: 400,
  }

  const result = await handleResize(state, 0, 0, 170, 500)

  expect(result.messageHeight).toBe(39)
  expect(result.headerHeight).toBe(79)
  expect(mockRpc.invocations).toStrictEqual([
    ['TextMeasurement.measureTextBlockHeight', '645 results in 56 files - Open in editor', 'system-ui', 13, 13, 118],
  ])
})
