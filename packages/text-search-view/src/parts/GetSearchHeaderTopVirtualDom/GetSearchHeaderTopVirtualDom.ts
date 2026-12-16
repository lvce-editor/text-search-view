import { AriaRoles } from '@lvce-editor/constants'
import { ClassNames } from '@lvce-editor/virtual-dom-worker'
import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as GetInputActionsInput from '../GetInputActionsInput/GetInputActionsInput.ts'
import * as GetInputActionsReplace from '../GetInputActionsReplace/GetInputActionsReplace.ts'
import { getReplacePlaceholder } from '../GetReplacePlaceholder/GetReplacePlaceholder.ts'
import * as GetSearchEditorContextLinesVirtualDom from '../GetSearchEditorContextLinesVirtualDom/GetSearchEditorContextLinesVirtualDom.ts'
import * as GetSearchFieldVirtualDom from '../GetSearchFieldVirtualDom/GetSearchFieldVirtualDom.ts'
import { getSearchPlaceholder } from '../GetSearchPlaceholder/GetSearchPlaceholder.ts'
import * as GetSearchToggleVirtualDom from '../GetSearchToggleVirtualDom/GetSearchToggleVirtualDom.ts'
import * as InputName from '../InputName/InputName.ts'
import * as SearchFlags from '../SearchFlags/SearchFlags.ts'

const headerNode: VirtualDomNode = {
  childCount: 2,
  className: ClassNames.SearchHeaderTop,
  role: AriaRoles.None,
  type: VirtualDomElements.Div,
}

const searchEditorContainerNode: VirtualDomNode = {
  childCount: 3,
  className: ClassNames.SearchFieldContainer,
  role: AriaRoles.None,
  type: VirtualDomElements.Div,
}

export const getSearchHeaderTopVirtualDom = (
  flags: number,
  searchInputErrorMessage: string,
  matchCount: number,
  focus: number,
  isSearchEditor: boolean = false,
  contextLines: number = 1,
  contextLinesEnabled: boolean = false,
  hasHistory: boolean = false,
): readonly VirtualDomNode[] => {
  const inputActions = GetInputActionsInput.getInputActionsInput(flags)
  const replaceActions = GetInputActionsReplace.getInputActionsReplace(flags, matchCount)
  const searchPlaceholder = getSearchPlaceholder(focus, hasHistory)
  const replacePlaceholder = getReplacePlaceholder(focus, hasHistory)
  const replaceExpanded = flags & SearchFlags.ReplaceExpanded
  const dom: VirtualDomNode[] = [
    headerNode,
    ...GetSearchToggleVirtualDom.getSearchToggleVirtualDom(replaceExpanded),
    {
      childCount: replaceExpanded ? 2 : 1,
      className: ClassNames.SearchHeaderTopRight,
      role: AriaRoles.None,
      type: VirtualDomElements.Div,
    },
  ]

  const searchFieldDom = GetSearchFieldVirtualDom.getSearchFieldVirtualDom(
    InputName.SearchValue,
    searchPlaceholder,
    DomEventListenerFunctions.HandleInput2,
    inputActions.inside,
    inputActions.outside,
    Boolean(searchInputErrorMessage),
  )
  if (isSearchEditor) {
    dom.push(
      searchEditorContainerNode,
      ...searchFieldDom,
      ...GetSearchEditorContextLinesVirtualDom.getSearchEditorContextLinesVirtualDom(contextLines, contextLinesEnabled),
    )
  } else {
    dom.push(...searchFieldDom)
  }

  if (flags & SearchFlags.ReplaceExpanded) {
    dom.push(
      ...GetSearchFieldVirtualDom.getSearchFieldVirtualDom(
        InputName.ReplaceValue,
        replacePlaceholder,
        DomEventListenerFunctions.HandleInput2,
        replaceActions.inside,
        replaceActions.outside,
      ),
    )
  }
  return dom
}
