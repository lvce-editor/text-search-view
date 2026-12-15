import { RendererWorker, TextSearchWorker } from '@lvce-editor/rpc-registry'
import type { TextSearchCompletionResult } from '../TextSearchCompletionResult/TextSearchCompletionResult.ts'
import type { TextSearchOptions } from '../TextSearchOptions/TextSearchOptions.ts'
import * as GetChangedFileUris from '../GetChangedFileUris/GetChangedFileUris.ts'
import * as SearchFlags from '../SearchFlags/SearchFlags.ts'

const needsOpenEditorUris = (root: string, options: TextSearchOptions): boolean => {
  return !options.openEditorUris && (SearchFlags.hasOpenEditors(options.flags) || !root)
}

const getOpenEditorUris = async (root: string, options: TextSearchOptions): Promise<readonly string[] | undefined> => {
  if (needsOpenEditorUris(root, options)) {
    return RendererWorker.invoke('GetActiveEditor.getOpenEditorUris')
  }
  return options.openEditorUris
}

const getSearchUris = async (root: string, options: TextSearchOptions): Promise<readonly string[]> => {
  const openEditorUris = await getOpenEditorUris(root, options)
  if (!SearchFlags.hasChangedFiles(options.flags)) {
    return openEditorUris || []
  }
  const changedFileUris = await GetChangedFileUris.getChangedFileUris(root)
  if (!openEditorUris) {
    return changedFileUris
  }
  const changedFileUriSet = new Set(changedFileUris)
  return openEditorUris.filter((uri) => changedFileUriSet.has(uri))
}

const textSearchInUris = async (
  root: string,
  query: string,
  options: TextSearchOptions,
  assetDir: string,
  platform?: number,
  searchId?: string,
  uid?: number,
): Promise<TextSearchCompletionResult> => {
  const openEditorUris = await getSearchUris(root, options)
  return TextSearchWorker.search(root, query, { ...options, openEditorUris }, assetDir, platform, searchId, uid)
}

export const textSearch = (
  root: string,
  query: string,
  options: TextSearchOptions,
  assetDir: string,
  platform?: number,
  searchId?: string,
  uid?: number,
): Promise<TextSearchCompletionResult> => {
  if (SearchFlags.hasChangedFiles(options.flags) || needsOpenEditorUris(root, options)) {
    return textSearchInUris(root, query, options, assetDir, platform, searchId, uid)
  }
  return TextSearchWorker.search(root, query, options, assetDir, platform, searchId, uid)
}
