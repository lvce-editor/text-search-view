import { expect, test } from '@jest/globals'
import type { SearchState } from '../src/parts/SearchState/SearchState.ts'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as SearchFlags from '../src/parts/SearchFlags/SearchFlags.ts'
import * as ToggleChangedFiles from '../src/parts/ToggleChangedFiles/ToggleChangedFiles.ts'

test('toggleChangedFiles', async () => {
  const initialState: SearchState = {
    ...CreateDefaultState.createDefaultState(),
    flags: 0,
  }
  const newState = await ToggleChangedFiles.toggleChangedFiles(initialState)
  expect(SearchFlags.hasChangedFiles(newState.flags)).toBe(true)
})
