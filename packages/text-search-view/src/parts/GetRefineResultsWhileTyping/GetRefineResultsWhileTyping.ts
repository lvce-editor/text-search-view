import { RendererWorker } from '@lvce-editor/rpc-registry'

export const getRefineResultsWhileTyping = async (): Promise<boolean> => {
  try {
    const value = await RendererWorker.getPreference('Search.refineResultsWhileTyping')
    return typeof value !== 'boolean' || value
  } catch {
    return true
  }
}
