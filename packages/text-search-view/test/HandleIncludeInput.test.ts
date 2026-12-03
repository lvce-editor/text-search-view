import { expect, test } from '@jest/globals'
import * as CreateDefaultState from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as HandleIncludeInput from '../src/parts/HandleIncludeInput/HandleIncludeInput.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'

test.skip('handleIncludeInput', async () => {
  const initialState = {
    ...CreateDefaultState.createDefaultState(),
    includeValue: '',
  }
  const newState = await HandleIncludeInput.handleIncludeInput(initialState, '*.ts', InputSource.User)
  expect(newState.includeValue).toBe('*.ts')
  expect(newState.inputSource).toBe(InputSource.User)
})
