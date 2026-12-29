import type { SearchResult } from '../SearchResult/SearchResult.ts'
import * as GetItemDepth from '../GetItemDepth/GetItemDepth.ts'

export const getParentIndex = (items: readonly SearchResult[], index: number): number => {
  const depth = GetItemDepth.getItemDepth(items[index])
  for (let i = index - 1; i >= 0; i--) {
    if (GetItemDepth.getItemDepth(items[i]) < depth) {
      return i
    }
  }
  return -1
}
