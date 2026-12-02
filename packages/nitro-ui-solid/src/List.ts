import { createRoot, createSignal, getOwner, onCleanup, splitProps, type JSX } from 'solid-js'
import type {
  ListDataSource,
  ListDataSourceEntry,
  ListDataSourceSnapshot,
  ListHostProps,
  ListItem,
  ListItemDescriptor,
  NativeListView,
} from 'nitro-ui-renderer/host'
import type { SolidProps } from './components'
import { createNode, insert, layoutContentRoot, mergeProps, registerRoot, spread } from './renderer'

/** Renderers for {@linkcode List}. Component state belongs to the recycled cell. */
export type ListRenderers<Types> = {
  [Type in keyof Types & string]: (info: { item: ListItem<Types, Type>; index: number }) => JSX.Element
}

/** Props for a self-sizing native {@linkcode List}. `dataSource` and `horizontal` are read once. */
export type ListProps<Types> = SolidProps<Omit<ListHostProps, 'horizontal'>, NativeListView, never> & {
  /** Borrowed by the list. Disposal unsubscribes without releasing the source. */
  dataSource: ListDataSource<Types>
  /** Renders each item type using its corresponding payload type. */
  renderers: ListRenderers<Types>
  /** Scrolls horizontally when true and vertically by default. */
  horizontal?: boolean
}

type Binding<Types> = { entry: ListDataSourceEntry<Types>; index: number }
type Cell<Types> = { bind: (binding: Binding<Types>) => void; itemId: () => string; dispose: () => void }

function renderItem<Types, Type extends keyof Types & string>(
  renderers: ListRenderers<Types>,
  item: ListItem<Types, Type>,
  index: number,
): JSX.Element {
  const render = renderers[item.type]
  return render({ item: item, index: index })
}

/** A recycling native list driven by stable, typed data-source snapshots. */
export function List<Types>(props: ListProps<Types>): JSX.Element {
  const [own, viewProps] = splitProps(props, ['dataSource', 'renderers', 'horizontal', 'layout'])
  const dataSource = own.dataSource
  const list = createNode('ListView', { horizontal: own.horizontal ?? false })
  const owner = getOwner()
  const cells = new Map<number, Cell<Types>>()
  let connected = true
  let applying = false
  let appliedEntries: readonly ListDataSourceEntry<Types>[] = []
  let pending: ListDataSourceSnapshot<Types> | undefined

  function createCell(content: Parameters<typeof registerRoot>[0], first: Binding<Types>): Cell<Types> {
    const releaseRoot = registerRoot(content, true)
    /* The cell's scope hangs off the list's owner, so rows read the same contexts as the list. */
    return createRoot((dispose) => {
      const [binding, setBinding] = createSignal(first)
      insert(content, () => {
        const current = binding()
        return renderItem(own.renderers, current.entry.item, current.index)
      })
      return {
        bind(next) {
          const current = binding()
          if (current.entry !== next.entry || current.index !== next.index) setBinding(next)
        },
        itemId: () => binding().entry.id,
        dispose() {
          dispose()
          releaseRoot()
        },
      }
    }, owner)
  }

  function apply(snapshot: ListDataSourceSnapshot<Types>): void {
    if (applying) {
      pending = snapshot
      return
    }
    applying = true
    /* UIKit can ask for outgoing cells while an animated snapshot is applying. */
    const entries = new Map<string, ListDataSourceEntry<Types>>()
    for (const entry of appliedEntries) entries.set(entry.id, entry)
    const descriptors: ListItemDescriptor[] = []
    for (const entry of snapshot.entries) {
      entries.set(entry.id, entry)
      descriptors.push({
        id: entry.id,
        type: entry.item.type,
        version: entry.version,
        width: entry.item.width,
        height: entry.item.height,
      })
    }
    list.applySnapshot(descriptors, snapshot.animated, (cellId, content, itemId, index) => {
      if (connected === false) return
      const entry = entries.get(itemId)
      if (entry === undefined) {
        throw new Error(`Native List requested an item outside its snapshot: ${itemId}`)
      }
      const binding: Binding<Types> = { entry: entry, index: index }
      const cell = cells.get(cellId)
      if (cell === undefined) cells.set(cellId, createCell(content, binding))
      else cell.bind(binding)
      /* The native list measures the cell as soon as this callback returns. */
      layoutContentRoot(content)
    }, () => {
      if (connected === false) return
      appliedEntries = snapshot.entries
      const retainedIds = new Set<string>()
      for (const entry of appliedEntries) retainedIds.add(entry.id)
      for (const [cellId, cell] of cells) {
        if (retainedIds.has(cell.itemId())) continue
        cell.dispose()
        cells.delete(cellId)
      }
      applying = false
      const next = pending
      pending = undefined
      if (next !== undefined) apply(next)
    })
  }

  const unsubscribe = dataSource.subscribe(apply)
  apply(dataSource.getSnapshot())
  onCleanup(() => {
    connected = false
    unsubscribe()
    pending = undefined
    list.clearRefreshControl()
    list.clearDataSource()
    for (const cell of cells.values()) cell.dispose()
    cells.clear()
  })

  const layout = {
    get layout() { return { flex: 1, overflow: 'hidden' as const, ...own.layout } },
  }
  spread(list, mergeProps(viewProps, layout), true)
  return list
}
