import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.result-context-menu-file-dismiss'
// Requires the search view, workspace filesystem, and text search worker in the integrated editor.
export const skip = 1

export const test: Test = async ({ ContextMenu, expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: `abc`, uri: `${tmpDir}/a.css` },
    { content: `abc`, uri: `${tmpDir}/b.css` },
  ])
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('ab')

  // act
  await Search.handleContextMenu(2, 300, 100)
  const menu = Locator('.Menu')
  const menuItems = menu.locator('.MenuItem')
  const dismiss = menuItems.nth(1)
  await expect(dismiss).toHaveText('Dismiss')
  await ContextMenu.selectItem('Dismiss')

  // assert
  const viewletSearch = Locator('.Search')
  const message = viewletSearch.locator('[role="status"]')
  const firstFile = Locator('.TreeItem[aria-label="/a.css"]')
  const secondFile = Locator('.TreeItem[aria-label="/b.css"]')
  await expect(message).toHaveText('1 result in 1 file')
  await expect(firstFile).toBeHidden()
  await expect(secondFile).toBeVisible()
}
