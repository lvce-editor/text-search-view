const getIndentRule = (indent: number): string => {
  return `.Indent-${indent} {
  padding-left: ${indent}px;
}`
}

const getIndentRightRule = (indentRight: number): string => {
  return `.IndentRight-${indentRight} {
  padding-right: ${indentRight}px;
}`
}

const getTreeItemsTopRule = (treeItemsTop: number): string => {
  const roundedTreeItemsTop = Math.round(treeItemsTop)
  return `.TreeItemsTop-${roundedTreeItemsTop} {
  top: ${roundedTreeItemsTop}px;
}`
}

const getScrollBarThumbTopRule = (scrollBarY: number): string => {
  const roundedScrollBarY = Math.round(scrollBarY)
  return `.ScrollBarThumbTop-${roundedScrollBarY} {
  transform: translateY(${roundedScrollBarY}px);
}`
}

// View uids can be fractional (for example Math.random()), so the class name
// must be escaped to produce a valid selector.
const getSearchSelector = (uid: number): string => {
  const escapedUid = String(uid).replaceAll('.', '\\.')
  return `.Search-${escapedUid}`
}

export const getCss = (
  uniqueIndents: readonly number[],
  uniqueIndentRights: readonly number[],
  scrollBarY: number,
  treeItemsTop: number,
  headerHeight: number = 0,
  messageHeight: number = 30,
  uid: number = 0,
): string => {
  const searchSelector = getSearchSelector(uid)
  const rules = [
    `${searchSelector} .SearchHeader {
  contain: strict;
  height: ${headerHeight}px;
}

${searchSelector} .SearchHeaderDetails {
  height: ${messageHeight}px;
}

.SearchWorkspaceMessageAction {
  appearance: none;
  background-color: transparent;
  border: 0;
  color: var(--LinkForeground, #3794ff);
  cursor: pointer;
  display: inline;
  font: inherit;
  line-height: inherit;
  margin: 0;
  padding: 0;
  text-decoration: none;
  vertical-align: baseline;
}

.SearchWorkspaceMessage {
  line-height: 16px;
  margin-top: -16px;
  overflow-wrap: break-word;
  padding-right: 22px;
}

.SearchWorkspaceMessageAction:hover {
  text-decoration: underline;
}

.SearchWorkspaceMessageAction:focus-visible {
  border-radius: 1px;
  outline: 1px solid var(--FocusBorder, currentColor);
  outline-offset: 1px;
}
  `,

    ...uniqueIndents.map(getIndentRule),
    ...uniqueIndentRights.map(getIndentRightRule),
    getTreeItemsTopRule(treeItemsTop),
    getScrollBarThumbTopRule(scrollBarY),
  ]
  return rules.join('\n')
}
