import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as GetFilteredResults from '../GetFilteredResults/GetFilteredResults.ts'
import { getItemsIndex, getListIndexFromItemsIndex } from '../GetItemsIndex/GetItemsIndex.ts'
import * as GetListItems from '../GetListItems/GetListItems.ts'
import { getNewMinMax } from '../GetNewMinMax/GetNewMinMax.ts'
import * as GetSearchMessageLayout from '../GetSearchMessageLayout/GetSearchMessageLayout.ts'
import { removeDirectoryFromItems } from '../RemoveDirectoryFromItems/RemoveDirectoryFromItems.ts'
import { removeItemFromItems } from '../RemoveItemFromItems/RemoveItemFromItems.ts'
import * as ScrollBarFunctions from '../ScrollBarFunctions/ScrollBarFunctions.ts'
import * as ViewletSearchStatusMessage from '../SearchStatusMessage/SearchStatusMessage.ts'
import * as UpdateVisibleFileIcons from '../UpdateVisibleFileIcons/UpdateVisibleFileIcons.ts'
import * as ViewMode from '../ViewMode/ViewMode.ts'

interface RemoveResult {
  readonly newFileCount: number
  readonly newFocusedIndex: number
  readonly newItems: readonly SearchResult[]
  readonly newMatchCount: number
}

const remove = (state: SearchState, index: number): RemoveResult | undefined => {
  const { collapsedPaths, fileCount, items, listItems, matchCount, viewMode } = state
  if (viewMode === ViewMode.Tree && listItems[index]?.isDirectory) {
    const { newFileCount, newItems, newMatchCount } = removeDirectoryFromItems(items, listItems[index].text)
    return { newFileCount, newFocusedIndex: index, newItems, newMatchCount }
  }
  const itemsIndex = getItemsIndex(items, listItems, viewMode, index, collapsedPaths)
  if (itemsIndex === -1) {
    return undefined
  }
  const result = removeItemFromItems(items, itemsIndex, matchCount, fileCount)
  if (viewMode === ViewMode.Tree) {
    return { ...result, newFocusedIndex: index }
  }
  return result
}

export const removeIndex = async (state: SearchState, index: number): Promise<SearchState> => {
  const { collapsedPaths, deltaY, height, itemHeight, maxLineY, minimumSliderSize, minLineY, showOpenInEditorLink, viewMode } = state
  if (index === -1) {
    return state
  }
  const removed = remove(state, index)
  if (!removed) {
    return state
  }
  const { newFileCount, newItems, newMatchCount } = removed
  const newListItems = GetFilteredResults.getFilteredResults(GetListItems.getListItems(newItems, viewMode), collapsedPaths)
  const newFocusedIndex =
    viewMode === ViewMode.Tree
      ? Math.min(removed.newFocusedIndex, newListItems.length - 1)
      : getListIndexFromItemsIndex(newItems, removed.newFocusedIndex, collapsedPaths)
  const message = ViewletSearchStatusMessage.getStatusMessage(newMatchCount, newFileCount)
  const { headerHeight, messageHeight } = await GetSearchMessageLayout.getSearchMessageLayout(
    state,
    message,
    showOpenInEditorLink && newMatchCount > 0,
  )
  const total = newListItems.length
  const { newDeltaY, newMaxLineY, newMinLineY } = getNewMinMax(total, minLineY, maxLineY, deltaY, itemHeight)
  const contentHeight = total * itemHeight
  const listHeight = height - headerHeight
  const scrollBarHeight = ScrollBarFunctions.getScrollBarSize(listHeight, contentHeight, minimumSliderSize)
  const finalDeltaY = Math.max(contentHeight - listHeight, 0)
  const updatedState = {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- items and layout are derived from this snapshot; wrapCommand drops results from older generations
    ...state,
    deltaY: newDeltaY,
    fileCount: newFileCount,
    finalDeltaY,
    focusedIndex: newFocusedIndex,
    headerHeight,
    items: newItems,
    listFocusedIndex: newFocusedIndex,
    listItems: newListItems,
    matchCount: newMatchCount,
    maxLineY: newMaxLineY,
    message,
    messageHeight,
    minLineY: newMinLineY,
    scrollBarHeight,
  }
  return UpdateVisibleFileIcons.updateVisibleFileIcons(updatedState)
}
