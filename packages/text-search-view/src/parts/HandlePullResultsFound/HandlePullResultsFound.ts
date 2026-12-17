import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { SearchResult } from '../SearchResult/SearchResult.ts'
import type { SearchState } from '../SearchState/SearchState.ts'
import * as CreateListItems from '../CreateListItems/CreateListItems.ts'
import * as GetFileIcons from '../GetFileIcons/GetFileIcons.ts'
import * as GetListItems from '../GetListItems/GetListItems.ts'
import * as GetNumberOfVisibleItems from '../GetNumberOfVisibleItems/GetNumberOfVisibleItems.ts'
import * as GetSearchMessageLayout from '../GetSearchMessageLayout/GetSearchMessageLayout.ts'
import * as GetTextSearchResultCounts from '../GetTextSearchResultCounts/GetTextSearchResultCounts.ts'
import * as ScrollBarFunctions from '../ScrollBarFunctions/ScrollBarFunctions.ts'
import * as SearchStatusMessage from '../SearchStatusMessage/SearchStatusMessage.ts'
import * as SearchViewStates from '../SearchViewStates/SearchViewStates.ts'

export const handlePullResultsFound = async (
  state: SearchState,
  resultSearchId: string,
  newResults: readonly SearchResult[],
): Promise<SearchState> => {
  const { uid } = state
  const current = SearchViewStates.getIfExists(uid)
  if (!current || current.newState.searchId !== resultSearchId) {
    return state
  }
  const { fileIconCache, height, itemHeight, items, minimumSliderSize, viewMode } = current.newState
  const allResults = [...items, ...CreateListItems.createListItems(newResults)]
  const listItems = GetListItems.getListItems(allResults, viewMode)
  const { fileCount, resultCount } = GetTextSearchResultCounts.getTextSearchResultCounts(allResults)
  const message = SearchStatusMessage.getStatusMessage(resultCount, fileCount)
  const { headerHeight, messageHeight } = await GetSearchMessageLayout.getSearchMessageLayout(
    current.newState,
    message,
    current.newState.showOpenInEditorLink && resultCount > 0,
  )
  const total = listItems.length
  const contentHeight = total * itemHeight
  const listHeight = height - headerHeight
  const scrollBarHeight = ScrollBarFunctions.getScrollBarSize(listHeight, contentHeight, minimumSliderSize)
  const numberOfVisible = GetNumberOfVisibleItems.getNumberOfVisibleItems(listHeight, itemHeight)
  const maxLineY = Math.min(numberOfVisible, total)
  const finalDeltaY = Math.max(contentHeight - listHeight, 0)
  const visible = listItems.slice(0, maxLineY)
  const { icons, newFileIconCache } = await GetFileIcons.getFileIcons(visible, fileIconCache)

  const latest = SearchViewStates.getIfExists(uid)
  if (!latest || latest.newState.searchId !== resultSearchId) {
    return state
  }

  const updatedState = {
    ...latest.newState,
    fileCount,
    fileIconCache: newFileIconCache,
    finalDeltaY,
    headerHeight,
    icons,
    items: allResults,
    listItems,
    loaded: true,
    matchCount: resultCount,
    maxLineY,
    message,
    messageHeight,
    minLineY: 0,
    scrollBarHeight,
  }
  SearchViewStates.set(uid, latest.oldState, updatedState)
  await RendererWorker.invoke('Viewlet.requestRender', uid)
  return state
}
