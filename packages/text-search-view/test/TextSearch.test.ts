import { expect, test } from '@jest/globals'
import { RendererWorker, TextSearchWorker } from '@lvce-editor/rpc-registry'
import type { TextSearchOptions } from '../src/parts/TextSearchOptions/TextSearchOptions.ts'
import * as SearchFlags from '../src/parts/SearchFlags/SearchFlags.ts'
import { textSearch } from '../src/parts/TextSearch/TextSearch.ts'

test('textSearch - delegates searching to the text search worker', async () => {
  const completion = {
    limitHit: false,
    results: [{ end: 0, lineNumber: 0, start: 0, text: 'result', type: 1 }],
  }
  using mockRpc = TextSearchWorker.registerMockRpc({
    'TextSearch.search': () => completion,
  })
  const options = {
    assetDir: '/assets',
    contextLines: 0,
    exclude: '',
    flags: 0,
    include: '*.ts',
    isCaseSensitive: false,
    limit: 20_000,
    matchWholeWord: false,
    query: 'search term',
    root: 'file:///workspace',
    scheme: 'file',
    threads: 1,
    useIgnoreFiles: true,
    usePullBasedSearch: false,
    useRegularExpression: false,
  } satisfies TextSearchOptions

  const result = await textSearch('file:///workspace', 'search term', options, '/assets', 1, 'search-1', 42)

  expect(result).toStrictEqual(completion)
  expect(mockRpc.invocations).toStrictEqual([['TextSearch.search', 'file:///workspace', 'search term', options, '/assets', 1, 'search-1', 42]])
})

test('textSearch - supplies open editor uris when the filter is enabled', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({
    'GetActiveEditor.getOpenEditorUris': () => ['file:///workspace/src/app.ts'],
  })
  using textSearchRpc = TextSearchWorker.registerMockRpc({
    'TextSearch.search': () => ({ limitHit: false, results: [] }),
  })
  const options = {
    assetDir: '/assets',
    contextLines: 0,
    exclude: '',
    flags: 64,
    include: '',
    isCaseSensitive: false,
    limit: 20_000,
    matchWholeWord: false,
    query: 'needle',
    root: 'file:///workspace',
    scheme: 'file',
    threads: 1,
    useIgnoreFiles: true,
    usePullBasedSearch: false,
    useRegularExpression: false,
  } satisfies TextSearchOptions

  await textSearch('file:///workspace', 'needle', options, '/assets', 1, 'search-1', 42)

  expect(rendererRpc.invocations).toStrictEqual([['GetActiveEditor.getOpenEditorUris']])
  expect(textSearchRpc.invocations).toStrictEqual([
    [
      'TextSearch.search',
      'file:///workspace',
      'needle',
      { ...options, openEditorUris: ['file:///workspace/src/app.ts'] },
      '/assets',
      1,
      'search-1',
      42,
    ],
  ])
})

const createOptions = (flags: number): TextSearchOptions => {
  return {
    assetDir: '/assets',
    contextLines: 0,
    exclude: '',
    flags,
    include: '',
    isCaseSensitive: false,
    limit: 20_000,
    matchWholeWord: false,
    query: 'needle',
    root: 'file:///workspace',
    scheme: 'file',
    threads: 1,
    useIgnoreFiles: true,
    usePullBasedSearch: false,
    useRegularExpression: false,
  }
}

test('textSearch - supplies changed file uris when the filter is enabled', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getEnabledProviderIds': () => ['git'],
    'ExtensionHostSourceControl.getGroups': () => [{ id: 'working-tree', items: [{ file: 'src/changed.ts' }], label: 'Changes' }],
  })
  using textSearchRpc = TextSearchWorker.registerMockRpc({
    'TextSearch.search': () => ({ limitHit: false, results: [] }),
  })
  const options = createOptions(SearchFlags.ChangedFiles)

  await textSearch('file:///workspace', 'needle', options, '/assets', 1, 'search-1', 42)

  expect(rendererRpc.invocations).toStrictEqual([
    ['ExtensionHostSourceControl.getEnabledProviderIds', 'file', 'file:///workspace'],
    ['ExtensionHostSourceControl.getGroups', 'git', 'file:///workspace'],
  ])
  expect(textSearchRpc.invocations).toStrictEqual([
    [
      'TextSearch.search',
      'file:///workspace',
      'needle',
      { ...options, openEditorUris: ['file:///workspace/src/changed.ts'] },
      '/assets',
      1,
      'search-1',
      42,
    ],
  ])
})

test('textSearch - searches changed open editors when both filters are enabled', async () => {
  using rendererRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getEnabledProviderIds': () => ['git'],
    'ExtensionHostSourceControl.getGroups': () => [
      { id: 'working-tree', items: [{ file: 'src/changed.ts' }, { file: 'src/closed.ts' }], label: 'Changes' },
    ],
    'GetActiveEditor.getOpenEditorUris': () => ['file:///workspace/src/changed.ts', 'file:///workspace/src/unchanged.ts'],
  })
  using textSearchRpc = TextSearchWorker.registerMockRpc({
    'TextSearch.search': () => ({ limitHit: false, results: [] }),
  })
  const options = createOptions(SearchFlags.ChangedFiles | SearchFlags.OpenEditors)

  await textSearch('file:///workspace', 'needle', options, '/assets', 1, 'search-1', 42)

  expect(rendererRpc.invocations[0]).toStrictEqual(['GetActiveEditor.getOpenEditorUris'])
  expect(textSearchRpc.invocations).toStrictEqual([
    [
      'TextSearch.search',
      'file:///workspace',
      'needle',
      { ...options, openEditorUris: ['file:///workspace/src/changed.ts'] },
      '/assets',
      1,
      'search-1',
      42,
    ],
  ])
})

test('textSearch - searches no files when there are no changed files', async () => {
  using _rendererRpc = RendererWorker.registerMockRpc({
    'ExtensionHostSourceControl.getEnabledProviderIds': () => [],
  })
  using textSearchRpc = TextSearchWorker.registerMockRpc({
    'TextSearch.search': () => ({ limitHit: false, results: [] }),
  })
  const options = createOptions(SearchFlags.ChangedFiles)

  await textSearch('file:///workspace', 'needle', options, '/assets', 1, 'search-1', 42)

  expect(textSearchRpc.invocations).toStrictEqual([
    ['TextSearch.search', 'file:///workspace', 'needle', { ...options, openEditorUris: [] }, '/assets', 1, 'search-1', 42],
  ])
})
