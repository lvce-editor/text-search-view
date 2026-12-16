import { WhenExpression } from '@lvce-editor/virtual-dom-worker'
import * as SearchStrings from '../SearchStrings/SearchStrings.ts'

export const getReplacePlaceholder = (focus: number, hasHistory: boolean): string => {
  if (hasHistory && focus === WhenExpression.FocusSearchReplaceInput) {
    return SearchStrings.replaceForHistory()
  }
  return SearchStrings.replace()
}
