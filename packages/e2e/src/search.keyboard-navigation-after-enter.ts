import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.keyboard-navigation-after-enter'

export const test: Test = async ({ Command, expect, FileSystem, KeyBoard, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: 'needle one\nneedle two', uri: `${tmpDir}/a.txt` },
    { content: 'needle three', uri: `${tmpDir}/b.txt` },
  ])
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('needle')
  const message = Locator('.Search').locator('[role="status"]')
  await expect(message).toHaveText('3 results in 2 files')
  const file = Locator('.TreeItem[aria-label="/a.txt"]')
  const firstMatch = Locator('.TreeItem[aria-label="needle one"]')
  const secondMatch = Locator('.TreeItem[aria-label="needle two"]')
  await Command.execute('Search.handleListFocus')
  await Search.focusIndex(1)
  await expect(firstMatch).toHaveClass('TreeItemActive')
  await Command.execute('Search.selectCurrent')
  const firstRow = Locator('.EditorRow').nth(0)
  await expect(firstRow).toHaveText('needle one')

  // act
  await KeyBoard.press('ArrowDown')

  // assert
  await expect(secondMatch).toHaveClass('TreeItemActive')

  // act
  await KeyBoard.press('Home')

  // assert
  await expect(file).toHaveClass('TreeItemActive')
}
