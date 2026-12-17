import type { StateTuple } from '@lvce-editor/viewlet-registry'
import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { SearchState } from '../SearchState/SearchState.ts'

const registry = ViewletRegistry.create<SearchState>()

export const { clear, get, getCommandIds, registerCommands, set, wrapAsyncCommand, wrapCommand, wrapGetter, wrapSerialCommand } = registry

// The registry has no entry for unknown uids or views disposed while a search was pending.
export const getIfExists = (uid: number): StateTuple<SearchState> | undefined => registry.get(uid)
