import { createContext, createSignal, onCleanup, useContext, type Accessor } from 'solid-js'
import { getTaskColorScheme, subscribeToColorScheme, type ColorSchemeName, type EdgeInsets, type ViewController } from 'nitro-ui-renderer/host'

/** The view controller hosting the current Solid rendering root. */
export const RootContext = createContext<ViewController>()

/** Reads the view controller hosting the current NitroUI root. */
export function useRootContext(): ViewController {
  const context = useContext(RootContext)
  if (context === undefined) {
    throw new Error('This hook must be used inside a NitroUI root created by renderRoot().')
  }
  return context
}

/** The color scheme the app uses, updated when it changes. */
export function useColorScheme(): Accessor<ColorSchemeName> {
  const [colorScheme, setColorScheme] = createSignal(getTaskColorScheme())
  onCleanup(subscribeToColorScheme(() => setColorScheme(getTaskColorScheme())))
  return colorScheme
}

/** Additional bottom padding required above the safe area to avoid a docked keyboard. */
export function useKeyboardInset(): Accessor<number> {
  const controller = useRootContext()
  const [inset, setInset] = createSignal(controller.keyboardInset)
  const subscription = controller.addOnKeyboardInsetChangedListener(setInset)
  onCleanup(() => subscription.remove())
  return inset
}

function areInsetsEqual(a: EdgeInsets, b: EdgeInsets): boolean {
  return a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left
}

/**
 * The closest view controller's root view safe area in points, updated when it changes.
 * @throws When called outside a root created by renderRoot().
 */
export function useSafeAreaInsets(): Accessor<EdgeInsets> {
  const controller = useRootContext()
  const [insets, setInsets] = createSignal(controller.view.safeAreaInsets, { equals: areInsetsEqual })
  const subscription = controller.addOnSafeAreaInsetsChangedListener(setInsets)
  onCleanup(() => subscription.remove())
  return insets
}
