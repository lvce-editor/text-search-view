import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.regex-invalid-long'

// Requires the search view and filesystem integration to apply replacements to workspace files.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.css`, `Abc`)
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('(' + 'a'.repeat(100))
  await Search.setReplaceValue('')
  const viewletSearch = Locator('.Search')
  const message = viewletSearch.locator('[role="status"]')
  await expect(message).toHaveText('No results found')

  // act
  await Search.toggleUseRegularExpression()

  // assert
  const inputMessage = Locator('.SearchInputError')
  await expect(inputMessage).toBeVisible()
}
