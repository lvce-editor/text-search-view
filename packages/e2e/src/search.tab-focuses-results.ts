import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.tab-focuses-results'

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
  const tree = Locator('.Search .Tree')
  const file = Locator('.TreeItem[aria-label="/a.txt"]')
  await Command.execute('Search.focusRegex')

  // act
  await KeyBoard.press('Tab')
  await KeyBoard.press('Tab')

  // assert
  await expect(tree).toBeFocused()

  // act
  await KeyBoard.press('ArrowDown')

  // assert
  await expect(file).toHaveClass('TreeItemActive')
}
