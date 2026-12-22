import { expect, test } from '@jest/globals'
import { DialogWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import * as ReplaceAllAndPrompt from '../src/parts/ReplaceAllAndPrompt/ReplaceAllAndPrompt.ts'

test('replaceAllAndPrompt - user cancels prompt', async () => {
  using mockRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt': () => false,
  })

  const result = await ReplaceAllAndPrompt.replaceAllAndPrompt('/test/workspace', [{ text: 'test.txt', type: 'file' }], 'replacement', 5, 2)

  expect(result).toBe(false)
  expect(mockRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt',
      "Replace 5 occurrences across 2 files with 'replacement'",
      {
        confirmMessage: 'Replace',
        title: 'Replace All',
      },
    ],
  ])
})

test('replaceAllAndPrompt - user confirms prompt', async () => {
  using mockRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt': () => true,
  })

  const result = await ReplaceAllAndPrompt.replaceAllAndPrompt('/test/workspace', [{ text: 'test.txt', type: 'file' }], 'replacement', 5, 2)

  expect(result).toBe(true)
  expect(mockRpc.invocations).toStrictEqual([
    [
      'ConfirmPrompt.prompt',
      "Replace 5 occurrences across 2 files with 'replacement'",
      {
        confirmMessage: 'Replace',
        title: 'Replace All',
      },
    ],
  ])
})

test('replaceAllAndPrompt - validates input parameters', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

  // @ts-expect-error -- A numeric root URI exercises the runtime validation.
  await expect(ReplaceAllAndPrompt.replaceAllAndPrompt(123, [], 'replacement', 5, 2)).rejects.toThrow('expected value to be of type string')
  expect(mockRpc.invocations).toStrictEqual([])
})
