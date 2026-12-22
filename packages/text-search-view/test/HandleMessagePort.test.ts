import { expect, jest, test } from '@jest/globals'
import { createMockRpc, PlainMessagePortRpcParent } from '@lvce-editor/rpc'
import { RendererProcess as RendererProcessRegistry, RendererWorker, RendererProcess } from '@lvce-editor/rpc-registry'
import { handleMessagePort } from '../src/parts/HandleMessagePort/HandleMessagePort.ts'

test('connects the view directly to the renderer process', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 31)
  const { port1, port2 } = new MessageChannel()
  const rendererProcessRpc = await PlainMessagePortRpcParent.create({
    commandMap: { 'Viewlet.queueCommands': queueCommands },
    messagePort: port1,
  })
  const handleEvent = jest.fn(async (_uid: number, _value: string) => {})

  await handleMessagePort(port2, {
    'TextSearch.handleEvent': handleEvent,
  })
  expect(RendererProcess.isConnected()).toBe(true)
  await expect(RendererProcess.invoke('Viewlet.queueCommands', 7, [['Viewlet.setDom2', 7, []]])).resolves.toBe(31)
  expect(queueCommands).toHaveBeenCalledWith(7, [['Viewlet.setDom2', 7, []]])

  const requestRender = jest.fn(async (_uid: number) => {})
  RendererWorker.set(
    Object.assign(
      createMockRpc({
        commandMap: {
          'Viewlet.requestRender': requestRender,
        },
      }),
      { dispose: jest.fn() },
    ),
  )
  await rendererProcessRpc.invoke('Viewlet.executeViewletCommand', 7, 'handleEvent', 'hello')
  expect(handleEvent).toHaveBeenCalledWith(7, 'hello')
  expect(requestRender).toHaveBeenCalledWith(7)
  await expect(rendererProcessRpc.invoke('Viewlet.executeViewletCommand', 7, 'missing')).rejects.toThrow('Viewlet command not found: missing')

  await RendererProcessRegistry.dispose()
  await RendererWorker.dispose()
  await rendererProcessRpc.dispose()
})

test('renders a header click while its search is pending', async () => {
  const { port1, port2 } = new MessageChannel()
  const rendererProcessRpc = await PlainMessagePortRpcParent.create({
    commandMap: { 'Viewlet.queueCommands': () => 31 },
    messagePort: port1,
  })
  const { promise: search, resolve: resolveSearch } = Promise.withResolvers<void>()
  const { promise: rendered, resolve: resolveRendered } = Promise.withResolvers<void>()
  const events: string[] = []
  const handleHeaderClick = jest.fn(async (_uid: number, _name: string) => {
    events.push('click')
    await search
    events.push('search done')
  })
  const requestRender = jest.fn(async (_uid: number) => {
    events.push('render')
    resolveRendered()
  })
  await handleMessagePort(port2, {
    'TextSearch.handleHeaderClick': handleHeaderClick,
  })
  RendererWorker.set(
    Object.assign(
      createMockRpc({
        commandMap: {
          'Viewlet.requestRender': requestRender,
        },
      }),
      { dispose: jest.fn() },
    ),
  )

  const execution = rendererProcessRpc.invoke('Viewlet.executeViewletCommand', 7, 'handleHeaderClick', 'UseExcludeSettings')
  await rendered
  expect(events).toStrictEqual(['click', 'render'])
  resolveSearch()
  await execution

  expect(handleHeaderClick).toHaveBeenCalledWith(7, 'UseExcludeSettings')
  expect(events).toStrictEqual(['click', 'render', 'search done', 'render'])
  expect(requestRender).toHaveBeenCalledTimes(2)

  await RendererProcessRegistry.dispose()
  await RendererWorker.dispose()
  await rendererProcessRpc.dispose()
})

test('renders a header click that finishes immediately once', async () => {
  const { port1, port2 } = new MessageChannel()
  const rendererProcessRpc = await PlainMessagePortRpcParent.create({
    commandMap: { 'Viewlet.queueCommands': () => 31 },
    messagePort: port1,
  })
  const handleHeaderClick = jest.fn((_uid: number, _name: string) => undefined)
  const requestRender = jest.fn(async (_uid: number) => {})
  await handleMessagePort(port2, {
    'TextSearch.handleHeaderClick': handleHeaderClick,
  })
  RendererWorker.set(
    Object.assign(
      createMockRpc({
        commandMap: {
          'Viewlet.requestRender': requestRender,
        },
      }),
      { dispose: jest.fn() },
    ),
  )

  await rendererProcessRpc.invoke('Viewlet.executeViewletCommand', 7, 'handleHeaderClick', 'MatchCase')

  expect(handleHeaderClick).toHaveBeenCalledWith(7, 'MatchCase')
  expect(requestRender).toHaveBeenCalledTimes(1)

  await RendererProcessRegistry.dispose()
  await RendererWorker.dispose()
  await rendererProcessRpc.dispose()
})

test('rejects when a header click fails', async () => {
  const { port1, port2 } = new MessageChannel()
  const rendererProcessRpc = await PlainMessagePortRpcParent.create({
    commandMap: { 'Viewlet.queueCommands': () => 31 },
    messagePort: port1,
  })
  const handleHeaderClick = jest.fn(async (_uid: number, _name: string) => {
    throw new Error('click failed')
  })
  const requestRender = jest.fn(async (_uid: number) => {})
  await handleMessagePort(port2, {
    'TextSearch.handleHeaderClick': handleHeaderClick,
  })
  RendererWorker.set(
    Object.assign(
      createMockRpc({
        commandMap: {
          'Viewlet.requestRender': requestRender,
        },
      }),
      { dispose: jest.fn() },
    ),
  )

  await expect(rendererProcessRpc.invoke('Viewlet.executeViewletCommand', 7, 'handleHeaderClick', 'MatchCase')).rejects.toThrow('click failed')
  expect(requestRender).not.toHaveBeenCalled()

  await RendererProcessRegistry.dispose()
  await RendererWorker.dispose()
  await rendererProcessRpc.dispose()
})

test('keeps the renderer process rpc for a secondary direct connection', async () => {
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 31)
  RendererProcessRegistry.set(
    Object.assign(
      createMockRpc({
        commandMap: { 'Viewlet.queueCommands': queueCommands },
      }),
      { dispose: jest.fn() },
    ),
  )
  const { port1, port2 } = new MessageChannel()

  await handleMessagePort(port2, {}, false)

  expect(RendererProcess.invoke('Viewlet.queueCommands', 7, [])).toBe(31)
  expect(queueCommands).toHaveBeenCalledWith(7, [])

  port1.close()
  port2.close()
  await RendererProcessRegistry.dispose()
})
