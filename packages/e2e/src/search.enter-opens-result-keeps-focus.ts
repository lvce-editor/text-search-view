import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.enter-opens-result-keeps-focus'

export const test: Test = async ({ expect, FileSystem, KeyBoard, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.txt`, 'first line\nneedle here')
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('needle')
  const message = Locator('.Search').locator('[role="status"]')
  await expect(message).toHaveText('1 result in 1 file')
  const file = Locator('.TreeItem[aria-label="/test.txt"]')
  const match = Locator('.TreeItem[aria-label="needle here"]')
  await Search.focusIndex(1)
  // @ts-expect-error -- The test runner accepts an event initializer object at runtime.
  await Locator('.Search .Tree').dispatchEvent('focus', {})
  await expect(match).toHaveClass('TreeItemActive')

  // act
  await KeyBoard.press('Enter')

  // assert
  const secondRow = Locator('.EditorRow').nth(1)
  await expect(secondRow).toHaveText('needle here')
  await expect(match).toHaveClass('TreeItemActive')

  // act
  await KeyBoard.press('ArrowUp')

  // assert
  await expect(file).toHaveClass('TreeItemActive')
}
