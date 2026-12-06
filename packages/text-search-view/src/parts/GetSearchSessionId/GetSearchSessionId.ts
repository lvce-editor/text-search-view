// Each view uses its own search session in the text search worker, which allows
// the worker to refine the previous results of this view while typing.
export const getSearchSessionId = (uid: number): string => {
  return `text-search-view-${uid}`
}
