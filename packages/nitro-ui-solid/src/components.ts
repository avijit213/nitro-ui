import { splitProps, type JSX } from 'solid-js'
import type {
  ImageProps as HostImageProps,
  ImageView,
  Label,
  NativeMaskedView,
  NativeScrollView,
  NativeView,
  ScrollViewProps as HostScrollViewProps,
  SharedViewProps,
  TextProps as HostTextProps,
  ViewProps as HostViewProps,
  ViewRef,
} from 'nitro-ui-renderer/host'
import { createNode, insert, insertNode, mergeProps, setProp, spread } from './renderer'

/** Replaces a host's React children and ref with Solid's. A ref receives the native view. */
export type SolidProps<Props, Ref, Children = JSX.Element> = Omit<Props, 'children' | 'ref'> & {
  children?: Children
  ref?: Ref | ((view: Ref) => void)
}

export type ViewProps = SolidProps<HostViewProps, ViewRef>
export type TextProps = SolidProps<HostTextProps, Label, string | number | (string | number)[]>
export type ImageProps = SolidProps<HostImageProps, ImageView, never>
export type ScrollViewProps = SolidProps<HostScrollViewProps, NativeScrollView>
export type ScrollViewContentProps = SolidProps<SharedViewProps, NativeView>
export type MaskedViewProps = SolidProps<SharedViewProps, NativeMaskedView> & {
  /** The mask's alpha controls content visibility. Its colors are ignored. */
  maskElement: JSX.Element
}

function hostComponent<Props extends object>(create: () => NativeView): (props: Props) => JSX.Element {
  return (props) => {
    const view = create()
    spread(view, props)
    return view
  }
}

export const View = hostComponent<ViewProps>(() => createNode('View', {}))
export const Text = hostComponent<TextProps>(() => createNode('Text', {}))
export const Image = hostComponent<ImageProps>(() => createNode('Image', {}))
export const ScrollViewContent = hostComponent<ScrollViewContentProps>(() => createNode('ScrollViewContent', {}))

export function ScrollView(props: ScrollViewProps): JSX.Element {
  const view = createNode('ScrollView', {})
  const layout = {
    // Without flex the scroll view would equal its content size, which would prevent it from scrolling.
    get layout() { return { flex: 1, overflow: 'scroll' as const, ...props.layout } },
  }
  spread(view, mergeProps(props, layout))
  return view
}

/**
 * Reveals children through the alpha of {@linkcode MaskedViewProps.maskElement}.
 * The mask fills the view, does not participate in content layout, and cannot receive touches.
 */
export function MaskedView(props: MaskedViewProps): JSX.Element {
  const [content, viewProps] = splitProps(props, ['maskElement', 'children'])
  const view = createNode('MaskedView', {})
  spread(view, viewProps, true)
  // The native view takes its first child as the mask.
  const mask = createNode('View', {})
  setProp(mask, 'isUserInteractionEnabled', false)
  setProp(mask, 'layout', { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 })
  insert(mask, () => content.maskElement)
  insertNode(view, mask)
  // A null marker appends the content and leaves the mask in place.
  insert(view, () => content.children, null)
  return view
}
