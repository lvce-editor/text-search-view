import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.render-folder-paths'

// Requires the search view, workspace filesystem, and text search worker in the integrated editor.
export const skip = 1

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.mkdir(`${tmpDir}/nested`)
  await FileSystem.writeFile(`${tmpDir}/nested/test.css`, `abc`)
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('ab')

  const result = Locator('.TreeItem[aria-label="/nested/test.css"]')
  const label = result.locator('.Label')
  await expect(label).toHaveText('test.css')

  // act
  await Search.enableRenderFolderPaths()

  // assert
  await expect(label).toHaveText('test.css — nested')

  await Search.disableRenderFolderPaths()
  await expect(label).toHaveText('test.css')
}
