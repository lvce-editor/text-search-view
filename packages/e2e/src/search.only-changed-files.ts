import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.only-changed-files'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const extensionUri = import.meta.resolve('../fixtures/sample.search-changed-files')
  await using _extension = await Extension.addWebExtension(extensionUri)
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.setFiles([
    { content: 'needle', uri: `${tmpDir}/changed.txt` },
    { content: 'needle', uri: `${tmpDir}/clean.txt` },
  ])
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.toggleSearchDetails()
  await Search.setValue('needle')

  const viewletSearch = Locator('.Search')
  const message = viewletSearch.locator('[role="status"]')
  const searchOnlyChangedFiles = viewletSearch.locator('button[name="SearchOnlyChangedFiles"]')
  const changedResult = viewletSearch.locator('.TreeItem[aria-label$="changed.txt"]')
  const cleanResult = viewletSearch.locator('.TreeItem[aria-label$="clean.txt"]')
  await expect(message).toHaveText('2 results in 2 files')
  await expect(searchOnlyChangedFiles).toHaveAttribute('aria-checked', 'false')
  await expect(searchOnlyChangedFiles).toHaveAttribute('title', 'Search Only Changed Files (Source Control)')

  // act
  await searchOnlyChangedFiles.click()

  // assert
  await expect(searchOnlyChangedFiles).toHaveAttribute('aria-checked', 'true')
  await expect(message).toHaveText('1 result in 1 file')
  await expect(cleanResult).toBeHidden()
  await expect(changedResult).toBeVisible()

  // act
  await searchOnlyChangedFiles.click()

  // assert
  await expect(searchOnlyChangedFiles).toHaveAttribute('aria-checked', 'false')
  await expect(message).toHaveText('2 results in 2 files')
  await expect(cleanResult).toBeVisible()
}
