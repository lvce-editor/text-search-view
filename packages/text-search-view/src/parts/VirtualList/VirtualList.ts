import type { SearchList } from '../SearchList/SearchList.ts'
export const create = ({
  headerHeight = 0,
  itemHeight,
  minimumSliderSize = 20,
}: {
  readonly itemHeight: number
  readonly headerHeight?: number
  readonly minimumSliderSize?: number
}): Pick<
  SearchList,
  | 'deltaY'
  | 'finalDeltaY'
  | 'focusedIndex'
  | 'headerHeight'
  | 'itemHeight'
  | 'items'
  | 'listItems'
  | 'maxLineY'
  | 'minimumSliderSize'
  | 'minLineY'
  | 'scrollBarActive'
  | 'scrollBarHeight'
  | 'touchDifference'
  | 'touchOffsetY'
  | 'touchTimeStamp'
> => {
  return {
    deltaY: 0,
    finalDeltaY: 0,
    focusedIndex: -1,
    headerHeight,
    itemHeight,
    items: [],
    listItems: [],
    maxLineY: 0,
    minimumSliderSize,
    minLineY: 0,
    scrollBarActive: false,
    scrollBarHeight: 0,
    touchDifference: 0,
    touchOffsetY: 0,
    touchTimeStamp: 0,
  }
}
