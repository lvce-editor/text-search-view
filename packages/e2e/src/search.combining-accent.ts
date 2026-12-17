import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'search.combining-accent'

const COMBINING_ACUTE_ACCENT = '\u{301}'

export const test: Test = async ({ expect, FileSystem, Locator, Search, SideBar, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.txt`, `cafe${COMBINING_ACUTE_ACCENT}`)
  await Workspace.setUri(tmpDir)
  await SideBar.open('Search')

  await Search.setValue(`e${COMBINING_ACUTE_ACCENT}`)

  const message = Locator('.Search').locator('[role="status"]')
  await expect(message).toHaveText('1 result in 1 file')
}
