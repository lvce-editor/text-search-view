import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.space-opens-result'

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
  await Search.focusIndex(0)
  await expect(file).toHaveClass('TreeItemActive')

  // act
  await KeyBoard.press('Space')

  // assert
  await expect(file).toHaveAttribute('aria-expanded', 'false')
  await expect(firstMatch).toBeHidden()

  // act
  await KeyBoard.press('Space')

  // assert
  await expect(file).toHaveAttribute('aria-expanded', 'true')
  await expect(firstMatch).toBeVisible()

  // act
  await Search.focusIndex(2)
  await KeyBoard.press('Space')

  // assert
  const secondRow = Locator('.EditorRow').nth(1)
  await expect(secondRow).toHaveText('needle two')
  await expect(secondMatch).toHaveClass('TreeItemActive')
}
