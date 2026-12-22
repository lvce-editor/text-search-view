import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { getRefineResultsWhileTyping } from '../src/parts/GetRefineResultsWhileTyping/GetRefineResultsWhileTyping.ts'

test('getRefineResultsWhileTyping - enabled by default', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get': () => undefined,
  })
  expect(await getRefineResultsWhileTyping()).toBe(true)
  expect(mockRpc.invocations).toStrictEqual([['Preferences.get', 'Search.refineResultsWhileTyping']])
})

test('getRefineResultsWhileTyping - disabled', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get': () => false,
  })
  expect(await getRefineResultsWhileTyping()).toBe(false)
})

test('getRefineResultsWhileTyping - enabled when the preference cannot be read', async () => {
  using _mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get': () => {
      throw new Error('not available')
    },
  })
  expect(await getRefineResultsWhileTyping()).toBe(true)
})
