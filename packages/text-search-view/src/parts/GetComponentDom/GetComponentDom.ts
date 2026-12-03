import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import { getComponentState } from '../GetComponentState/GetComponentState.ts'
import { getDom } from '../RenderItems/RenderItems.ts'

export const getComponentDom = (uid: number): readonly VirtualDomNode[] => {
  const state = getComponentState(uid)
  return getDom(state)
}
