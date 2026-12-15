import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.view-as-tree-new-search'

// The standalone e2e server does not load linked text search views (develop.textSearchViewPath is ignored by
// @lvce-editor/server 0.123.24), so these tests run against the published worker. Enable after the release.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.mkdir(`${tmpDir}/src`)
  await FileSystem.mkdir(`${tmpDir}/src/nested`)
  await FileSystem.setFiles([
    { content: 'needle haystack', uri: `${tmpDir}/src/nested/file.ts` },
    { content: 'needle haystack', uri: `${tmpDir}/root.txt` },
  ])
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('needle')
  const message = Locator('.Search').locator('[role="status"]')
  await expect(message).toHaveText('2 results in 2 files')
  const viewAsTreeAction = Locator('.SideBarTitleArea').locator('[name="ViewAsTree"]')
  await viewAsTreeAction.click()
  const viewAsListAction = Locator('.SideBarTitleArea').locator('[name="ViewAsList"]')
  await expect(viewAsListAction).toHaveAttribute('title', 'View as List')

  // act
  await Search.setValue('haystack')

  // assert
  const items = Locator('.Search').locator('[role="treeitem"]')
  const sourceFolder = Locator('.TreeItem[aria-label="/src"]')
  const nestedFolder = Locator('.TreeItem[aria-label="/src/nested"]')
  const file = Locator('.TreeItem[aria-label="/src/nested/file.ts"]')
  const rootFile = Locator('.TreeItem[aria-label="/root.txt"]')
  await expect(items).toHaveCount(6)
  await expect(sourceFolder).toHaveAttribute('aria-level', '0')
  await expect(nestedFolder).toHaveAttribute('aria-level', '1')
  await expect(file).toHaveAttribute('aria-level', '2')
  await expect(rootFile).toHaveAttribute('aria-level', '0')
  await expect(viewAsListAction).toHaveAttribute('title', 'View as List')
}
