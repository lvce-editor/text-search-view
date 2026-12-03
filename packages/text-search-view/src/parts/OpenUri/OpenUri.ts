import { RendererWorker } from '@lvce-editor/rpc-registry'

export const openUri = async (
  path: string,
  { focus = true, props = {} }: Readonly<{ focus?: boolean; props?: Parameters<typeof RendererWorker.openUri>[2] }> = {},
): Promise<void> => {
  await RendererWorker.openUri(path, focus, props)
}
