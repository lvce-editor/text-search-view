import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.click-use-exclude-settings'

export const test: Test = async ({ expect, FileSystem, Locator, Search, Settings, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir({ scheme: 'file' })
  await FileSystem.mkdir(`${tmpDir}/excluded`)
  await FileSystem.mkdir(`${tmpDir}/ignored`)
  await FileSystem.setFiles([
    { content: `ignored\n`, uri: `${tmpDir}/.gitignore` },
    { content: `needle`, uri: `${tmpDir}/excluded/excluded.txt` },
    { content: `needle`, uri: `${tmpDir}/ignored/ignored.txt` },
    { content: `needle`, uri: `${tmpDir}/included.txt` },
  ])
  await Settings.update({ 'search.exclude': { '**/excluded': true } })
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.toggleSearchDetails()
  await Search.setValue('needle')

  const viewletSearch = Locator('.Search')
  const message = viewletSearch.locator('[role="status"]')
  const useExcludeSettings = viewletSearch.locator('button[name="UseExcludeSettings"]')
  const excludedResult = viewletSearch.locator('.TreeItem[aria-label$="excluded.txt"]')
  const ignoredResult = viewletSearch.locator('.TreeItem[aria-label$="ignored.txt"]')
  const includedResult = viewletSearch.locator('.TreeItem[aria-label$="included.txt"]')
  await expect(useExcludeSettings).toHaveAttribute('aria-checked', 'true')
  await expect(message).toHaveText('1 result in 1 file')
  await expect(includedResult).toBeVisible()

  // act
  await useExcludeSettings.click()

  // assert
  await expect(useExcludeSettings).toHaveAttribute('aria-checked', 'false')
  await expect(message).toHaveText('3 results in 3 files')
  await expect(excludedResult).toBeVisible()
  await expect(ignoredResult).toBeVisible()
  await expect(includedResult).toBeVisible()

  // act
  await useExcludeSettings.click()

  // assert
  await expect(useExcludeSettings).toHaveAttribute('aria-checked', 'true')
  await expect(message).toHaveText('1 result in 1 file')
  await expect(excludedResult).toBeHidden()
  await expect(ignoredResult).toBeHidden()
  await expect(includedResult).toBeVisible()
}
