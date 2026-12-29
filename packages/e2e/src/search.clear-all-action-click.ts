import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.clear-all-action-click'

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/file.txt`, 'clear me\n')
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('clear me')
  const searchInput = Locator('[name="SearchValue"]')
  await expect(searchInput).toHaveValue('clear me')
  const treeItems = Locator('.Search .TreeItem')
  await expect(treeItems).toHaveCount(2)
  const clearAll = Locator('.SideBarTitleArea [name="ClearAll"]')
  await expect(clearAll).toHaveAttribute('disabled', null)

  // act
  await clearAll.click()

  // assert
  await expect(searchInput).toHaveValue('')
  await expect(treeItems).toHaveCount(0)
  await expect(clearAll).toHaveAttribute('disabled', '')
}
