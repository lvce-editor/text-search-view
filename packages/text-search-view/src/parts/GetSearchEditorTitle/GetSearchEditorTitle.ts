import type { SearchState } from '../SearchState/SearchState.ts'
import * as SearchStrings from '../SearchStrings/SearchStrings.ts'

// Tab title of a search editor, following its query like VS Code: `Search: <term>`,
// or plain `Search` when the query is empty. Side bar search views have no title
// of their own, so they return undefined and keep their existing title.
export const getSearchEditorTitle = (state: Pick<SearchState, 'isSearchEditor' | 'value'>): string | undefined => {
  const { isSearchEditor, value } = state
  if (!isSearchEditor) {
    return undefined
  }
  const term = value.trim()
  if (term === '') {
    return SearchStrings.search()
  }
  return SearchStrings.searchWithTerm(term)
}
