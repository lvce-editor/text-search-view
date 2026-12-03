import { expect, test } from '@jest/globals'
import * as GetNewText from '../src/parts/GetNewText/GetNewText.ts'

test.each([
  { currentText: 'hello world', end: 5, expected: 'hi world', insertedText: 'hi', name: 'replaces text at the start', start: 0 },
  { currentText: 'hello world', end: 11, expected: 'hello universe', insertedText: 'universe', name: 'replaces text at the end', start: 6 },
  { currentText: 'hello world', end: 11, expected: 'new text', insertedText: 'new text', name: 'replaces the full selection', start: 0 },
  {
    currentText: 'hello world',
    end: 5,
    expected: 'hello beautiful world',
    insertedText: ' beautiful',
    name: 'inserts at a collapsed selection',
    start: 5,
  },
  { currentText: '', end: 0, expected: 'new text', insertedText: 'new text', name: 'inserts into an empty string', start: 0 },
  { currentText: 'hello world', end: 11, expected: 'hello ', insertedText: '', name: 'deletes the trailing selection', start: 6 },
  { currentText: 'hello world', end: 6, expected: 'world', insertedText: '', name: 'deletes the leading selection', start: 0 },
] as const)('getNewText $name', ({ currentText, end, expected, insertedText, start }) => {
  const result = GetNewText.getNewText(currentText, start, end, insertedText)
  expect(result).toBe(expected)
})
