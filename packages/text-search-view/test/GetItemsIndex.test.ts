import { expect, test } from '@jest/globals'
import { getItemsIndex } from '../src/parts/GetItemsIndex/GetItemsIndex.ts'
import { getTreeListItems } from '../src/parts/GetTreeListItems/GetTreeListItems.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'
import * as ViewMode from '../src/parts/ViewMode/ViewMode.ts'

const items = [
  { end: 0, lineNumber: 0, start: 0, text: './src/a.ts', type: TextSearchResultType.File },
  { end: 1, lineNumber: 1, start: 0, text: 'a1', type: TextSearchResultType.Match },
  { end: 0, lineNumber: 0, start: 0, text: './root.txt', type: TextSearchResultType.File },
  { end: 1, lineNumber: 1, start: 0, text: 'r1', type: TextSearchResultType.Match },
  { end: 0, lineNumber: 0, start: 0, text: './src/b.ts', type: TextSearchResultType.File },
  { end: 1, lineNumber: 1, start: 0, text: 'b1', type: TextSearchResultType.Match },
  { end: 1, lineNumber: 2, start: 0, text: 'b2', type: TextSearchResultType.Match },
]

test('getItemsIndex - list view uses the same index', () => {
  expect(getItemsIndex(items, items, ViewMode.List, 3)).toBe(3)
})

test('getItemsIndex - tree view maps rows to flat result indices', () => {
  const listItems = getTreeListItems(items)
  expect(listItems.map((item) => item.text)).toStrictEqual(['src', 'src/a.ts', 'a1', 'src/b.ts', 'b1', 'b2', 'root.txt', 'r1'])
  expect(getItemsIndex(items, listItems, ViewMode.Tree, 0)).toBe(-1)
  expect(getItemsIndex(items, listItems, ViewMode.Tree, 1)).toBe(0)
  expect(getItemsIndex(items, listItems, ViewMode.Tree, 2)).toBe(1)
  expect(getItemsIndex(items, listItems, ViewMode.Tree, 3)).toBe(4)
  expect(getItemsIndex(items, listItems, ViewMode.Tree, 5)).toBe(6)
  expect(getItemsIndex(items, listItems, ViewMode.Tree, 7)).toBe(3)
  expect(getItemsIndex(items, listItems, ViewMode.Tree, 8)).toBe(-1)
  expect(getItemsIndex(items, listItems, ViewMode.Tree, -1)).toBe(-1)
})

test('getItemsIndex - list view maps rows through collapsed groups', () => {
  const collapsedItems = [
    { end: 0, lineNumber: 0, start: 0, text: 'a.txt', type: TextSearchResultType.File },
    { end: 1, lineNumber: 1, start: 0, text: 'a1', type: TextSearchResultType.Match },
    { end: 1, lineNumber: 2, start: 0, text: 'a2', type: TextSearchResultType.Match },
    { end: 0, lineNumber: 0, start: 0, text: 'b.txt', type: TextSearchResultType.File },
    { end: 1, lineNumber: 1, start: 0, text: 'b1', type: TextSearchResultType.Match },
    { end: 1, lineNumber: 2, start: 0, text: 'b2', type: TextSearchResultType.Match },
  ]
  const collapsedPaths = ['a.txt']
  expect(getItemsIndex(collapsedItems, collapsedItems, ViewMode.List, 1, collapsedPaths)).toBe(3)
  expect(getItemsIndex(collapsedItems, collapsedItems, ViewMode.List, 3, collapsedPaths)).toBe(5)
  expect(getItemsIndex(collapsedItems, collapsedItems, ViewMode.List, 4, collapsedPaths)).toBe(-1)
  expect(getItemsIndex(collapsedItems, collapsedItems, ViewMode.List, -1, collapsedPaths)).toBe(-1)
})

test('getItemsIndex - list view without collapsed groups keeps the same index', () => {
  expect(getItemsIndex(items, items, ViewMode.List, 3, [])).toBe(3)
})
