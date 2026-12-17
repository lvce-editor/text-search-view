import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.utf8-bom'

const BYTE_ORDER_MARK = '\u{FEFF}'

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.txt`, `${BYTE_ORDER_MARK}needle`)
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')

  // act
  await Search.setValue('needle')

  // assert
  const viewletSearch = Locator('.Search')
  const message = viewletSearch.locator('[role="status"]')
  await expect(message).toHaveText('1 result in 1 file')
}
