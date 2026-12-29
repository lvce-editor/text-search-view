import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.search-editor-tab-title'

export const test: Test = async ({ expect, Locator, Main }) => {
  await Main.closeAllEditors()
  await Locator('.ActivityBarItem[title="Search"]').click()
  await Locator('#SideBar button[title="Open New Search Editor"]').click()

  const editorInput = Locator('#Main textarea[name="SearchValue"]')
  const tabTitle = Locator('#Main .MainTab .TabTitle')
  await expect(tabTitle).toHaveText('Search')

  await editorInput.click()
  await editorInput.type('clipboard')

  await expect(editorInput).toHaveValue('clipboard')
  await expect(tabTitle).toHaveText('Search: clipboard')
}
