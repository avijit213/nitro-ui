import { createRenderer } from 'solid-js/universal'
import { getOwner, onCleanup } from 'solid-js'
import {
  createHostView,
  getViewLayoutNode,
  setHostViewProp,
  type NativeView,
  type ReconcilerElementType,
  type ViewDefinitionMap,
  type ViewPropsMap,
} from 'nitro-ui-renderer/host'

/** Text between host views. It only exists in JavaScript; a parent Text shows its text nodes joined. */
export type TextNode = { text: string }
export type NitroNode = NativeView | TextNode

// Solid walks parents and siblings, which native views do not expose.
type Links = {
  kind: 'text' | 'view' | 'root'
  /** The host type of a view this renderer created. */
  type?: ReconcilerElementType
  parent?: NitroNode
  first?: NitroNode
  last?: NitroNode
  next?: NitroNode
  previous?: NitroNode
}

const links = new WeakMap<NitroNode, Links>()
/** Roots, mapped to whether they size to their content instead of filling their frame. */
const roots = new Map<NativeView, boolean>()
const updatedViews = new Set<NativeView>()
let isFlushPending = false

function linksOf(node: NitroNode): Links {
  const nodeLinks = links.get(node)
  if (nodeLinks === undefined) throw new Error('This node was not created by the NitroUI Solid renderer.')
  return nodeLinks
}

function isTextNode(node: NitroNode): node is TextNode {
  return linksOf(node).kind === 'text'
}

function nextView(node: NitroNode | undefined): NativeView | undefined {
  let candidate = node
  while (candidate !== undefined) {
    if (isTextNode(candidate) === false) return candidate
    candidate = linksOf(candidate).next
  }
  return undefined
}

function unlink(node: NitroNode): void {
  const nodeLinks = linksOf(node)
  const parent = nodeLinks.parent
  if (parent === undefined) return
  const parentLinks = linksOf(parent)
  if (nodeLinks.previous === undefined) parentLinks.first = nodeLinks.next
  else linksOf(nodeLinks.previous).next = nodeLinks.next
  if (nodeLinks.next === undefined) parentLinks.last = nodeLinks.previous
  else linksOf(nodeLinks.next).previous = nodeLinks.previous
  nodeLinks.parent = undefined
  nodeLinks.next = undefined
  nodeLinks.previous = undefined
}

function link(parent: NitroNode, node: NitroNode, anchor: NitroNode | undefined): void {
  const parentLinks = linksOf(parent)
  const nodeLinks = linksOf(node)
  const previous = anchor === undefined ? parentLinks.last : linksOf(anchor).previous
  nodeLinks.parent = parent
  nodeLinks.next = anchor
  nodeLinks.previous = previous
  if (previous === undefined) parentLinks.first = node
  else linksOf(previous).next = node
  if (anchor === undefined) parentLinks.last = node
  else linksOf(anchor).previous = node
}

/** Shows a Text view's text nodes, or rejects text placed in any other view. */
function textChanged(parent: NitroNode, node: TextNode): void {
  if (isTextNode(parent)) throw new Error('Text nodes cannot have children.')
  if (linksOf(parent).type !== 'Text') {
    // Solid marks empty slots with empty text nodes.
    if (node.text !== '') throw new Error('Text must be placed inside a <Text> component.')
    return
  }
  let text = ''
  let child = linksOf(parent).first
  while (child !== undefined) {
    if (isTextNode(child)) text += child.text
    child = linksOf(child).next
  }
  setHostViewProp(parent, 'Text', 'text', text)
  viewUpdated(parent)
}

function viewUpdated(view: NativeView): void {
  updatedViews.add(view)
  requestLayout()
}

/** Solves and applies layout for every root after the current reactive updates. */
export function requestLayout(): void {
  if (isFlushPending) return
  isFlushPending = true
  queueMicrotask(() => {
    isFlushPending = false
    applyViewUpdates()
    for (const [root, sizesToContent] of roots) layoutRoot(root, sizesToContent)
  })
}

function applyViewUpdates(): void {
  for (const view of updatedViews) view.afterUpdate()
  updatedViews.clear()
}

function layoutRoot(root: NativeView, sizesToContent: boolean): void {
  const node = getViewLayoutNode(root)
  if (sizesToContent) {
    nitroLayout.NLSolve(node, Number.NaN, Number.NaN)
  } else {
    const { width, height } = root.getFrame()
    nitroLayout.NLSolve(node, width, height)
  }
  nitroLayout.NLApplyLayout(node)
}

