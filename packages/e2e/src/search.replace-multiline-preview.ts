import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.replace-multiline-preview'
// Requires the search view and filesystem integration to apply replacements to workspace files.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.css`, `abc`)
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('b')
  await Search.toggleReplace()
  await Search.setReplaceValue(`x
y`)

  // assert
  const viewletSearch = Locator('.Search')
  const message = viewletSearch.locator('[role="status"]')
  await expect(message).toHaveText('1 result in 1 file')
  const replaceInput = viewletSearch.locator('[name="ReplaceValue"]')
  await expect(replaceInput).toHaveValue('x\ny')
}
