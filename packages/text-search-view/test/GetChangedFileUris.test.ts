import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { getChangedFileUris } from '../src/parts/GetChangedFileUris/GetChangedFileUris.ts'

test('getChangedFileUris - returns no uris without a root', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({})
  expect(await getChangedFileUris('')).toStrictEqual([])
  expect(rendererRpc.invocations).toStrictEqual([])
})

test('getChangedFileUris - collects files from all groups of all providers', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getEnabledProviderIds': () => ['git', 'other'],
    'ExtensionHostSourceControl.getGroups': (providerId: string) => {
      if (providerId === 'git') {
        return [
          { id: 'index', items: [{ file: 'src/staged.ts' }], label: 'Staged Changes' },
          { id: 'working-tree', items: [{ file: 'src/modified.ts' }, { file: 'src/deleted.ts', strikeThrough: true }], label: 'Changes' },
          { id: 'untracked', items: [{ file: 'src/modified.ts' }, { file: 'new file.txt' }], label: 'Untracked Changes' },
        ]
      }
      return [
        { id: 'changes', items: [{ file: 'file:///workspace/absolute.ts' }, null, { file: '' }, { file: 42 }], label: 'Changes' },
        null,
        { items: 'invalid' },
      ]
    },
  })

  const result = await getChangedFileUris('file:///workspace/')

  expect(result).toStrictEqual([
    'file:///workspace/src/staged.ts',
    'file:///workspace/src/modified.ts',
    'file:///workspace/new file.txt',
    'file:///workspace/absolute.ts',
  ])
  expect(rendererRpc.invocations).toStrictEqual([
    ['ExtensionHostSourceControl.getEnabledProviderIds', 'file', 'file:///workspace/'],
    ['ExtensionHostSourceControl.getGroups', 'git', 'file:///workspace/'],
    ['ExtensionHostSourceControl.getGroups', 'other', 'file:///workspace/'],
  ])
})

test('getChangedFileUris - uses the file scheme for plain paths', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getEnabledProviderIds': () => ['git'],
    'ExtensionHostSourceControl.getGroups': () => [{ id: 'working-tree', items: [{ file: '/a.txt' }], label: 'Changes' }],
  })

  const result = await getChangedFileUris('/workspace')

  expect(result).toStrictEqual(['/workspace/a.txt'])
  expect(rendererRpc.invocations[0]).toStrictEqual(['ExtensionHostSourceControl.getEnabledProviderIds', 'file', '/workspace'])
})

test('getChangedFileUris - ignores invalid provider results', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getEnabledProviderIds': () => undefined,
  })
  expect(await getChangedFileUris('memfs:///workspace')).toStrictEqual([])
  expect(rendererRpc.invocations).toStrictEqual([['ExtensionHostSourceControl.getEnabledProviderIds', 'memfs', 'memfs:///workspace']])
})

test('getChangedFileUris - ignores invalid group results', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getEnabledProviderIds': () => ['git'],
    'ExtensionHostSourceControl.getGroups': () => undefined,
  })
  expect(await getChangedFileUris('memfs:///workspace')).toStrictEqual([])
  expect(rendererRpc.invocations).toHaveLength(2)
})
