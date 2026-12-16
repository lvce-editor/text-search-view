import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.select-result-focuses-editor'

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.txt`, 'first line\nneedle here')
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('needle')
  const message = Locator('.Search').locator('[role="status"]')
  await expect(message).toHaveText('1 result in 1 file')

  // act
  await Search.selectIndex(1)

  // assert
  const secondRow = Locator('.EditorRow').nth(1)
  await expect(secondRow).toHaveText('needle here')
  const editorInput = Locator('.EditorInput textarea')
  await expect(editorInput).toBeFocused()
}
