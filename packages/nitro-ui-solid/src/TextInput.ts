import { createRenderEffect, onCleanup, splitProps, type JSX } from 'solid-js'
import type { TextInputProps as HostTextInputProps, TextInputRef } from 'nitro-ui-renderer/host'
import type { SolidProps } from './components'
import { createNode, mergeProps, requestLayout, spread } from './renderer'

/** Props for {@linkcode TextInput}. `multiline` and `defaultValue` are read once. */
export type TextInputProps = SolidProps<HostTextInputProps, TextInputRef, never>

/**
 * An editable input with an optional multiline mode.
 * Defaults to a height of 44 points, or 120 for multiline; layout props override it.
 * The ref receives the native {@linkcode TextInputRef}.
 */
export function TextInput(props: TextInputProps): JSX.Element {
  const [own, viewProps] = splitProps(props, [
    'defaultValue', 'multiline', 'onBeforeTextChange', 'onTextChanged', 'onSelectionChanged', 'layout',
  ])
  const multiline = own.multiline ?? false
  const input = createNode('TextInput', { multiline: multiline, initialText: own.defaultValue ?? '' })

  const layoutSubscription = input.addOnLayoutInvalidatedListener(requestLayout)
  const textSubscription = input.addOnTextChangedListener((change) => own.onTextChanged?.(change))
  onCleanup(() => {
    textSubscription.remove()
    layoutSubscription.remove()
  })
  createRenderEffect(() => {
    input.setOnBeforeTextChange(own.onBeforeTextChange)
    onCleanup(() => input.setOnBeforeTextChange(undefined))
  })
  createRenderEffect(() => {
    if (own.onSelectionChanged === undefined) return
    const subscription = input.addOnSelectionChangedListener((change) => own.onSelectionChanged?.(change))
    onCleanup(() => subscription.remove())
  })

  const layout = {
    get layout() { return { height: multiline ? 120 : 44, overflow: 'hidden' as const, ...own.layout } },
  }
  spread(input, mergeProps(viewProps, layout), true)
  return input
}
