import { getMaxResults } from '../GetMaxResults/GetMaxResults.ts'
import { getRefineResultsWhileTyping } from '../GetRefineResultsWhileTyping/GetRefineResultsWhileTyping.ts'
import { getSearchExcludes } from '../GetSearchExcludes/GetSearchExcludes.ts'
import { getShowOpenInEditorLink } from '../GetShowOpenInEditorLink/GetShowOpenInEditorLink.ts'
import { getUsePullBasedSearch } from '../GetUsePullBasedSearch/GetUsePullBasedSearch.ts'

interface Preferences {
  readonly defaultExcludes: readonly string[]
  readonly maxResults: number
  readonly refineResultsWhileTyping: boolean
  readonly showOpenInEditorLink: boolean
  readonly usePullBasedSearch: boolean
}

export const loadPreferences = async (currentDefaultExcludes: readonly string[]): Promise<Preferences> => {
  const [defaultExcludes, maxResults, showOpenInEditorLink, usePullBasedSearch, refineResultsWhileTyping] = await Promise.all([
    getSearchExcludes(currentDefaultExcludes),
    getMaxResults(),
    getShowOpenInEditorLink(),
    getUsePullBasedSearch(),
    getRefineResultsWhileTyping(),
  ])
  return {
    defaultExcludes,
    maxResults,
    refineResultsWhileTyping,
    showOpenInEditorLink,
    usePullBasedSearch,
  }
}
