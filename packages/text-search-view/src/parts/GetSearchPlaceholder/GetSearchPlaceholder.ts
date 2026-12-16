import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import * as SearchStrings from '../SearchStrings/SearchStrings.ts'

export const getSearchPlaceholder = (focus: number, hasHistory: boolean): string => {
  if (hasHistory && focus === WhenExpression.FocusSearchInput) {
    return SearchStrings.searchForHistory()
  }
  return SearchStrings.search()
}
