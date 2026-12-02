import 'nitro-ui-runtime'
import type { Component, JSX } from 'solid-js'
import { Application, ViewController, Window } from 'nitro-ui-renderer/host'
import { RootContext } from './hooks'
import { createComponent, registerRoot, render, requestLayout } from './renderer'

/**
 * Renders a Solid tree into a view controller's root view.
 * @returns A function that disposes the tree.
 * @example
 * renderRoot(() => <App />, viewController)
 */
export function renderRoot(code: () => JSX.Element, rootViewController: ViewController): () => void {
  const releaseRoot = registerRoot(rootViewController.view)
  const subscription = rootViewController.addOnSizeChangedListener(requestLayout)
  const dispose = render(
    () => createComponent(RootContext.Provider, { value: rootViewController, get children() { return code() } }),
    rootViewController.view,
  )
  if (__DEV__ === true) reportFirstRender()
  return () => {
    dispose()
    subscription.remove()
    releaseRoot()
  }
}

// The dev client keeps its loading view up until a renderer reports a commit through React's hook.
function reportFirstRender(): void {
  const hook: unknown = Reflect.get(globalThis, '__REACT_DEVTOOLS_GLOBAL_HOOK__')
  if (typeof hook !== 'object' || hook === null || !('onCommitFiberRoot' in hook)) return
  if (typeof hook.onCommitFiberRoot === 'function') hook.onCommitFiberRoot()
}

/**
 * Registers the component rendered in each application window.
 * Installs the runtime globals and owns the default native window setup.
 * @see {@linkcode renderRoot} for applications that create their own native windows.
 * @example
 * registerApp(App)
 */
export function registerApp(App: Component): void {
  Application.registerRoot((scene) => {
    const controller = new ViewController()
    controller.view.setBackgroundColor(0xffffffff)
    // Solid runs the component right away, and it may read window state such as the color scheme.
    const window = new Window(scene, controller)
    renderRoot(() => createComponent(App, {}), controller)
    return window
  })
}
