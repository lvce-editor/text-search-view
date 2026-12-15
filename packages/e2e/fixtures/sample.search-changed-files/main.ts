// Import at runtime so the API is resolved inside the isolated extension worker.
const { activate, registerSourceControlProvider } = await import('@lvce-editor/api')

const changedItems = [{ file: 'changed.txt', icon: 0, iconTitle: 'Modified' }]

const deletedItems = [{ file: 'deleted.txt', icon: 2, iconTitle: 'Deleted', strikeThrough: true }]

await activate()

registerSourceControlProvider({
  getBadgeCount() {
    return changedItems.length + deletedItems.length
  },
  getChangedFiles() {
    return [...changedItems, ...deletedItems]
  },
  getGroups() {
    return [
      {
        id: 'working-tree',
        items: [...changedItems, ...deletedItems],
        label: 'Changes',
      },
    ]
  },
  id: 'sample-search-changed-files',
  isActive() {
    return true
  },
})
