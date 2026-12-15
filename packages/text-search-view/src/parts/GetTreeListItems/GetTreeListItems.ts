import type { SearchResult } from '../SearchResult/SearchResult.ts'
import * as CreateListItem from '../CreateListItem/CreateListItem.ts'
import * as Path from '../Path/Path.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'

interface FileEntry {
  readonly children: SearchResult[]
  readonly file: SearchResult
  readonly kind: 'file'
  readonly path: string
}

interface DirectoryEntry {
  readonly directories: Map<string, DirectoryEntry>
  readonly entries: Entry[]
  readonly kind: 'directory'
  readonly path: string
}

interface ResultEntry {
  readonly kind: 'result'
  readonly result: SearchResult
}

type Entry = DirectoryEntry | FileEntry | ResultEntry

const createDirectory = (path: string): DirectoryEntry => {
  return {
    directories: new Map(),
    entries: [],
    kind: 'directory',
    path,
  }
}

// eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types
const getDirectory = (root: DirectoryEntry, parts: readonly string[]): DirectoryEntry => {
  let current = root
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i]
    let child = current.directories.get(part)
    if (!child) {
      child = createDirectory(current.path ? `${current.path}/${part}` : part)
      current.directories.set(part, child)
      current.entries.push(child)
    }
    current = child
  }
  return current
}

// eslint-disable-next-line @typescript-eslint/prefer-readonly-parameter-types
const addEntries = (listItems: SearchResult[], entries: readonly Entry[], depth: number): void => {
  for (const entry of entries) {
    switch (entry.kind) {
      case 'directory':
        listItems.push(
          CreateListItem.createListItem(
            { end: 0, lineNumber: 0, start: 0, text: entry.path, type: TextSearchResultType.File },
            { depth, isDirectory: true },
          ),
        )
        addEntries(listItems, entry.entries, depth + 1)
        break
      case 'file':
        listItems.push(CreateListItem.createListItem(entry.file, { depth, text: entry.path }))
        for (const child of entry.children) {
          listItems.push(CreateListItem.createListItem(child, { depth: depth + 1 }))
        }
        break
      default:
        listItems.push(CreateListItem.createListItem(entry.result, { depth }))
        break
    }
  }
}

// Groups flat search results into a folder hierarchy. Files that share a
// folder are grouped together even when the search returned them
// non-contiguously. Entries keep the order in which they were first found.
export const getTreeListItems = (results: readonly SearchResult[]): readonly SearchResult[] => {
  const root = createDirectory('')
  let currentFile: FileEntry | undefined
  for (const result of results) {
    if (result.type !== TextSearchResultType.File) {
      if (currentFile) {
        currentFile.children.push(result)
      } else {
        root.entries.push({ kind: 'result', result })
      }
      continue
    }
    const path = Path.normalizeRelativePath(result.text)
    const parts = path.split('/')
    const directory = getDirectory(root, parts)
    currentFile = { children: [], file: result, kind: 'file', path }
    directory.entries.push(currentFile)
  }
  const listItems: SearchResult[] = []
  addEntries(listItems, root.entries, 0)
  return listItems
}
