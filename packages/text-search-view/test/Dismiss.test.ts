import { expect, test } from '@jest/globals'
import { TextMeasurementWorker } from '@lvce-editor/rpc-registry'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as Dismiss from '../src/parts/Dismiss/Dismiss.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'

test('dismissItem - no focused item', async () => {
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    listFocusedIndex: -1,
  }

  const result = await Dismiss.dismissItem(state)
  expect(result).toBe(state)
})

test('dismissItem - dismiss file item', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    fileCount: 2,
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'match1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'file2.txt', type: TextSearchResultType.File },
    ],
    listFocusedIndex: 0,
    matchCount: 1,
  }

  const result = await Dismiss.dismissItem(state)
  expect(result.items).toHaveLength(1)
  expect(result.fileCount).toBe(1)
  expect(result.matchCount).toBe(0)
  expect(result.listFocusedIndex).toBe(0)
})

test('dismissItem - dismiss match item', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    fileCount: 1,
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'file1.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'match1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'match2', type: TextSearchResultType.Match },
    ],
    listFocusedIndex: 1,
    matchCount: 2,
  }

  const result = await Dismiss.dismissItem(state)
  expect(result.items).toHaveLength(2)
  expect(result.fileCount).toBe(1)
  expect(result.matchCount).toBe(1)
  expect(result.listFocusedIndex).toBe(1)
})

const measureMockRpc = (): ReturnType<typeof TextMeasurementWorker.registerMockRpc> =>
  TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })

test('dismissItem - dismisses the focused match when the first group is collapsed', async () => {
  using _mockTextMeasurementWorker = measureMockRpc()
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    collapsedPaths: ['a.txt'],
    fileCount: 2,
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'a.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'a1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'a2', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'b.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'b2', type: TextSearchResultType.Match },
    ],
    listFocusedIndex: 3,
    listItems: [
      { end: 0, lineNumber: 0, start: 0, text: 'a.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'b2', type: TextSearchResultType.Match },
    ],
    matchCount: 4,
  }

  const result = await Dismiss.dismissItem(state)
  expect(result.items.map((item) => item.text)).toStrictEqual(['a.txt', 'a1', 'a2', 'b.txt', 'b1'])
  expect(result.collapsedPaths).toStrictEqual(['a.txt'])
  expect(result.fileCount).toBe(2)
  expect(result.matchCount).toBe(3)
  expect(result.listItems.map((item) => item.text)).toStrictEqual(['a.txt', 'b.txt', 'b1'])
  expect(result.listFocusedIndex).toBe(2)
})

test('dismissItem - skips several collapsed groups before the focused match', async () => {
  using _mockTextMeasurementWorker = measureMockRpc()
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    collapsedPaths: ['a.txt', 'b.txt'],
    fileCount: 3,
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'a.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'a1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'b.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'c.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'c1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'c2', type: TextSearchResultType.Match },
    ],
    listFocusedIndex: 3,
    listItems: [
      { end: 0, lineNumber: 0, start: 0, text: 'a.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'c.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'c1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'c2', type: TextSearchResultType.Match },
    ],
    matchCount: 4,
  }

  const result = await Dismiss.dismissItem(state)
  expect(result.items.map((item) => item.text)).toStrictEqual(['a.txt', 'a1', 'b.txt', 'b1', 'c.txt', 'c2'])
  expect(result.fileCount).toBe(3)
  expect(result.matchCount).toBe(3)
  expect(result.listFocusedIndex).toBe(3)
})

test('dismissItem - dismissing a collapsed file removes the file with all its matches', async () => {
  using _mockTextMeasurementWorker = measureMockRpc()
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    collapsedPaths: ['a.txt'],
    fileCount: 2,
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'a.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'a1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'a2', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'b.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b1', type: TextSearchResultType.Match },
    ],
    listFocusedIndex: 0,
    listItems: [
      { end: 0, lineNumber: 0, start: 0, text: 'a.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b1', type: TextSearchResultType.Match },
    ],
    matchCount: 3,
  }

  const result = await Dismiss.dismissItem(state)
  expect(result.items.map((item) => item.text)).toStrictEqual(['b.txt', 'b1'])
  expect(result.fileCount).toBe(1)
  expect(result.matchCount).toBe(1)
  expect(result.listItems.map((item) => item.text)).toStrictEqual(['b.txt', 'b1'])
  expect(result.listFocusedIndex).toBe(0)
})

test('dismissItem - dismissing the only visible match of a group moves focus to a visible row', async () => {
  using _mockTextMeasurementWorker = measureMockRpc()
  const state: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    collapsedPaths: ['a.txt'],
    fileCount: 2,
    items: [
      { end: 0, lineNumber: 0, start: 0, text: 'a.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'a1', type: TextSearchResultType.Match },
      { end: 0, lineNumber: 0, start: 0, text: 'b.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b1', type: TextSearchResultType.Match },
    ],
    listFocusedIndex: 2,
    listItems: [
      { end: 0, lineNumber: 0, start: 0, text: 'a.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b.txt', type: TextSearchResultType.File },
      { end: 0, lineNumber: 0, start: 0, text: 'b1', type: TextSearchResultType.Match },
    ],
    matchCount: 2,
  }

  const result = await Dismiss.dismissItem(state)
  expect(result.items.map((item) => item.text)).toStrictEqual(['a.txt', 'a1'])
  expect(result.listItems.map((item) => item.text)).toStrictEqual(['a.txt'])
  expect(result.listFocusedIndex).toBe(0)
})
