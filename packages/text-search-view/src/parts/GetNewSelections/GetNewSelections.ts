import type { SelectionState } from '../SelectionState/SelectionState.ts'

export const getNewSelections = (selections: SelectionState, name: string, newValue: string): SelectionState => {
  // The input name comes from the renderer and may not have a tracked selection.
  const old = selections[name as keyof SelectionState] as SelectionState[keyof SelectionState] | undefined
  if (!old) {
    return selections
  }
  const { end, start } = old
  const newSelection = newValue.length
  if (start === newSelection && end === newSelection) {
    return selections
  }
  return {
    ...selections,
    [name]: {
      end: newSelection,
      start: newSelection,
    },
  }
}
