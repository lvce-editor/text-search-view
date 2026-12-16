import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.history-placeholder'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.txt`, 'abc')
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  const searchInput = Locator('[name="SearchValue"]')

  // act
  await Command.execute('Search.focusSearchValue')

  // assert
  await expect(searchInput).toHaveAttribute('placeholder', 'Search')

  // act
  await Search.setValue('abc')
  await Command.execute('Search.submit')

  // assert
  await expect(searchInput).toHaveAttribute('placeholder', 'Search (⇅ for history)')
}
