import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as GetProtocol from '../GetProtocol/GetProtocol.ts'

const uriSchemeRegex = /^[a-z][a-z\d+.-]*:\/\//i

interface ChangedItem {
  readonly file?: unknown
  readonly strikeThrough?: unknown
}

interface ChangedGroup {
  readonly items?: unknown
}

const toUri = (root: string, file: string): string => {
  if (uriSchemeRegex.test(file)) {
    return file
  }
  const normalizedRoot = root.endsWith('/') ? root.slice(0, -1) : root
  const normalizedFile = file.startsWith('/') ? file.slice(1) : file
  return `${normalizedRoot}/${normalizedFile}`
}

const isSearchableItem = (item: unknown): item is ChangedItem & { readonly file: string } => {
  if (!item || typeof item !== 'object') {
    return false
  }
  const { file, strikeThrough } = item as ChangedItem
  // Deleted files have no content that could be searched.
  return typeof file === 'string' && file !== '' && strikeThrough !== true
}

const getGroupItems = (group: unknown): readonly unknown[] => {
  if (!group || typeof group !== 'object') {
    return []
  }
  const { items } = group as ChangedGroup
  return Array.isArray(items) ? items : []
}

export const getChangedFileUris = async (root: string): Promise<readonly string[]> => {
  if (!root) {
    return []
  }
  const scheme = GetProtocol.getProtocol(root) || 'file'
  const providerIds: unknown = await RendererWorker.invoke('ExtensionHostSourceControl.getEnabledProviderIds', scheme, root)
  if (!Array.isArray(providerIds)) {
    return []
  }
  const providerGroups: readonly unknown[] = await Promise.all(
    providerIds.map((providerId) => RendererWorker.invoke('ExtensionHostSourceControl.getGroups', providerId, root)),
  )
  const uris = new Set<string>()
  for (const groups of providerGroups) {
    if (!Array.isArray(groups)) {
      continue
    }
    for (const group of groups) {
      for (const item of getGroupItems(group)) {
        if (isSearchableItem(item)) {
          uris.add(toUri(root, item.file))
        }
      }
    }
  }
  return [...uris]
}
