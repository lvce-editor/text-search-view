import { expect, test } from '@jest/globals'
import { MenuEntryId, MenuItemFlags, TextSearchResultType } from '@lvce-editor/constants'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getMenuEntries } from '../src/parts/GetMenuEntries/GetMenuEntries.ts'
import { menuEntrySeparator } from '../src/parts/MenuEntrySeparator/MenuEntrySeparator.ts'
import * as ViewMode from '../src/parts/ViewMode/ViewMode.ts'

const file = {
  end: 0,
  lineNumber: 0,
  start: 0,
  text: './src/file.ts',
  type: TextSearchResultType.File,
}

const match = {
  end: 5,
  lineNumber: 1,
  start: 0,
  text: 'match',
  type: TextSearchResultType.Match,
}

test('returns grouped file menu entries including reveal in explorer', () => {
  const state = {
    ...createDefaultState(),
    items: [file],
    workspaceUri: 'file:///workspace',
  }
  const entries = getMenuEntries(state, { index: 0, menuId: MenuEntryId.Search })

  expect(entries).toStrictEqual([
    {
      command: 'Search.replaceAll',
      flags: MenuItemFlags.None,
      id: 'replaceAll',
      label: 'Replace All',
    },
    {
      command: 'Search.removeCurrent',
      flags: MenuItemFlags.None,
      id: 'dismiss',
      label: 'Dismiss',
    },
    menuEntrySeparator,
    {
      command: 'Search.copy',
      flags: MenuItemFlags.None,
      id: 'copy',
      label: 'Copy',
    },
    {
      command: 'Search.copyPath',
      flags: MenuItemFlags.None,
      id: 'copyPath',
      label: 'Copy Path',
    },
    {
      command: 'Search.copyAll',
      flags: MenuItemFlags.None,
      id: 'copyAll',
      label: 'Copy All',
    },
    menuEntrySeparator,
    {
      args: ['file:///workspace/src/file.ts'],
      command: 'RevealInExplorer.reveal',
      flags: MenuItemFlags.None,
      id: 'revealInExplorerView',
      label: 'Reveal in Explorer View',
    },
  ])
})

test('returns grouped match menu entries that reveal the containing file', () => {
  const state = {
    ...createDefaultState(),
    items: [file, match],
    workspaceUri: 'memfs://workspace',
  }
  const entries = getMenuEntries(state, { index: 1, menuId: MenuEntryId.Search })

  expect(entries).toStrictEqual([
    {
      command: 'Search.removeCurrent',
      flags: MenuItemFlags.None,
      id: 'dismiss',
      label: 'Dismiss',
    },
    menuEntrySeparator,
    {
      command: 'Search.copy',
      flags: MenuItemFlags.None,
      id: 'copy',
      label: 'Copy',
    },
    {
      command: 'Search.copyAll',
      flags: MenuItemFlags.None,
      id: 'copyAll',
      label: 'Copy All',
    },
    menuEntrySeparator,
    {
      args: ['memfs://workspace/src/file.ts'],
      command: 'RevealInExplorer.reveal',
      flags: MenuItemFlags.None,
      id: 'revealInExplorerView',
      label: 'Reveal in Explorer View',
    },
  ])
})

test('list view menu uses the rendered row when a group is collapsed', () => {
  const otherFile = {
    end: 0,
    lineNumber: 0,
    start: 0,
    text: './src/other.ts',
    type: TextSearchResultType.File,
  }
  const otherMatch = {
    end: 5,
    lineNumber: 2,
    start: 0,
    text: 'other',
    type: TextSearchResultType.Match,
  }
  const items = [file, match, otherFile, otherMatch]
  const expected = getMenuEntries({ ...createDefaultState(), items, workspaceUri: 'file:///workspace' }, { index: 3, menuId: MenuEntryId.Search })
  // Rendered rows: ./src/file.ts (collapsed), ./src/other.ts, other
  const state = {
    ...createDefaultState(),
    collapsedPaths: [file.text],
    items,
    listItems: [file, otherFile, otherMatch],
    workspaceUri: 'file:///workspace',
  }
  expect(getMenuEntries(state, { index: 2, menuId: MenuEntryId.Search })).toStrictEqual(expected)
})

test('list view menu uses the file menu for a rendered file row after a collapsed group', () => {
  const otherFile = {
    end: 0,
    lineNumber: 0,
    start: 0,
    text: './src/other.ts',
    type: TextSearchResultType.File,
  }
  const state = {
    ...createDefaultState(),
    collapsedPaths: [file.text],
    items: [file, match, otherFile],
    listItems: [file, otherFile],
    workspaceUri: 'file:///workspace',
  }
  const entries = getMenuEntries(state, { index: 1, menuId: MenuEntryId.Search })
  expect(entries[0]).toStrictEqual({
    command: 'Search.replaceAll',
    flags: MenuItemFlags.None,
    id: 'replaceAll',
    label: 'Replace All',
  })
})

test('tree view menu indexes the flat results directly', () => {
  const state = {
    ...createDefaultState(),
    items: [file, match],
    viewMode: ViewMode.Tree,
    workspaceUri: 'file:///workspace',
  }
  const entries = getMenuEntries(state, { index: 1, menuId: MenuEntryId.Search })
  expect(entries[0]).toStrictEqual({
    command: 'Search.removeCurrent',
    flags: MenuItemFlags.None,
    id: 'dismiss',
    label: 'Dismiss',
  })
})
