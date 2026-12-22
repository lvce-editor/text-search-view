import { expect, test } from '@jest/globals'
import { removeDirectoryFromItems } from '../src/parts/RemoveDirectoryFromItems/RemoveDirectoryFromItems.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'

test('removeDirectoryFromItems - removes all files below the folder', () => {
  const items = [
    { end: 0, lineNumber: 0, start: 0, text: './src/a.ts', type: TextSearchResultType.File },
    { end: 1, lineNumber: 1, start: 0, text: 'a1', type: TextSearchResultType.Match },
    { end: 0, lineNumber: 0, start: 0, text: './source/x.ts', type: TextSearchResultType.File },
    { end: 1, lineNumber: 1, start: 0, text: 'x1', type: TextSearchResultType.Match },
    { end: 0, lineNumber: 0, start: 0, text: './src/nested/b.ts', type: TextSearchResultType.File },
    { end: 1, lineNumber: 1, start: 0, text: 'b1', type: TextSearchResultType.Match },
    { end: 1, lineNumber: 2, start: 0, text: 'b2', type: TextSearchResultType.Match },
  ]

  const result = removeDirectoryFromItems(items, 'src')

  expect(result.newItems.map((item) => item.text)).toStrictEqual(['./source/x.ts', 'x1'])
  expect(result.newFileCount).toBe(1)
  expect(result.newMatchCount).toBe(1)
})
