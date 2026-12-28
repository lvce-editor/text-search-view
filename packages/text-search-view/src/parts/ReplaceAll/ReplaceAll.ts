import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as ApplyBulkReplacement from '../ApplyBulkReplacement/ApplyBulkReplacement.ts'
import * as GetFilteredResults from '../GetFilteredResults/GetFilteredResults.ts'
import { getItemsIndex } from '../GetItemsIndex/GetItemsIndex.ts'
import * as GetListItems from '../GetListItems/GetListItems.ts'
import { getNewMinMax } from '../GetNewMinMax/GetNewMinMax.ts'
import * as GetReplacedMessage from '../GetReplacedMessage/GetReplacedMessage.ts'
import * as GetReplaceElements from '../GetReplaceElements/GetReplaceElements.ts'
import * as GetReplacingMessage from '../GetReplacingMessage/GetReplacingMessage.ts'
import * as GetSearchMessageLayout from '../GetSearchMessageLayout/GetSearchMessageLayout.ts'
import * as GetSearchWorkspaceUri from '../GetSearchWorkspaceUri/GetSearchWorkspaceUri.ts'
import { removeItemFromItems } from '../RemoveItemFromItems/RemoveItemFromItems.ts'
import * as ReplaceAllAndPrompt from '../ReplaceAllAndPrompt/ReplaceAllAndPrompt.ts'
import * as ScrollBarFunctions from '../ScrollBarFunctions/ScrollBarFunctions.ts'
import * as SearchViewStates from '../SearchViewStates/SearchViewStates.ts'
import * as TextSearchResultType from '../TextSearchResultType/TextSearchResultType.ts'
import * as UpdateVisibleFileIcons from '../UpdateVisibleFileIcons/UpdateVisibleFileIcons.ts'
import * as ViewMode from '../ViewMode/ViewMode.ts'

const getActualIndex = (state: SearchState): number => {
  const { collapsedPaths, focusedIndex, items, listFocusedIndex, listItems, viewMode } = state
  const listIndex = focusedIndex === -1 ? listFocusedIndex : focusedIndex
  return getItemsIndex(items, listItems, viewMode, listIndex, collapsedPaths)
}

const getFileIndex = (state: SearchState, actualIndex: number): number => {
  const { items } = state
  if (actualIndex < 0 || actualIndex >= items.length) {
    return -1
  }
  if (items[actualIndex].type === TextSearchResultType.File) {
    return actualIndex
  }
  return -1
}

const getFileItems = (state: SearchState, fileIndex: number): readonly SearchResult[] => {
  const { items } = state
  const fileItems = [items[fileIndex]]
  for (let i = fileIndex + 1; i < items.length; i++) {
    const item = items[i]
    if (item.type === TextSearchResultType.File) {
      break
    }
    fileItems.push(item)
  }
  return fileItems
}

const replaceAllInFocusedFile = async (state: SearchState, fileIndex: number): Promise<SearchState> => {
  const {
    collapsedPaths,
    deltaY,
    fileCount,
    height,
    itemHeight,
    items,
    listFocusedIndex,
    matchCount: totalMatchCount,
    maxLineY,
    minimumSliderSize,
    minLineY,
    replacement,
    showOpenInEditorLink,
    viewMode,
    workspaceUri,
  } = state
  const fileItems = getFileItems(state, fileIndex)
  const matchCount = Math.max(fileItems.length - 1, 0)
  if (matchCount === 0) {
    return state
  }
  const bulkEdits = GetReplaceElements.getReplaceElements(fileItems, workspaceUri, replacement, GetSearchWorkspaceUri.getSearchWorkspaceUri(state))
  await ApplyBulkReplacement.applyBulkReplacement(bulkEdits)
  await RendererWorker.handleWorkspaceRefresh()

  const { newFileCount, newFocusedIndex, newItems, newMatchCount } = removeItemFromItems(items, fileIndex, totalMatchCount, fileCount)
  const message = GetReplacedMessage.getReplacedMessage(1, matchCount, replacement)
  const { headerHeight, messageHeight } = await GetSearchMessageLayout.getSearchMessageLayout(
    state,
    message,
    showOpenInEditorLink && newMatchCount > 0,
  )
  const newListItems = GetFilteredResults.getFilteredResults(GetListItems.getListItems(newItems, viewMode), collapsedPaths)
  const total = newListItems.length
  const { newDeltaY, newMaxLineY, newMinLineY } = getNewMinMax(total, minLineY, maxLineY, deltaY, itemHeight)
  const contentHeight = total * itemHeight
  const listHeight = height - headerHeight
  const scrollBarHeight = ScrollBarFunctions.getScrollBarSize(listHeight, contentHeight, minimumSliderSize)
  const finalDeltaY = Math.max(contentHeight - listHeight, 0)
  const updatedState = {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- items and layout are derived from this snapshot; the caller writes the result for its own generation
    ...state,
    deltaY: newDeltaY,
    fileCount: newFileCount,
    finalDeltaY,
    headerHeight,
    items: newItems,
    listFocusedIndex: viewMode === ViewMode.Tree ? Math.min(listFocusedIndex, total - 1) : newFocusedIndex,
    listItems: newListItems,
    matchCount: newMatchCount,
    maxLineY: newMaxLineY,
    message,
    messageHeight,
    minLineY: newMinLineY,
    scrollBarHeight,
    searchId: '',
  }
  return UpdateVisibleFileIcons.updateVisibleFileIcons(updatedState)
}

