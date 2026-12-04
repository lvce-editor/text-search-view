import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.result-context-menu-file-copy'
// Requires the search view, workspace filesystem, and text search worker in the integrated editor.
export const skip = 1

export const test: Test = async ({ ClipBoard, ContextMenu, expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  await ClipBoard.enableMemoryClipBoard()
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.css`, `abc`)
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('ab')

  // act
  await Search.handleContextMenu(2, 300, 100)
  const menu = Locator('.Menu')
  const menuItems = menu.locator('.MenuItem')
  const copy = menuItems.nth(2)
  await expect(copy).toHaveText('Copy')
  await ContextMenu.selectItem('Copy')

  // assert
  await ClipBoard.shouldHaveText('test.css')
}
