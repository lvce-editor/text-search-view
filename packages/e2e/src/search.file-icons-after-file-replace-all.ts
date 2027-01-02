import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.file-icons-after-file-replace-all'

export const test: Test = async ({ Dialog, expect, Extension, FileSystem, IconTheme, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const iconThemeUri = import.meta.resolve('../fixtures/search-icon-theme')
  await using _extension = await Extension.addWebExtension(iconThemeUri)
  await IconTheme.setIconTheme('search-test-icon-theme')
  const tmpDir = await FileSystem.getTmpDir()
  const promises: Promise<void>[] = []
  for (let i = 0; i < 40; i++) {
    const fileName = `${String(i).padStart(3, '0')}.js`
    promises.push(FileSystem.writeFile(`${tmpDir}/${fileName}`, 'abc'))
  }
  await Promise.all(promises)
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('ab')
  await Search.toggleReplace()
  await Search.setReplaceValue('d')
  const viewletSearch = Locator('.Search')
  const message = viewletSearch.locator('[role="status"]')
  await expect(message).toHaveText('40 results in 40 files')
  await Search.focusIndex(0)
  await Search.handleWheel(1, 10_000)
  const fileToReplace = viewletSearch.locator('.TreeItem[aria-expanded="true"]').nth(0)
  await expect(fileToReplace).toBeVisible()
  const fileToReplaceJavaScriptIcon = fileToReplace.locator('.FileIcon[src$="/javascript.svg"]')
  await expect(fileToReplaceJavaScriptIcon).toHaveCount(1)
  await Dialog.mockConfirm(() => true)

  // act
  await Search.replaceAll()

  // assert
  await expect(message).toHaveText("Replaced 1 occurrence across 1 file with 'd'")
  const visibleFile = viewletSearch.locator('.TreeItem[aria-expanded="true"]').nth(0)
  await expect(visibleFile).toBeVisible()
  const visibleFileJavaScriptIcon = visibleFile.locator('.FileIcon[src$="/javascript.svg"]')
  await expect(visibleFileJavaScriptIcon).toHaveCount(1)
}