const confirmReplaceAll = async (state: SearchState, fileIndex: number): Promise<boolean> => {
  const { items, matchCount: totalMatchCount, replacement, workspaceUri } = state
  const targetItems = fileIndex === -1 ? items : getFileItems(state, fileIndex)
  const fileCount = fileIndex === -1 ? targetItems.filter((item) => item.type === TextSearchResultType.File).length : 1
  const matchCount = fileIndex === -1 ? totalMatchCount : Math.max(targetItems.length - 1, 0)
  if (matchCount === 0) {
    return true
  }
  return ReplaceAllAndPrompt.replaceAllAndPrompt(workspaceUri, targetItems, replacement, matchCount, fileCount)
}

const replaceAllConfirmed = async (state: SearchState, fileIndex: number): Promise<SearchState> => {
  if (fileIndex !== -1) {
    return replaceAllInFocusedFile(state, fileIndex)
  }
  const { items, matchCount, replacement, workspaceUri } = state
  const bulkEdits = GetReplaceElements.getReplaceElements(items, workspaceUri, replacement, GetSearchWorkspaceUri.getSearchWorkspaceUri(state))
  if (bulkEdits.length > 0) {
    // TODO this function should return an error message if an error occurred during bulk edit
    await ApplyBulkReplacement.applyBulkReplacement(bulkEdits)
    await RendererWorker.handleWorkspaceRefresh()
  }
  const fileCount = bulkEdits.length
  const message = GetReplacedMessage.getReplacedMessage(fileCount, matchCount, replacement)
  const { headerHeight, messageHeight } = await GetSearchMessageLayout.getSearchMessageLayout(state, message)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- result belongs to the replacement generation registered by replaceAllWithProgress
    ...state,
    headerHeight,
    items: [],
    listItems: [],
    maxLineY: 0,
    message,
    messageHeight,
    minLineY: 0,
    searchId: '',
  }
}

export const replaceAll = async (state: SearchState): Promise<SearchState> => {
  const actualIndex = getActualIndex(state)
  const fileIndex = getFileIndex(state, actualIndex)
  const shouldReplace = await confirmReplaceAll(state, fileIndex)
  if (!shouldReplace) {
    return state
  }
  return replaceAllConfirmed(state, fileIndex)
}

export const replaceAllWithProgress = async (context: AsyncCommandContext<SearchState>): Promise<void> => {
  const state = context.getState()
  const { fileCount: totalFileCount, matchCount: totalMatchCount, searchId: activeSearchId, uid } = state
  const actualIndex = getActualIndex(state)
  const fileIndex = getFileIndex(state, actualIndex)
  const fileCount = fileIndex === -1 ? totalFileCount : 1
  const matchCount = fileIndex === -1 ? totalMatchCount : Math.max(getFileItems(state, fileIndex).length - 1, 0)
  const shouldReplace = await confirmReplaceAll(state, fileIndex)
  if (!shouldReplace || context.getState().searchId !== activeSearchId) {
    return
  }
  const replacementSearchId = crypto.randomUUID()
  let progressUpdate: Partial<SearchState> = {}
  if (matchCount > 0) {
    const message = GetReplacingMessage.getReplacingMessage(fileCount, matchCount)
    const messageLayout = await GetSearchMessageLayout.getSearchMessageLayout(state, message)
    progressUpdate = { ...messageLayout, message }
  }
  await context.updateState((latestState) => ({ ...latestState, ...progressUpdate, searchId: replacementSearchId }))
  if (matchCount > 0) {
    await RendererWorker.invoke('Viewlet.requestRender', uid)
  }
  const currentBeforeReplacement = SearchViewStates.getIfExists(uid)
  let replacementState = context.getState()
  if (currentBeforeReplacement && currentBeforeReplacement.newState.searchId !== replacementSearchId) {
    if (currentBeforeReplacement.newState.searchId !== activeSearchId) {
      return
    }
    replacementState = {
      ...currentBeforeReplacement.newState,
      ...progressUpdate,
      searchId: replacementSearchId,
    }
  }
  const generationState = { ...replacementState }
  SearchViewStates.set(uid, generationState, generationState)
  const updatedState = await replaceAllConfirmed(generationState, fileIndex)
  const completedGenerationState = { ...updatedState }
  SearchViewStates.set(uid, completedGenerationState, completedGenerationState)
  SearchViewStates.set(uid, generationState, updatedState)
}
