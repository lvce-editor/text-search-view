import type { SearchState } from '../SearchState/SearchState.ts'
import * as Clamp from '../Clamp/Clamp.ts'
import * as GetFileIcons from '../GetFileIcons/GetFileIcons.ts'
import * as GetNumberOfVisibleItems from '../GetNumberOfVisibleItems/GetNumberOfVisibleItems.ts'
import * as GetSearchMessageHeight from '../GetSearchMessageHeight/GetSearchMessageHeight.ts'
import * as ScrollBarFunctions from '../ScrollBarFunctions/ScrollBarFunctions.ts'

export const handleResize = async (state: SearchState, x: number, y: number, width: number, height: number): Promise<SearchState> => {
  const {
    deltaY,
    fileIconCache,
    flags,
    headerHeight: oldHeaderHeight,
    itemHeight,
    listItems,
    matchCount,
    message,
    messageHeight: oldMessageHeight,
    minimumSliderSize,
    searchMessageCollapsedHorizontalSpace,
    searchMessageExpandedHorizontalSpace,
    searchMessageFontFamily,
    searchMessageFontSize,
    searchMessageLineHeight,
    showOpenInEditorLink,
  } = state
  const messageHeight = await GetSearchMessageHeight.getSearchMessageHeight(
    message,
    width,
    flags,
    searchMessageFontFamily,
    searchMessageFontSize,
    searchMessageLineHeight,
    searchMessageCollapsedHorizontalSpace,
    searchMessageExpandedHorizontalSpace,
    showOpenInEditorLink && matchCount > 0,
  )
  const headerHeight = oldHeaderHeight + messageHeight - oldMessageHeight
  const total = listItems.length
  const contentHeight = total * itemHeight
  const listHeight = height - headerHeight
  const scrollBarHeight = ScrollBarFunctions.getScrollBarSize(listHeight, contentHeight, minimumSliderSize)
  const finalDeltaY = Math.max(contentHeight - listHeight, 0)
  const newDeltaY = Clamp.clamp(deltaY, 0, finalDeltaY)
  const minLineY = Math.floor(newDeltaY / itemHeight)
  const numberOfVisible = GetNumberOfVisibleItems.getNumberOfVisibleItems(listHeight, itemHeight)
  const maxLineY = Math.min(minLineY + numberOfVisible, total)
  const visibleItems = listItems.slice(minLineY, maxLineY)
  const { icons, newFileIconCache } = await GetFileIcons.getFileIcons(visibleItems, fileIconCache)
  const scrollBarY = finalDeltaY === 0 ? 0 : ScrollBarFunctions.getScrollBarY(newDeltaY, finalDeltaY, listHeight, scrollBarHeight)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- layout is derived from this snapshot; handleResize runs via wrapSerialCommand
    ...state,
    deltaY: newDeltaY,
    fileIconCache: newFileIconCache,
    finalDeltaY,
    headerHeight,
    height,
    icons,
    maxLineY,
    messageHeight,
    minLineY,
    scrollBarHeight,
    scrollBarY,
    width,
    x,
    y,
  }
}
