import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.dismiss-match-after-collapsed-group'

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: `abc\nabx`, uri: `${tmpDir}/a.css` },
    { content: `abc\nabx`, uri: `${tmpDir}/b.css` },
  ])
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('ab')
  const viewletSearch = Locator('.Search')
  const message = viewletSearch.locator('[role="status"]')
  await expect(message).toHaveText('4 results in 2 files')
  await Search.selectIndex(0)
  const firstFile = Locator('.TreeItem[aria-label="/a.css"]')
  await expect(firstFile).toHaveAttribute('aria-expanded', 'false')

  // act
  // Rows in view: /a.css (collapsed), /b.css, abc, abx
  await Search.focusIndex(3)
  await Search.dismissItem()

  // assert
  const secondFile = Locator('.TreeItem[aria-label="/b.css"]')
  await expect(message).toHaveText('3 results in 2 files')
  await expect(firstFile).toHaveAttribute('aria-expanded', 'false')
  const firstBadge = firstFile.locator('.SearchBadge')
  await expect(firstBadge).toHaveText('2')
  await expect(secondFile).toHaveAttribute('aria-expanded', 'true')
  const secondBadge = secondFile.locator('.SearchBadge')
  await expect(secondBadge).toHaveText('1')
  const remainingMatch = Locator('.TreeItem[aria-label="abc"]')
  const dismissedMatch = Locator('.TreeItem[aria-label="abx"]')
  await expect(remainingMatch).toHaveCount(1)
  await expect(dismissedMatch).toHaveCount(0)
}
