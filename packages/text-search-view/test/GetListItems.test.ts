import { expect, test } from '@jest/globals'
import { getListItems } from '../src/parts/GetListItems/GetListItems.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'
import * as ViewMode from '../src/parts/ViewMode/ViewMode.ts'

const results = [
  { end: 0, lineNumber: 0, start: 0, text: './src/a.ts', type: TextSearchResultType.File },
  { end: 1, lineNumber: 1, start: 0, text: 'a', type: TextSearchResultType.Match },
]

test('getListItems - list view keeps flat results', () => {
  expect(getListItems(results, ViewMode.List).map((item) => item.text)).toStrictEqual(['./src/a.ts', 'a'])
})

test('getListItems - tree view adds folder rows', () => {
  const listItems = getListItems(results, ViewMode.Tree)
  expect(listItems.map((item) => item.text)).toStrictEqual(['src', 'src/a.ts', 'a'])
  expect(listItems[0].isDirectory).toBe(true)
})
