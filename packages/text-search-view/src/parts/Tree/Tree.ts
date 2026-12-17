import type { SearchResult } from '../SearchResult/SearchResult.ts'

export interface Tree {
  // Lookups miss for paths without children.
  readonly [key: string]: readonly SearchResult[] | undefined
}
