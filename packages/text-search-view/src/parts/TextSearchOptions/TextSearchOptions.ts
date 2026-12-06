export interface TextSearchOptions {
  readonly assetDir: string
  readonly contextLines: number
  readonly defaultExcludes?: readonly string[]
  readonly exclude: string
  readonly flags: number
  readonly include: string
  readonly isCaseSensitive: boolean
  readonly limit: number
  readonly matchWholeWord: boolean
  readonly openEditorUris?: readonly string[]

  readonly query: string
  readonly root: string
  readonly scheme: string
  readonly searchSessionId?: string

  readonly threads: number

  // TODO use flags or options object?
  readonly useIgnoreFiles: boolean
  readonly usePullBasedSearch: boolean
  readonly useRegularExpression: boolean
}
