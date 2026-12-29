export interface SearchHeader {
  readonly contextLines: number
  readonly contextLinesEnabled: boolean
  readonly defaultExcludes: readonly string[]
  readonly excludeValue: string
  readonly flags: number
  readonly focus: number
  readonly focusContextVersion: number
  readonly focused: boolean
  readonly focusSource: number
  readonly history: readonly string[]
  readonly historyIndex: number
  readonly includeValue: string
  readonly incrementalSearch: boolean
  readonly isSearchEditor: boolean
  readonly limit: number
  readonly limitHit: boolean
  readonly limitHitWarning: string
  readonly refineResultsWhileTyping: boolean
  readonly renderFolderPaths?: boolean
  readonly replacement: string
  readonly searchId: string
  readonly searchInputErrorMessage: string
  readonly searchMessageCollapsedHorizontalSpace: number
  readonly searchMessageExpandedHorizontalSpace: number
  readonly searchMessageFontFamily: string
  readonly searchMessageFontSize: number
  readonly searchMessageLineHeight: number
  readonly searchWarningFontFamily: string
  readonly searchWarningFontSize: number
  readonly searchWarningHorizontalPadding: number
  readonly searchWarningLineHeight: number
  readonly searchWarningVerticalPadding: number
  readonly showOpenInEditorLink: boolean
  readonly useChevrons: boolean
  readonly useFileIcons: boolean
  readonly usePullBasedSearch: boolean
  readonly value: string
  readonly viewMode: number
}
