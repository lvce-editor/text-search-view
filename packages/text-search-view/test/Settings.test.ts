import { expect, test } from '@jest/globals'
import { readFile } from 'node:fs/promises'

interface Setting {
  readonly id?: string
}

const loadSettings = async (): Promise<readonly Setting[]> => {
  const content = await readFile(new URL('../settings.json', import.meta.url), 'utf8')
  return JSON.parse(content) as readonly Setting[]
}

test('contains all text search settings', async () => {
  const settings = await loadSettings()

  expect(settings.map((setting) => setting.id)).toStrictEqual([
    'search.exclude',
    'search.threads',
    'Search.usePullBasedSearch',
    'textSearch.maxResults',
    'Search.showOpenInEditorLink',
    'Search.refineResultsWhileTyping',
  ])
})

test('textSearch.maxResults defaults to 20,000', async () => {
  const settings = await loadSettings()
  const maxResults = settings.find((setting) => setting.id === 'textSearch.maxResults')

  expect(maxResults).toStrictEqual(
    expect.objectContaining({
      minimum: 1,
      type: 'number',
      value: 20_000,
    }),
  )
})

test('search.exclude has an array default', async () => {
  const settings = await loadSettings()
  const searchExclude = settings.find((setting) => setting.id === 'search.exclude')

  expect(searchExclude).toStrictEqual(
    expect.objectContaining({
      type: 'array',
      value: [],
    }),
  )
})

test('Search.refineResultsWhileTyping is enabled by default', async () => {
  const settings = await loadSettings()
  const setting = settings.find((item) => item.id === 'Search.refineResultsWhileTyping')

  expect(setting).toStrictEqual(
    expect.objectContaining({
      type: 'boolean',
      value: true,
    }),
  )
})
