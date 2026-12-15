import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.view-as-tree-dismiss-folder'

// The standalone e2e server does not load linked text search views (develop.textSearchViewPath is ignored by
// @lvce-editor/server 0.123.24), so these tests run against the published worker. Enable after the release.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.mkdir(`${tmpDir}/first`)
  await FileSystem.mkdir(`${tmpDir}/second`)
  await FileSystem.setFiles([
    { content: 'needle', uri: `${tmpDir}/first/a.ts` },
    { content: 'needle', uri: `${tmpDir}/second/b.ts` },
  ])
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('needle')
  const message = Locator('.Search').locator('[role="status"]')
  await expect(message).toHaveText('2 results in 2 files')
  await Locator('.SideBarTitleArea').locator('[name="ViewAsTree"]').click()
  const items = Locator('.Search').locator('[role="treeitem"]')
  const folders = Locator('.Search').locator('[role="treeitem"][aria-level="0"]')
  await expect(items).toHaveCount(6)
  await expect(folders).toHaveCount(2)
  await Search.focusIndex(0)

  // act
  await Search.dismissItem()

  // assert
  await expect(message).toHaveText('1 result in 1 file')
  await expect(items).toHaveCount(3)
  await expect(folders).toHaveCount(1)
}
