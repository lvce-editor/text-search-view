import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.result-context-menu-match-dismiss'
// Requires the search view, workspace filesystem, and text search worker in the integrated editor.
export const skip = 1

export const test: Test = async ({ ContextMenu, expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.css`, `abc\nabx`)
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('ab')

  // act
  await Search.handleContextMenu(2, 300, 124)
  const menu = Locator('.Menu')
  const menuItems = menu.locator('.MenuItem')
  const dismiss = menuItems.nth(0)
  await expect(dismiss).toHaveText('Dismiss')
  await ContextMenu.selectItem('Dismiss')

  // assert
  const viewletSearch = Locator('.Search')
  const message = viewletSearch.locator('[role="status"]')
  const firstMatch = Locator('.TreeItem[aria-label="abc"]')
  const secondMatch = Locator('.TreeItem[aria-label="abx"]')
  await expect(message).toHaveText('1 result in 1 file')
  await expect(firstMatch).toBeHidden()
  await expect(secondMatch).toBeVisible()
}
