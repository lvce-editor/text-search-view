import { expect, test } from '@jest/globals'
import { TextMeasurementWorker, TextSearchWorker } from '@lvce-editor/rpc-registry'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleContextLinesInput } from '../src/parts/HandleContextLinesInput/HandleContextLinesInput.ts'

test.each([
  { expected: 3, input: '3', name: 'updates context lines' },
  { expected: 0, input: '-1', name: 'clamps negative values' },
  { expected: 0, input: '', name: 'treats an empty value as zero' },
] as const)('handleContextLinesInput - $name', async ({ expected, input }) => {
  const state = CreateDefaultState.createDefaultState()
  const newState = await handleContextLinesInput(state, input)
  expect(newState.contextLines).toBe(expected)
})

test('handleContextLinesInput - ignores invalid values', async () => {
  const state = CreateDefaultState.createDefaultState()
  const newState = await handleContextLinesInput(state, 'invalid')
  expect(newState).toBe(state)
})

test('handleContextLinesInput - reruns the search with the new value', async () => {
  using _mockTextMeasurementWorker = TextMeasurementWorker.registerMockRpc({
    'TextMeasurement.measureTextBlockHeight': () => 13,
  })
  let receivedOptions: unknown
  using _mockTextSearchWorker = TextSearchWorker.registerMockRpc({
    async 'TextSearch.search'(_root: string, _query: string, options: unknown) {
      receivedOptions = options
      return { limitHit: false, results: [] }
    },
  })
  const state = {
    ...CreateDefaultState.createDefaultState(),
    contextLinesEnabled: true,
    uid: 201,
    value: 'needle',
    workspaceUri: 'file:///test',
  }

  await handleContextLinesInput(state, '2')

  expect(receivedOptions).toMatchObject({ contextLines: 2 })
})
