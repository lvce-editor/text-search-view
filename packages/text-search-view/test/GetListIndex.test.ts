import { expect, test } from '@jest/globals'
import { getListIndex } from '../src/parts/GetListIndex/GetListIndex.ts'

test.each([
  { deltaY: 0, eventX: 100, eventY: 150, expected: 2, name: 'first item' },
  { deltaY: 30, eventX: 100, eventY: 150, expected: 4, name: 'scroll offset' },
  { deltaY: 0, eventX: 100, eventY: 50, expected: -1, name: 'outside the list' },
  { deltaY: 0, eventX: 999, eventY: 150, expected: 2, name: 'different horizontal coordinate' },
] as const)('getListIndex - $name', ({ deltaY, eventX, eventY, expected }) => {
  const result = getListIndex(eventX, eventY, 50, 100, deltaY, 20, 0, 100)
  expect(result).toBe(expected)
})
