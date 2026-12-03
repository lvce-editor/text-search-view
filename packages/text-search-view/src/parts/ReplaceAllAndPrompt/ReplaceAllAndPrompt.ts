import * as Assert from '../Assert/Assert.ts'
import * as ConfirmPrompt from '../ConfirmPrompt/ConfirmPrompt.ts'
import * as GetReplaceAllConfirmText from '../GetReplaceAllConfirmText/GetReplaceAllConfirmText.ts'
import * as ViewletSearchStrings from '../SearchStrings/SearchStrings.ts'

export const replaceAllAndPrompt = async (
  workspaceUri: string,
  items: readonly unknown[],
  replacement: string,
  matchCount: number,
  fileCount: number,
): Promise<boolean> => {
  Assert.string(workspaceUri)
  Assert.array(items)
  Assert.string(replacement)
  Assert.number(matchCount)
  Assert.number(fileCount)
  const confirmTitle = ViewletSearchStrings.replaceAll()
  const confirmAccept = ViewletSearchStrings.replace()
  const confirmText = GetReplaceAllConfirmText.getReplaceAllConfirmText(matchCount, fileCount, replacement)
  return ConfirmPrompt.prompt(confirmText, {
    confirmMessage: confirmAccept,
    title: confirmTitle,
  })
}
