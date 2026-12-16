import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.zz-diag-command'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.txt`, 'first line\nneedle here')
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')
  await Search.setValue('needle')
  const message = Locator('.Search').locator('[role="status"]')
  await expect(message).toHaveText('1 result in 1 file')
  await Search.focusIndex(1)
  await Command.execute('Search.selectCurrent')
  const secondRow = Locator('.EditorRow').nth(1)
  await expect(secondRow).toHaveText('needle here')
}
