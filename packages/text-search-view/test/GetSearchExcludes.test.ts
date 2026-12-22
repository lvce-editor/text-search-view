import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as GetSearchExcludes from '../src/parts/GetSearchExcludes/GetSearchExcludes.ts'

test('getSearchExcludes - returns search exclude patterns', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get': () => ['**/excluded', '**/result.txt'],
  })

  await expect(GetSearchExcludes.getSearchExcludes()).resolves.toStrictEqual(['**/excluded', '**/result.txt'])
  expect(mockRpc.invocations).toStrictEqual([['Preferences.get', 'search.exclude']])
})

test('getSearchExcludes - ignores invalid array entries', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get': () => ['**/excluded', false, undefined, 1],
  })

  await expect(GetSearchExcludes.getSearchExcludes()).resolves.toStrictEqual(['**/excluded'])
  expect(mockRpc.invocations).toStrictEqual([['Preferences.get', 'search.exclude']])
})

test('getSearchExcludes - supports legacy object settings', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get': () => ({
      '**/*.tmp': false,
      '**/excluded': true,
      '**/result.txt': true,
    }),
  })

  await expect(GetSearchExcludes.getSearchExcludes()).resolves.toStrictEqual(['**/excluded', '**/result.txt'])
  expect(mockRpc.invocations).toStrictEqual([['Preferences.get', 'search.exclude']])
})

test('getSearchExcludes - returns no patterns for invalid values', async () => {
  const values = [undefined, null, '', true]
  for (const value of values) {
    using mockRpc = RendererWorker.registerMockRpc({
      'Preferences.get': () => value,
    })

    await expect(GetSearchExcludes.getSearchExcludes()).resolves.toStrictEqual([])
    expect(mockRpc.invocations).toStrictEqual([['Preferences.get', 'search.exclude']])
  }
})

test('getSearchExcludes - returns fallback when preferences are unavailable', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

  await expect(GetSearchExcludes.getSearchExcludes(['.git', 'node_modules'])).resolves.toStrictEqual(['.git', 'node_modules'])
  expect(mockRpc.invocations).toStrictEqual([['Preferences.get', 'search.exclude']])
})
