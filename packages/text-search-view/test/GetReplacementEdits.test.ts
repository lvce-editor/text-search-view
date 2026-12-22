import { expect, test } from '@jest/globals'
import type { SearchResult } from '../src/parts/SearchResult/SearchResult.ts'
import * as GetReplacementEdits from '../src/parts/GetReplaceElements/GetReplaceElements.ts'
import * as TextSearchResultType from '../src/parts/TextSearchResultType/TextSearchResultType.ts'

test('getReplacementEdits - single file with one match', () => {
  const workspaceUri = 'file:///test'
  const results: readonly SearchResult[] = [
    {
      end: 0,
      lineNumber: 0,
      start: 0,
      text: './file.txt',
      type: TextSearchResultType.File,
    },
    {
      end: 4,
      lineNumber: 1,
      start: 0,
      text: 'test content',
      type: TextSearchResultType.Match,
    },
  ]
  const replacement = 'new'

  const edits = GetReplacementEdits.getReplaceElements(results, workspaceUri, replacement)
  expect(edits).toStrictEqual([
    {
      changes: [
        {
          endColumnIndex: 4,
          endRowIndex: 1,
          startColumnIndex: 0,
          startRowIndex: 0,
          text: 'new',
        },
      ],
      uri: 'file:///test/file.txt',
    },
  ])
})

test('getReplacementEdits - ignores context lines', () => {
  const results: readonly SearchResult[] = [
    { end: 0, lineNumber: 0, start: 0, text: './file.txt', type: TextSearchResultType.File },
    { end: 0, lineNumber: 4, start: 0, text: 'context before', type: TextSearchResultType.Context },
    { end: 6, lineNumber: 5, start: 0, text: 'needle', type: TextSearchResultType.Match },
    { end: 0, lineNumber: 6, start: 0, text: 'context after', type: TextSearchResultType.Context },
  ]

  expect(GetReplacementEdits.getReplaceElements(results, 'file:///test', 'pin')).toStrictEqual([
    {
      changes: [
        {
          endColumnIndex: 6,
          endRowIndex: 5,
          startColumnIndex: 0,
          startRowIndex: 4,
          text: 'pin',
        },
      ],
      uri: 'file:///test/file.txt',
    },
  ])
})

test('getReplacementEdits - multiple files with matches', () => {
  const workspaceUri = 'file:///test'
  const results: readonly SearchResult[] = [
    {
      end: 0,
      lineNumber: 0,
      start: 0,
      text: './file1.txt',
      type: TextSearchResultType.File,
    },
    {
      end: 4,
      lineNumber: 1,
      start: 0,
      text: 'test content',
      type: TextSearchResultType.Match,
    },
    {
      end: 0,
      lineNumber: 0,
      start: 0,
      text: './file2.txt',
      type: TextSearchResultType.File,
    },
    {
      end: 6,
      lineNumber: 3,
      start: 2,
      text: 'test other',
      type: TextSearchResultType.Match,
    },
  ]
  const replacement = 'new'

  const edits = GetReplacementEdits.getReplaceElements(results, workspaceUri, replacement)
  expect(edits).toStrictEqual([
    {
      changes: [
        {
          endColumnIndex: 4,
          endRowIndex: 1,
          startColumnIndex: 0,
          startRowIndex: 0,
          text: 'new',
        },
      ],
      uri: 'file:///test/file1.txt',
    },
    {
      changes: [
        {
          endColumnIndex: 6,
          endRowIndex: 3,
          startColumnIndex: 2,
          startRowIndex: 2,
          text: 'new',
        },
      ],
      uri: 'file:///test/file2.txt',
    },
  ])
})

test('getReplacementEdits - empty results', () => {
  const workspaceUri = 'file:///test'
  const results: readonly SearchResult[] = []
  const replacement = 'new'

  const edits = GetReplacementEdits.getReplaceElements(results, workspaceUri, replacement)
  expect(edits).toStrictEqual([])
})

test('getReplacementEdits - file with multiple matches', () => {
  const workspaceUri = 'file:///test'
  const results: readonly SearchResult[] = [
    {
      end: 0,
      lineNumber: 0,
      start: 0,
      text: './file.txt',
      type: TextSearchResultType.File,
    },
    {
      end: 4,
      lineNumber: 1,
      start: 0,
      text: 'test content test',
      type: TextSearchResultType.Match,
    },
    {
      end: 16,
      lineNumber: 1,
      start: 12,
      text: 'test content test',
      type: TextSearchResultType.Match,
    },
  ]
  const replacement = 'new'

  const edits = GetReplacementEdits.getReplaceElements(results, workspaceUri, replacement)
  expect(edits).toStrictEqual([
    {
      changes: [
        {
          endColumnIndex: 4,
          endRowIndex: 1,
          startColumnIndex: 0,
          startRowIndex: 0,
          text: 'new',
        },
        {
          endColumnIndex: 16,
          endRowIndex: 1,
          startColumnIndex: 12,
          startRowIndex: 0,
          text: 'new',
        },
      ],
      uri: 'file:///test/file.txt',
    },
  ])
})

test('getReplacementEdits - handles different file paths', () => {
  const workspaceUri = 'memfs:///test'
  const results: readonly SearchResult[] = [
    {
      end: 0,
      lineNumber: 0,
      start: 0,
      text: 'file.txt',
      type: TextSearchResultType.File,
    },
    {
      end: 4,
      lineNumber: 1,
      start: 0,
      text: 'test content',
      type: TextSearchResultType.Match,
    },
  ]
  const replacement = 'new'

  const edits = GetReplacementEdits.getReplaceElements(results, workspaceUri, replacement)
  expect(edits).toStrictEqual([
    {
      changes: [
        {
          endColumnIndex: 4,
          endRowIndex: 1,
          startColumnIndex: 0,
          startRowIndex: 0,
          text: 'new',
        },
      ],
      uri: 'memfs:///test/file.txt',
    },
  ])
})

test('getReplacementEdits - uses absolute columns when the preview is truncated', () => {
  const results: readonly SearchResult[] = [
    {
      end: 0,
      lineNumber: 0,
      start: 0,
      text: './src/app.test.ts',
      type: TextSearchResultType.File,
    },
    {
      end: 32,
      endColumnIndex: 41,
      lineNumber: 3,
      rowIndex: 2,
      start: 26,
      startColumnIndex: 35,
      text: "const expected = alpha === 'needle'",
      type: TextSearchResultType.Match,
    },
  ]

  expect(GetReplacementEdits.getReplaceElements(results, 'file:///workspace', 'pin')).toStrictEqual([
    {
      changes: [
        {
          endColumnIndex: 41,
          endRowIndex: 3,
          startColumnIndex: 35,
          startRowIndex: 2,
          text: 'pin',
        },
      ],
      uri: 'file:///workspace/src/app.test.ts',
    },
  ])
})
