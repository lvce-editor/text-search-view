import { expect, test } from '@jest/globals'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { setLimit } from '../src/parts/SetLimit/SetLimit.ts'

test.each([
  { limit: 20_000, next: 10_000 },
  { limit: 10_000, next: 50_000 },
  { limit: 20_000, next: 0 },
  { limit: 20_000, next: 100_000 },
] as const)('setLimit updates $limit to $next with an empty query', async ({ limit, next }) => {
  const state: SearchState = { ...CreateDefaultState.createDefaultState(), limit, value: '' }
  const result = await setLimit(state, next)
  expect(result.limit).toBe(next)
  expect(result).not.toBe(state)
})
