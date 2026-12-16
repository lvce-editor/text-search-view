import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.enter-opens-result-keeps-focus'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.txt`, 'first line\nneedle here')
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('needle')
  const message = Locator('.Search').locator('[role="status"]')
  await expect(message).toHaveText('1 result in 1 file')
  const match = Locator('.TreeItem[aria-label="needle here"]')
  await Search.focusIndex(1)
  await expect(match).toHaveClass('TreeItemActive')

  // act
  await Command.execute('Search.selectCurrent')

  // assert
  const secondRow = Locator('.EditorRow').nth(1)
  await expect(secondRow).toHaveText('needle here')
  // focus must not move into the editor (opening via click focuses `.EditorInput textarea`)
  const app = Locator('.App')
  await expect(app).toBeFocused()
  await expect(match).toHaveClass('TreeItemActive')
}
