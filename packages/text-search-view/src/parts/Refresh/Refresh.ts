import type { SearchState } from '../SearchState/SearchState.ts'
import { getRefineResultsWhileTyping } from '../GetRefineResultsWhileTyping/GetRefineResultsWhileTyping.ts'
import * as GetSearchExcludes from '../GetSearchExcludes/GetSearchExcludes.ts'
import * as ViewletSearchHandleUpdate from '../HandleUpdate/HandleUpdate.ts'

export const refresh = async (state: SearchState): Promise<SearchState> => {
  const { defaultExcludes: currentDefaultExcludes } = state
  const [defaultExcludes, refineResultsWhileTyping] = await Promise.all([
    GetSearchExcludes.getSearchExcludes(currentDefaultExcludes),
    getRefineResultsWhileTyping(),
  ])
  return ViewletSearchHandleUpdate.handleUpdate(state, { defaultExcludes, refineResultsWhileTyping })
}
