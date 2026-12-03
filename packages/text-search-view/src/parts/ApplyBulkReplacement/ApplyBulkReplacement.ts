import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { BulkReplacementEdit } from '../BulkReplacementEdit/BulkReplacementEdit.ts'

export const applyBulkReplacement = async (bulkEdits: readonly BulkReplacementEdit[]): Promise<void> => {
  await RendererWorker.invoke('BulkReplacement.applyBulkReplacement', bulkEdits)
}
