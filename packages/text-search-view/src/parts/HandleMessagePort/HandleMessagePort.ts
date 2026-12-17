import { PlainMessagePortRpc } from '@lvce-editor/rpc'
import { RendererWorker, RendererProcess } from '@lvce-editor/rpc-registry'

// Header buttons such as "Use Exclude Settings" start a new search, which can take a long time,
// for example when ignore files are disabled. Render the updated buttons while the search is pending.
const commandsRenderedWhilePending = new Set(['handleHeaderClick'])

const waitForTimeout = async (): Promise<void> => {
  await new Promise((resolve) => {
    setTimeout(resolve, 0)
  })
}

export const handleMessagePort = async (
  port: MessagePort,
  viewletCommandMap: Readonly<Record<string, unknown>>,
  setAsRendererProcess = true,
): Promise<void> => {
  const executeViewletCommand = async (uid: number, command: string, ...args: readonly unknown[]): Promise<void> => {
    const fn = viewletCommandMap[`TextSearch.${command}`]
    if (typeof fn !== 'function') {
      throw new TypeError(`Viewlet command not found: ${command}`)
    }
    let pending = true
    const execute = async (): Promise<void> => {
      try {
        await fn(uid, ...args)
      } finally {
        pending = false
      }
    }
    const result = execute()
    if (commandsRenderedWhilePending.has(command)) {
      await Promise.race([result, waitForTimeout()])
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- pending is reset by execute() while the race is awaited
      if (pending) {
        await RendererWorker.invoke('Viewlet.requestRender', uid)
      }
    }
    await result
    await RendererWorker.invoke('Viewlet.requestRender', uid)
  }

  const rpc = await PlainMessagePortRpc.create({
    commandMap: {
      'Viewlet.executeViewletCommand': executeViewletCommand,
    },
    messagePort: port,
  })
  if (setAsRendererProcess) {
    RendererProcess.set(rpc)
  }
}