/** Lays out one content-sized root now, for a native caller that measures it when its callback returns. */
export function layoutContentRoot(view: NativeView): void {
  applyViewUpdates()
  layoutRoot(view, true)
}

function removeNode(parent: NitroNode, node: NitroNode): void {
  unlink(node)
  if (isTextNode(node)) {
    textChanged(parent, node)
    return
  }
  if (isTextNode(parent)) return
  parent.removeChild(node)
  nitroLayout.NLRemoveChild(getViewLayoutNode(parent), getViewLayoutNode(node))
  requestLayout()
}

/**
 * Creates the native view for a host type, owned by the current reactive scope.
 * Use it for hosts whose props apply at construction; JSX covers the rest.
 */
export function createNode<Type extends ReconcilerElementType>(
  type: Type,
  props: ViewPropsMap[Type],
): ViewDefinitionMap[Type]['view'] {
  const view = createHostView(type, props)
  links.set(view, { kind: 'view', type: type })
  if (getOwner() !== null) {
    // Solid removes and reinserts a node to move it, so removal is not deletion; disposal of the
    // creating scope is. Break native gesture callback cycles, including callbacks capturing this view.
    onCleanup(() => view.setGestureRecognizers(undefined))
  }
  viewUpdated(view)
  return view
}

/**
 * Makes a native view the parent of a Solid tree.
 * @param sizesToContent Lays the tree out at its content size, as a list cell needs, instead of the view's frame.
 * @returns A function that empties and releases the view.
 */
export function registerRoot(view: NativeView, sizesToContent = false): () => void {
  links.set(view, { kind: 'root' })
  roots.set(view, sizesToContent)
  return () => {
    let child = linksOf(view).first
    while (child !== undefined) {
      const next = linksOf(child).next
      removeNode(view, child)
      child = next
    }
    roots.delete(view)
    links.delete(view)
  }
}

export const {
  render,
  effect,
  memo,
  createComponent,
  createElement,
  createTextNode,
  insertNode,
  insert,
  spread,
  setProp,
  mergeProps,
  use,
} = createRenderer<NitroNode>({
  createElement(tag) {
    throw new Error(`<${tag}> is not a NitroUI element. Import components from nitro-ui-solid.`)
  },
  createTextNode(value) {
    const node: TextNode = { text: value }
    links.set(node, { kind: 'text' })
    return node
  },
  replaceText(node, value) {
    if (isTextNode(node) === false) throw new Error('Expected a text node.')
    node.text = value
    const parent = linksOf(node).parent
    if (parent !== undefined) textChanged(parent, node)
  },
  isTextNode: isTextNode,
  setProperty(node, name, value, previousValue) {
    const type = linksOf(node).type
    if (type === undefined || isTextNode(node)) return
    if (setHostViewProp(node, type, name, value, previousValue)) viewUpdated(node)
  },
  insertNode(parent, node, anchor) {
    if (node === anchor) return
    const previousParent = linksOf(node).parent
    unlink(node)
    link(parent, node, anchor ?? undefined)
    if (isTextNode(node)) {
      if (previousParent !== undefined && previousParent !== parent) textChanged(previousParent, node)
      textChanged(parent, node)
      return
    }
    if (isTextNode(parent)) throw new Error('Text nodes cannot have children.')
    if (previousParent !== undefined && previousParent !== parent && isTextNode(previousParent) === false) {
      previousParent.removeChild(node)
      nitroLayout.NLRemoveChild(getViewLayoutNode(previousParent), getViewLayoutNode(node))
    }
    const before = nextView(anchor ?? undefined)
    if (before === undefined) {
      parent.appendChild(node)
      nitroLayout.NLAppendChild(getViewLayoutNode(parent), getViewLayoutNode(node))
    } else {
      parent.insertBefore(node, before)
      nitroLayout.NLInsertBefore(getViewLayoutNode(parent), getViewLayoutNode(node), getViewLayoutNode(before))
    }
    requestLayout()
  },
  removeNode: removeNode,
  getParentNode(node) {
    return linksOf(node).parent
  },
  getFirstChild(node) {
    return linksOf(node).first
  },
  getNextSibling(node) {
    return linksOf(node).next
  },
})
